import "server-only";

import type { createClient } from "@/lib/db/server";

import { EMPTY_STATS, type CreatorStats, type KocOptions, type LiveCreator } from "./live";
import type { CreatorKind, PartnerStatus, Platform } from "./types";

// Đọc KOL, KOC qua RLS của người đang xem (marketing.view, hoặc quyền xem lead); số lead, đơn, doanh số qua hàm gộp
// creator_stats (không có tên khách).

type Db = Awaited<ReturnType<typeof createClient>>;

const CREATOR_SELECT =
  "id, display_name, real_name, kind, status, owner_id, audience_market, lives_in, topics, tracking_code, note, " +
  "creator_channels (platform, handle, url, followers, sort)";

export async function loadCreators(supabase: Db, onlyId?: string): Promise<LiveCreator[]> {
  let q = supabase.from("creators").select(CREATOR_SELECT).order("created_at", { ascending: false });
  if (onlyId) q = q.eq("id", onlyId);
  const [{ data: rows }, { data: stats }, { data: staff }] = await Promise.all([
    q,
    supabase.rpc("creator_stats"),
    supabase.from("profiles").select("id, full_name"),
  ]);
  const byId = new Map<string, CreatorStats>(
    (stats ?? []).map((s) => [
      s.creator_id,
      { leads: s.leads, leads30: s.leads_30d, orders: s.orders, revenue: Number(s.revenue) },
    ]),
  );
  const names = new Map((staff ?? []).map((p) => [p.id, p.full_name]));
  type Row = {
    id: string;
    display_name: string;
    real_name: string | null;
    kind: string;
    status: string;
    owner_id: string | null;
    audience_market: string | null;
    lives_in: string | null;
    topics: string[];
    tracking_code: string;
    note: string | null;
    creator_channels: {
      platform: string;
      handle: string;
      url: string | null;
      followers: number;
      sort: number;
    }[];
  };
  return ((rows ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    name: r.display_name,
    realName: r.real_name,
    kind: r.kind as CreatorKind,
    status: r.status as PartnerStatus,
    ownerId: r.owner_id,
    ownerName: r.owner_id ? (names.get(r.owner_id) ?? null) : null,
    audience: r.audience_market,
    livesIn: r.lives_in,
    topics: r.topics ?? [],
    code: r.tracking_code,
    note: r.note,
    channels: [...(r.creator_channels ?? [])]
      .sort((a, b) => a.sort - b.sort)
      .map((c) => ({
        platform: c.platform as Platform,
        handle: c.handle,
        url: c.url,
        followers: c.followers,
      })),
    stats: byId.get(r.id) ?? EMPTY_STATS,
  }));
}

/** Người phụ trách (nhân sự đang làm) và thị trường để chọn khán giả. */
export async function loadKocOptions(supabase: Db): Promise<KocOptions> {
  const [{ data: staff }, { data: markets }] = await Promise.all([
    supabase.from("profiles").select("id, full_name").eq("is_active", true).order("full_name"),
    supabase.from("markets").select("country_code, name, color_token").eq("is_active", true).order("sort"),
  ]);
  return {
    staff: (staff ?? []).map((s) => ({ id: s.id, name: s.full_name })),
    markets: (markets ?? []).map((m) => ({ code: m.country_code, name: m.name, colorToken: m.color_token })),
  };
}
