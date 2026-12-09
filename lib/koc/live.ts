import { z } from "zod";

import type { CreatorKind, PartnerStatus, Platform } from "./types";

// KOL, KOC chạy dữ liệu thật (migration 20261209000100_creators.sql): kiểu dữ liệu và kiểm tra đầu vào dùng chung cho
// màn danh sách, hồ sơ và server action. Booking, lịch đăng, hợp đồng, hiệu quả hoàn vốn làm đợt sau.

export interface LiveChannel {
  platform: Platform;
  handle: string;
  url: string | null;
  followers: number;
}

export interface CreatorStats {
  leads: number;
  leads30: number;
  /** Đơn đã cọc trở đi (không tính nháp, hủy, trả hàng, đơn đã xóa). */
  orders: number;
  /** Tiền hàng sau giảm của các đơn đó, không gồm phí giao, lắp. */
  revenue: number;
}

export interface LiveCreator {
  id: string;
  name: string;
  realName: string | null;
  kind: CreatorKind;
  status: PartnerStatus;
  ownerId: string | null;
  ownerName: string | null;
  /** Mã thị trường trong `markets` (VN, KR…), null khi chưa rõ. */
  audience: string | null;
  livesIn: string | null;
  topics: string[];
  code: string;
  note: string | null;
  channels: LiveChannel[];
  stats: CreatorStats;
}

export interface KocOptions {
  staff: { id: string; name: string }[];
  markets: { code: string; name: string; colorToken: string }[];
}

export const EMPTY_STATS: CreatorStats = { leads: 0, leads30: 0, orders: 0, revenue: 0 };

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null)
    .nullable()
    .optional();

export const channelSchema = z.object({
  platform: z.enum(["tiktok", "facebook", "youtube", "instagram"]),
  handle: z.string().trim().min(1).max(100),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((s) => !s || /^https?:\/\//i.test(s), "url")
    .transform((s) => s || null)
    .nullable()
    .optional(),
  followers: z.number().int().min(0).max(2_000_000_000).default(0),
});

export const creatorInputSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(80),
  realName: text(80),
  kind: z.enum(["kol", "koc", "affiliate"]),
  status: z.enum(["prospect", "negotiating", "active", "paused", "ended"]),
  ownerId: z.uuid().nullable().optional(),
  audience: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/)
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  livesIn: text(100),
  topics: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,12}$/),
  note: text(1000),
  channels: z.array(channelSchema).max(6).default([]),
});

export type CreatorInput = z.input<typeof creatorInputSchema>;

export type KocResult = { ok: boolean; message: string; id?: string };

export interface KocLiveActions {
  saveCreator(input: CreatorInput): Promise<KocResult>;
  deleteCreator(input: { id: string }): Promise<KocResult>;
}

/** Tách chủ đề nhập kiểu "massage, quà tặng bố mẹ" thành danh sách, bỏ trùng, tối đa 10. */
export function parseTopics(s: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of s.split(",")) {
    const v = t.trim().slice(0, 40);
    const k = v.toLowerCase();
    if (v && !seen.has(k)) {
      seen.add(k);
      out.push(v);
    }
  }
  return out.slice(0, 10);
}

/** Số người theo dõi nhập tay: "12.500", "12,5k", "1.2tr", "3m" đều hiểu được. */
export function parseFollowers(s: string): number {
  const raw = s.trim().toLowerCase().replace(/\s+/g, "");
  if (!raw) return 0;
  const m = raw.match(/^([\d.,]+)(k|n|nghìn|ngàn|tr|triệu|m)?$/);
  if (!m) return 0;
  const unit = m[2];
  if (!unit) return Math.min(Number(m[1].replace(/[.,]/g, "")) || 0, 2_000_000_000);
  const num = Number(m[1].replace(",", "."));
  if (!Number.isFinite(num)) return 0;
  const mul = unit === "k" || unit === "n" || unit === "nghìn" || unit === "ngàn" ? 1_000 : 1_000_000;
  return Math.min(Math.round(num * mul), 2_000_000_000);
}
