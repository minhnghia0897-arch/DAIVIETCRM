import { kocReducer, type KocAction } from "./actions";
import type { KocData } from "./types";

// Bản thật: dựng lại dữ liệu KOL, KOC từ nhật ký thao tác (bảng koc_events, migration 20261209000100_koc_live.sql)
// bằng chính hàm kocReducer của bản demo. Hàm thuần, chạy ở server rồi mới che số điện thoại theo quyền.

export interface KocEventRow {
  seq: number;
  type: string;
  payload: unknown;
  actor_id: string;
  created_at: string;
}

export const emptyKoc = (): KocData => ({
  creators: [],
  bookings: [],
  samples: [],
  leads: [],
  payouts: [],
  activity: [],
});

/** Phần lưu vào payload: thao tác bỏ type, actor, at (người làm và thời điểm lấy từ dòng nhật ký). */
export function eventPayload(a: KocAction): Record<string, unknown> {
  const rest: Record<string, unknown> = { ...a };
  delete rest.type;
  delete rest.actor;
  delete rest.at;
  return rest;
}

/**
 * Chạy lần lượt các thao tác theo thứ tự seq. Thao tác không áp được (dữ liệu hỏng, mã không còn) thì bỏ qua để
 * một dòng lỗi không làm hỏng cả khu KOL, KOC; luật nghiệp vụ đã kiểm ở server trước khi ghi.
 */
export function replayKoc(rows: readonly KocEventRow[]): KocData {
  let data = emptyKoc();
  for (const r of [...rows].sort((a, b) => a.seq - b.seq)) {
    if (!r.payload || typeof r.payload !== "object") continue;
    const at = new Date(r.created_at).toISOString();
    const a = { ...(r.payload as object), type: r.type, actor: r.actor_id, at } as KocAction;
    try {
      data = kocReducer(data, a) ?? data;
    } catch {
      // Bỏ qua thao tác hỏng.
    }
  }
  return data;
}
