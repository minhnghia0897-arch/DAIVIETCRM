"use server";

import { revalidatePath } from "next/cache";

import { requireWritable } from "@/lib/auth/session";
import { createClient } from "@/lib/db/server";
import { KOC_MANAGE } from "@/lib/koc/actions";
import { creatorInputSchema, type CreatorInput, type KocResult } from "@/lib/koc/live";

// KOL, KOC (migration 20261209000100_creators.sql): thêm, sửa, xóa theo `marketing.manage`, database kiểm lại trong
// save_creator, delete_creator.

const DB_ERROR: Record<string, string> = {
  code_taken: "Mã giới thiệu này đã có người khác dùng, chọn mã khác.",
  "invalid code": "Mã giới thiệu gồm 3 đến 12 chữ in hoa không dấu hoặc số.",
  "invalid owner": "Người phụ trách không còn trong showroom.",
  "invalid market": "Thị trường khán giả không còn trong Cài đặt, Thị trường.",
  "creator not found": "Không còn KOL, KOC này.",
};

function failure(error: { message?: string; code?: string }): KocResult {
  if (error.message && DB_ERROR[error.message]) return { ok: false, message: DB_ERROR[error.message] };
  if (error.code === "42501") return { ok: false, message: "Anh chị chưa được cấp quyền sửa KOL, KOC." };
  if (error.code === "22023") return { ok: false, message: "Thông tin chưa đúng, kiểm lại rồi lưu." };
  return { ok: false, message: "Chưa lưu được, thử lại sau ít phút." };
}

export async function saveCreator(input: CreatorInput): Promise<KocResult> {
  await requireWritable(KOC_MANAGE);
  const parsed = creatorInputSchema.safeParse(input);
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path ?? [];
    const field = path[0];
    return {
      ok: false,
      message:
        field === "code"
          ? "Mã giới thiệu gồm 3 đến 12 chữ in hoa không dấu hoặc số, ví dụ HANG01."
          : field === "name"
            ? "Nhập tên hiển thị."
            : field === "channels"
              ? path[2] === "url"
                ? "Đường dẫn kênh phải bắt đầu bằng https://"
                : "Mỗi kênh cần tên tài khoản."
              : "Thông tin chưa đúng, kiểm lại rồi lưu.",
    };
  }
  const p = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_creator", {
    p: {
      id: p.id ?? "",
      display_name: p.name,
      real_name: p.realName ?? "",
      kind: p.kind,
      status: p.status,
      owner_id: p.ownerId ?? "",
      audience_market: p.audience ?? "",
      lives_in: p.livesIn ?? "",
      topics: p.topics,
      tracking_code: p.code,
      note: p.note ?? "",
      channels: p.channels.map((c) => ({
        platform: c.platform,
        handle: c.handle,
        url: c.url ?? "",
        followers: c.followers,
      })),
    },
  });
  if (error) return failure(error);
  revalidatePath("/kol");
  return { ok: true, message: p.id ? `Đã lưu ${p.name}` : `Đã thêm ${p.name}`, id: data ?? undefined };
}

export async function deleteCreator(input: { id: string }): Promise<KocResult> {
  await requireWritable(KOC_MANAGE);
  if (!/^[0-9a-f-]{36}$/i.test(input.id)) return { ok: false, message: "Không còn KOL, KOC này." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_creator", { p_id: input.id });
  if (error) return failure(error);
  revalidatePath("/kol");
  return { ok: true, message: "Đã xóa khỏi danh sách KOL, KOC" };
}
