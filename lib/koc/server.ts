import "server-only";

import type { SessionUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/db/admin";
import type { Json } from "@/lib/db/types";
import { maskPhone, normalizePhone } from "@/lib/phone";

import { KOC_MANAGE, kocDenied, type KocAction, type KocWho } from "./actions";
import { PORTAL_TOKEN } from "./portal";
import { eventPayload, replayKoc, type KocEventRow } from "./replay";
import type { Creator, KocData } from "./types";

// Đọc, ghi khu KOL, KOC bản thật. Bảng koc_events không mở cho trình duyệt (có số điện thoại của KOL, KOC), nên chỉ
// server đọc bằng khóa bí mật, sau khi trang hoặc server action đã kiểm quyền người gọi (requireAnyPermission,
// requireWritable). Ghi qua hàm koc_append: database kiểm lại quyền, người phụ trách và thứ tự thao tác.

export const KOC_BUCKET = "koc-contracts";

export function kocWho(user: SessionUser): KocWho {
  return {
    perms: user.permissions,
    isOwner: user.permissions.has("settings.permissions"),
    readOnly: Boolean(user.viewAs),
  };
}

/** Dữ liệu đầy đủ (có số điện thoại) và số thứ tự thao tác cuối: chỉ dùng ở server. */
export async function loadKocRaw(showroomId: string): Promise<{ data: KocData; seq: number }> {
  const { data: rows, error } = await createAdminClient()
    .from("koc_events")
    .select("seq, type, payload, actor_id, created_at")
    .eq("showroom_id", showroomId)
    .order("seq");
  if (error) throw new Error("Không đọc được dữ liệu KOL, KOC.");
  const list = (rows ?? []) as KocEventRow[];
  return { data: replayKoc(list), seq: list.length ? Number(list[list.length - 1].seq) : 0 };
}

/**
 * Dữ liệu gửi xuống trình duyệt: số đầy đủ chỉ cho người có quyền xem số (CLAUDE.md mục 5); mã link riêng của KOL,
 * KOC chỉ cho người quản lý KOL, KOC (người chỉ xem biết là đã có link, không mở hay gửi được).
 */
export function kocForClient(data: KocData, user: SessionUser): KocData {
  const phone = user.permissions.has("contact.phone_reveal");
  const portal = user.permissions.has(KOC_MANAGE);
  if (phone && portal) return data;
  return {
    ...data,
    creators: data.creators.map((c) => ({
      ...c,
      phoneFull: phone ? c.phoneFull : "",
      portal: portal || !c.portal ? c.portal : { ...c.portal, token: c.portal.token === null ? null : "" },
    })),
  };
}

/**
 * Trang riêng của KOL, KOC (/k/<mã>): tìm showroom có thao tác tạo link với mã này, dựng lại dữ liệu rồi lấy người
 * đang giữ đúng mã đó. Link đã thu hồi hoặc đã thay bằng link mới thì không còn ai giữ mã, trả null.
 */
export async function loadKocPortal(
  token: string,
): Promise<{ data: KocData; creator: Creator; showroomId: string } | null> {
  if (!PORTAL_TOKEN.test(token)) return null;
  const { data: rows, error } = await createAdminClient()
    .from("koc_events")
    .select("showroom_id")
    .eq("type", "setPortal")
    .filter("payload->>token", "eq", token)
    .limit(2);
  if (error || !rows || rows.length !== 1) return null;
  const showroomId = rows[0].showroom_id;
  const { data } = await loadKocRaw(showroomId);
  const creator = data.creators.find((c) => c.portal?.token === token);
  return creator ? { data, creator, showroomId } : null;
}

/** Chuẩn hóa số của KOL, KOC: lưu E.164, hiện bản che. Trả lỗi khi số gõ vào không đúng. */
export function kocPhone(
  c: Pick<Creator, "phoneFull" | "audience">,
): { phoneFull: string; phoneMasked: string } | string {
  const raw = c.phoneFull.trim();
  if (!raw) return { phoneFull: "", phoneMasked: "Chưa có" };
  const p = normalizePhone(raw, c.audience === "KR" ? "KR" : "VN");
  if (!p.valid) return "Số điện thoại chưa đúng. Ghi đủ số, số Hàn ghi dạng 010… hoặc +82…";
  return { phoneFull: p.e164, phoneMasked: maskPhone(p.e164) };
}

const DB_ERROR: Record<string, string> = {
  "unknown owner": "Người phụ trách phải là nhân sự đang làm trong showroom.",
  "unknown actor": "Tài khoản của anh chị không còn hoạt động.",
  "not allowed": "Anh chị chưa được cấp quyền làm việc này.",
};

export type KocCommit = { ok: true; message: string } | { ok: false; message: string };

/**
 * Kiểm luật trên dữ liệu mới nhất rồi ghi một thao tác. Có người ghi chen giữa lúc đọc và lúc ghi thì đọc lại và kiểm
 * lại một lần. `build` nhận dữ liệu mới nhất, trả thao tác hoặc câu báo lỗi.
 */
export async function commitKoc(
  user: SessionUser,
  build: (data: KocData) => KocAction | string,
  ok: string,
  audit: Record<string, unknown> = {},
): Promise<KocCommit> {
  const who = kocWho(user);
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, seq } = await loadKocRaw(user.showroomId);
    const a = build(data);
    if (typeof a === "string") return { ok: false, message: a };
    const why = kocDenied(data, a, who);
    if (why) return { ok: false, message: why };
    const { error } = await createAdminClient().rpc("koc_append", {
      p_showroom: user.showroomId,
      p_actor: user.id,
      p_after: seq,
      p_type: a.type,
      p_payload: eventPayload(a) as Json,
      p_audit: audit as Json,
    });
    if (!error) return { ok: true, message: ok };
    if (error.message === "koc_stale") continue;
    return { ok: false, message: DB_ERROR[error.message] ?? "Chưa lưu được, thử lại sau ít phút." };
  }
  return { ok: false, message: "Có người vừa sửa cùng lúc. Tải lại trang rồi thử lại." };
}
