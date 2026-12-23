"use server";

import { randomBytes, randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAnyPermission, requireWritable } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/db/admin";
import {
  CONTRACT_FILE_EXT,
  CONTRACT_FILE_TYPES,
  KOC_MANAGE,
  KOC_VIEW,
  type KocAction,
} from "@/lib/koc/actions";
import { kocActionSchema, kocUploadSchema } from "@/lib/koc/schema";
import { KOC_BUCKET, commitKoc, kocPhone, loadKocRaw } from "@/lib/koc/server";
import type { ContractFile } from "@/lib/koc/types";

import type { ActionResult } from "../settings/types";

// Khu KOL, KOC bản thật (migration 20261209000100_koc_live.sql). Mỗi thao tác: kiểm quyền người gọi, kiểm dữ liệu
// (zod), kiểm luật trên dữ liệu mới nhất (kocDenied) rồi ghi một dòng nhật ký; database kiểm lại quyền, người phụ
// trách và thứ tự. Thời điểm và người làm lấy ở server, không tin trình duyệt.

const done = (r: { ok: boolean; message: string }): ActionResult => {
  if (r.ok) revalidatePath("/kol", "layout");
  return r.ok ? { ok: true, message: r.message } : { ok: false, message: r.message };
};

/** Một thao tác trên khu KOL, KOC (thêm người, đổi phụ trách, booking, hàng mẫu, hợp đồng, tiền trả…). */
export async function kocAct(input: unknown, okMessage?: string): Promise<ActionResult> {
  const user = await requireWritable(KOC_MANAGE);
  const p = kocActionSchema.safeParse(input);
  if (!p.success) return { ok: false, message: p.error.issues[0]?.message ?? "Dữ liệu chưa đúng." };
  const now = new Date().toISOString();
  let a = { ...p.data, actor: user.id, at: now } as KocAction;
  const audit: Record<string, unknown> = {};

  if (a.type === "addCreator") {
    const phone = kocPhone(a.creator);
    if (typeof phone === "string") return { ok: false, message: phone };
    a = {
      ...a,
      creator: {
        ...a.creator,
        ...phone,
        name: a.creator.name.trim(),
        trackingCode: a.creator.trackingCode.trim().toUpperCase(),
        // Người thêm mới luôn bắt đầu ở Tiềm năng, chưa có hợp đồng.
        status: "prospect",
        contract: null,
      },
    };
    audit.name = a.creator.name;
    audit.owner_id = a.creator.ownerId;
  }
  if (a.type === "editCreator") {
    // zod đã bỏ phoneMasked trình duyệt gửi; có số mới thì chuẩn hóa và che lại theo đầu số.
    const e = a.creator;
    const phone = e.phoneFull === undefined ? {} : kocPhone({ phoneFull: e.phoneFull, audience: e.audience });
    if (typeof phone === "string") return { ok: false, message: phone };
    a = { ...a, creator: { ...e, ...phone, trackingCode: e.trackingCode.trim().toUpperCase() } };
    audit.name = e.name.trim();
  }
  if (a.type === "addLead") Object.assign(audit, { stage: a.lead.stage, amount: a.lead.orderValue });
  if (a.type === "updateLead") Object.assign(audit, { stage: a.stage, amount: a.orderValue });
  if (a.type === "setOwner") audit.owner_id = a.ownerId;
  if (a.type === "recordPayout") Object.assign(audit, { amount: a.payout.amount, kind: a.payout.kind });
  if (a.type === "advanceBooking") audit.booking = a.id;
  // Mã link riêng của KOL, KOC: luôn do server tạo (32 byte ngẫu nhiên), không dùng mã trình duyệt gửi. Không ghi mã
  // vào nhật ký kiểm toán.
  if (a.type === "setPortal") a = { ...a, token: randomBytes(32).toString("base64url") };
  if ("id" in a && typeof a.id === "string") audit.id = a.id;

  const message = typeof okMessage === "string" && okMessage.length <= 200 ? okMessage : "Đã lưu";
  const action = a;
  return done(await commitKoc(user, () => action, message, audit));
}

/** Bước 1 tải tệp hợp đồng: kiểm quyền và luật, cấp link ký để trình duyệt tải thẳng lên bucket riêng tư. */
export async function prepareKocUpload(
  input: z.input<typeof kocUploadSchema>,
): Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }> {
  const user = await requireWritable(KOC_MANAGE);
  const p = kocUploadSchema.safeParse(input);
  if (!p.success) return { ok: false, message: p.error.issues[0]?.message ?? "Tệp chưa đúng." };
  const ext = CONTRACT_FILE_EXT[p.data.mime];
  if (!ext || !CONTRACT_FILE_TYPES[p.data.mime])
    return { ok: false, message: "Chỉ nhận tệp PDF, ảnh JPG, PNG hoặc Word." };
  const { data } = await loadKocRaw(user.showroomId);
  const c = data.creators.find((x) => x.id === p.data.creatorId);
  if (!c) return { ok: false, message: "Không tìm thấy KOL, KOC này." };
  if (!c.contract) return { ok: false, message: "Tạo hợp đồng trước rồi mới tải tệp lên." };
  const path = `${user.showroomId}/${c.id}/${randomUUID()}.${ext}`;
  const { data: signed, error } = await createAdminClient()
    .storage.from(KOC_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !signed) return { ok: false, message: "Chưa tải được tệp lên, thử lại sau ít phút." };
  return { ok: true, path, token: signed.token };
}

const attachSchema = kocUploadSchema.extend({ path: z.string().max(300) });

/** Bước 2: tệp đã nằm trong bucket thì ghi vào hợp đồng. */
export async function attachKocFile(input: z.input<typeof attachSchema>): Promise<ActionResult> {
  const user = await requireWritable(KOC_MANAGE);
  const p = attachSchema.safeParse(input);
  if (!p.success) return { ok: false, message: p.error.issues[0]?.message ?? "Tệp chưa đúng." };
  const f = p.data;
  const prefix = `${user.showroomId}/${f.creatorId}/`;
  if (
    !f.path.startsWith(prefix) ||
    !/^[0-9a-f-]{36}\.(pdf|jpg|png|docx|doc)$/.test(f.path.slice(prefix.length))
  )
    return { ok: false, message: "Tệp chưa đúng." };
  const file: Omit<ContractFile, "id" | "uploadedAt" | "uploadedBy"> = {
    name: f.name,
    kind: f.kind,
    size: f.size,
    mime: f.mime,
    url: null,
    path: f.path,
  };
  const now = new Date().toISOString();
  const r = await commitKoc(
    user,
    () => ({ type: "addContractFile", id: f.creatorId, file, actor: user.id, at: now }),
    `Đã tải lên ${f.name}`,
    { id: f.creatorId, file: f.name },
  );
  if (!r.ok) await createAdminClient().storage.from(KOC_BUCKET).remove([f.path]);
  return done(r);
}

/** Mở tệp hợp đồng: link ký hết hạn sau 5 phút, ghi nhật ký kiểm toán mỗi lần mở. */
export async function openKocFile(input: {
  creatorId: string;
  fileId: string;
}): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  const user = await requireAnyPermission(KOC_VIEW);
  const { data } = await loadKocRaw(user.showroomId);
  const f = data.creators
    .find((c) => c.id === input.creatorId)
    ?.contract?.files.find((x) => x.id === input.fileId);
  if (!f?.path) return { ok: false, message: "Không còn tệp này." };
  const admin = createAdminClient();
  const { data: signed, error } = await admin.storage
    .from(KOC_BUCKET)
    .createSignedUrl(f.path, 300, { download: f.name });
  if (error || !signed) return { ok: false, message: "Chưa mở được tệp, thử lại sau ít phút." };
  await admin.rpc("koc_audit", {
    p_showroom: user.showroomId,
    p_actor: user.id,
    p_action: "koc.file_open",
    p_entity_id: input.creatorId,
    p_metadata: { file: f.name },
  });
  return { ok: true, url: signed.signedUrl };
}
