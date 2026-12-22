import { describe, expect, it } from "vitest";

import {
  draftPhoneMask,
  kocDenied,
  kocReducer,
  newLeadId,
  type CreatorEdit,
  type KocAction,
  type KocWho,
} from "@/lib/koc/actions";
import { channelUrl, commissionByMonth, creatorStats, leadCommission, leadNet } from "@/lib/koc/logic";
import { emptyKoc, eventPayload, replayKoc, type KocEventRow } from "@/lib/koc/replay";
import { kocActionSchema } from "@/lib/koc/schema";
import type { Creator, KocData } from "@/lib/koc/types";

// Sửa thông tin hồ sơ KOL, KOC, ghi đơn nhập tay (doanh thu, hoa hồng tính từ đây), link kênh bấm được.

const LAN = "11111111-1111-4111-8111-000000000005";
const who: KocWho = { perms: new Set(["marketing.manage"]), isOwner: false, readOnly: false };
const meta = { actor: LAN, at: "2026-12-22T03:00:00Z" };

const channel = {
  platform: "tiktok" as const,
  handle: "@tunghe",
  url: "",
  followers: 9900,
  avgViews: 0,
  engagementRate: 0,
  updatedAt: "2026-12-09",
};

function base(): KocData {
  const add = (id: string, name: string, code: string): KocAction => ({
    type: "addCreator",
    id,
    creator: {
      name,
      realName: "",
      kind: "koc",
      status: "prospect",
      ownerId: LAN,
      audience: "VN",
      livesIn: "",
      niches: ["ghế massage"],
      channels: [channel],
      rates: [{ format: "short_video", price: 2_500_000 }],
      contract: null,
      trackingCode: code,
      phoneMasked: "090•••215",
      phoneFull: "+84901234215",
      zalo: false,
      agency: null,
      tags: [],
      note: "",
    },
    ...meta,
  });
  return kocReducer(
    kocReducer(emptyKoc(), add("kc-a", "Tún Ghế Massage", "TUNGHEMA")),
    add("kc-b", "Hà", "HAHA"),
  );
}

const editOf = (c: Creator, patch: Partial<CreatorEdit> = {}): CreatorEdit => ({
  name: c.name,
  realName: c.realName,
  kind: c.kind,
  audience: c.audience,
  livesIn: c.livesIn,
  niches: c.niches,
  channels: c.channels,
  rates: c.rates,
  trackingCode: c.trackingCode,
  zalo: c.zalo,
  agency: c.agency,
  note: c.note,
  ...patch,
});

const run = (data: KocData, a: KocAction) => {
  expect(kocDenied(data, a, who)).toBeNull();
  return kocReducer(data, a);
};

describe("sửa thông tin hồ sơ", () => {
  it("lưu tên, kênh có link, bảng giá, ghi chú; dòng hoạt động ghi trường đã đổi", () => {
    const d = base();
    const c = d.creators.find((x) => x.id === "kc-b")!;
    const next = run(d, {
      type: "editCreator",
      id: "kc-b",
      creator: editOf(c, {
        name: "Hà Review",
        channels: [
          { ...channel, url: "https://www.tiktok.com/@haha" },
          { ...channel, platform: "facebook", handle: "Hà Review Ghế", url: "", followers: 1200 },
        ],
        rates: [{ format: "livestream", price: 5_000_000 }],
        note: "Video: https://www.tiktok.com/@haha/video/1",
      }),
      ...meta,
    });
    const after = next.creators.find((x) => x.id === "kc-b")!;
    expect(after.name).toBe("Hà Review");
    expect(after.channels).toHaveLength(2);
    expect(after.channels[0]).toMatchObject({ url: "https://www.tiktok.com/@haha", updatedAt: "2026-12-22" });
    expect(after.rates).toEqual([{ format: "livestream", price: 5_000_000 }]);
    // Không gửi số thì giữ số cũ.
    expect(after.phoneFull).toBe("+84901234215");
    expect(next.activity[0]!.text).toBe("Sửa thông tin: tên hiển thị, kênh, bảng giá, ghi chú");
  });

  it("kênh không đổi giữ ngày cập nhật cũ; đổi số thì thay số, nhật ký không ghi số", () => {
    const d = base();
    const c = d.creators.find((x) => x.id === "kc-a")!;
    const next = run(d, {
      type: "editCreator",
      id: "kc-a",
      creator: editOf(c, { phoneFull: "0912000111", phoneMasked: draftPhoneMask("0912000111") }),
      ...meta,
    });
    const after = next.creators.find((x) => x.id === "kc-a")!;
    expect(after.channels[0]!.updatedAt).toBe("2026-12-09");
    expect(after.phoneFull).toBe("0912000111");
    expect(after.phoneMasked).toBe("091•••111");
    expect(next.activity[0]!.text).toBe("Sửa thông tin: số điện thoại");
    expect(next.activity[0]!.text).not.toMatch(/\d{6}/);
  });

  it("mã giới thiệu không trùng người khác, giữ mã của chính mình được", () => {
    const d = base();
    const c = d.creators.find((x) => x.id === "kc-b")!;
    const a = (trackingCode: string): KocAction => ({
      type: "editCreator",
      id: "kc-b",
      creator: editOf(c, { trackingCode }),
      ...meta,
    });
    expect(kocDenied(d, a("TUNGHEMA"), who)).toBe("Mã TUNGHEMA đã có người dùng.");
    expect(kocDenied(d, a("HAHA"), who)).toBeNull();
    expect(kocDenied(d, a("HÀ1"), who)).toMatch(/3 đến 12 chữ in và số/);
  });

  it("link kênh phải là https, cần ít nhất một kênh", () => {
    const d = base();
    const c = d.creators.find((x) => x.id === "kc-a")!;
    const http: KocAction = {
      type: "editCreator",
      id: "kc-a",
      creator: editOf(c, { channels: [{ ...channel, url: "javascript:alert(1)" }] }),
      ...meta,
    };
    expect(kocDenied(d, http, who)).toBe("Link kênh cần bắt đầu bằng https://");
    const none: KocAction = {
      type: "editCreator",
      id: "kc-a",
      creator: editOf(c, { channels: [] }),
      ...meta,
    };
    expect(kocDenied(d, none, who)).toBe("Cần ít nhất một kênh có tên tài khoản.");
  });

  it("server không nhận số che, trạng thái hay người phụ trách gửi kèm khi sửa thông tin", () => {
    const c = base().creators[0]!;
    const p = kocActionSchema.safeParse({
      type: "editCreator",
      id: "kc-a",
      creator: { ...editOf(c), phoneMasked: "giả", status: "active", ownerId: LAN },
    });
    expect(p.success).toBe(true);
    if (p.success && p.data.type === "editCreator") {
      expect(p.data.creator).not.toHaveProperty("phoneMasked");
      expect(p.data.creator).not.toHaveProperty("status");
      expect(p.data.creator).not.toHaveProperty("ownerId");
    }
  });
});

describe("đơn nhập tay", () => {
  const lead = (patch: Partial<Extract<KocAction, { type: "addLead" }>["lead"]> = {}) => ({
    creatorId: "kc-a",
    bookingId: null,
    name: "Chị Lan, Quận 7",
    orderCode: "q4-2612-0001",
    market: "VN" as const,
    createdAt: "2026-12-20",
    stage: "won" as const,
    orderValue: 35_590_000,
    note: "",
    vatRate: 8,
    commissionRate: 10,
    ...patch,
  });

  it("tiền KOL nhận = hoa hồng nhập tay × giá bán chia (1 + VAT)", () => {
    // 35.590.000 ÷ 1,08 = 32.953.704 (làm tròn đồng); 10% = 3.295.370.
    expect(leadNet({ orderValue: 35_590_000, vatRate: 8 })).toBe(32_953_704);
    const d = run(base(), { type: "addLead", id: "ld-1", lead: lead(), ...meta });
    expect(leadCommission(d, d.leads[0]!)).toBe(3_295_370);
    expect(creatorStats(d, "kc-a")).toMatchObject({ orders: 1, revenue: 35_590_000, commission: 3_295_370 });
    expect(d.activity[0]!.text).toBe(
      "Ghi đơn nhập tay: Chị Lan, Quận 7 (Q4-2612-0001), Chốt đơn, 35.590.000đ, hoa hồng 10% trên giá trước VAT 8%",
    );
    // VAT 0% thì giá bán là giá tính hoa hồng.
    const d0 = run(base(), { type: "addLead", id: "ld-2", lead: lead({ vatRate: 0 }), ...meta });
    expect(creatorStats(d0, "kc-a").commission).toBe(3_559_000);
  });

  it("đơn không có hoa hồng riêng (dữ liệu cũ) thì theo booking, rồi theo hợp đồng", () => {
    let d = base();
    d = run(d, {
      type: "setContract",
      id: "kc-a",
      contract: {
        code: "HĐ-1",
        startsOn: "2026-12-01",
        endsOn: "2027-06-01",
        commissionRate: 5,
        exclusivity: null,
        usageRightsMonths: 6,
        status: "signed",
      },
      ...meta,
    });
    d = run(d, { type: "addLead", id: "ld-1", lead: lead(), ...meta });
    expect(d.leads[0]).toMatchObject({ manual: true, orderCode: "Q4-2612-0001", recordedBy: LAN });
    const legacy = {
      ...d,
      leads: d.leads.map((l) => ({ ...l, commissionRate: undefined, vatRate: undefined })),
    };
    const s = creatorStats(legacy, "kc-a");
    expect(s).toMatchObject({ leads: 1, deposits: 1, orders: 1, revenue: 35_590_000, commission: 1_779_500 });
  });

  it("gom tiền KOL nhận theo tháng ghi nhận, chỉ đơn đã chốt", () => {
    let d = base();
    d = run(d, { type: "addLead", id: "ld-1", lead: lead({ createdAt: "2026-11-30" }), ...meta });
    d = run(d, {
      type: "addLead",
      id: "ld-2",
      lead: lead({ orderCode: "", createdAt: "2026-12-01" }),
      ...meta,
    });
    d = run(d, {
      type: "addLead",
      id: "ld-3",
      lead: lead({ orderCode: "", createdAt: "2026-12-05", orderValue: 10_800_000, commissionRate: 5 }),
      ...meta,
    });
    d = run(d, { type: "addLead", id: "ld-4", lead: lead({ orderCode: "", stage: "deposit" }), ...meta });
    expect(commissionByMonth(d, "kc-a")).toEqual([
      { month: "2026-12", orders: 2, revenue: 46_390_000, net: 42_953_704, commission: 3_795_370 },
      { month: "2026-11", orders: 1, revenue: 35_590_000, net: 32_953_704, commission: 3_295_370 },
    ]);
  });

  it("không ghi số điện thoại khách, không ghi trùng mã đơn, không ngày tương lai", () => {
    const d = run(base(), { type: "addLead", id: "ld-1", lead: lead(), ...meta });
    const deny = (l: ReturnType<typeof lead>, id = "ld-2") =>
      kocDenied(d, { type: "addLead", id, lead: l, ...meta }, who);
    expect(deny(lead({ name: "Lan 0901 234 567", orderCode: "" }))).toMatch(/Không ghi số điện thoại/);
    expect(deny(lead({ orderCode: "", note: "gọi +82 10 1234 5678" }))).toMatch(/Không ghi số điện thoại/);
    expect(deny(lead({ creatorId: "kc-b" }))).toBe("Đơn Q4-2612-0001 đã ghi cho Tún Ghế Massage.");
    expect(deny(lead({ orderCode: "", createdAt: "2026-12-23" }))).toBe("Ngày đơn không được sau hôm nay.");
    expect(deny(lead({ orderCode: "", stage: "deposit", orderValue: 0 }))).toMatch(/cần ghi giá trị đơn/);
    expect(deny(lead({ orderCode: "" }), "ld-1")).toMatch(/đã ghi rồi/);
    expect(deny(lead({ orderCode: "", vatRate: 25 }))).toBe("VAT từ 0 đến 20%.");
    expect(deny(lead({ orderCode: "", commissionRate: 31 }))).toBe("Hoa hồng từ 0 đến 30%.");
    expect(deny(lead({ orderCode: "", commissionRate: NaN }))).toBe("Hoa hồng từ 0 đến 30%.");
    // Mã đơn có gạch nối không bị coi là số điện thoại.
    expect(deny(lead({ orderCode: "Q4-2612-0002" }))).toBeNull();
  });

  it("cọc rồi chốt: sửa giai đoạn, giá trị; xóa đơn ghi nhầm", () => {
    let d = run(base(), { type: "addLead", id: "ld-1", lead: lead({ stage: "deposit" }), ...meta });
    expect(creatorStats(d, "kc-a")).toMatchObject({ deposits: 1, orders: 0, revenue: 0 });
    d = run(d, {
      type: "updateLead",
      id: "ld-1",
      stage: "won",
      orderValue: 36_000_000,
      vatRate: 8,
      commissionRate: 12,
      ...meta,
    });
    // 36.000.000 ÷ 1,08 = 33.333.333; 12% = 4.000.000.
    expect(creatorStats(d, "kc-a")).toMatchObject({ orders: 1, revenue: 36_000_000, commission: 4_000_000 });
    expect(d.activity[0]!.text).toMatch(/^Sửa đơn nhập tay: .*Chốt đơn, 36\.000\.000đ, hoa hồng 12%/);
    d = run(d, { type: "removeLead", id: "ld-1", ...meta });
    expect(d.leads).toHaveLength(0);
    expect(d.activity[0]!.text).toBe("Xóa đơn nhập tay: Chị Lan, Quận 7 (Q4-2612-0001)");
  });

  it("dựng lại từ nhật ký cho cùng kết quả; mã đơn ngẫu nhiên không trùng", () => {
    const d0 = base();
    const a: KocAction = { type: "addLead", id: newLeadId(d0), lead: lead(), ...meta };
    expect(a.id).toMatch(/^ld-[0-9a-f]{10}$/);
    expect(kocActionSchema.safeParse({ type: a.type, id: a.id, lead: a.lead }).success).toBe(true);
    const rows: KocEventRow[] = [
      {
        seq: 1,
        type: "addCreator",
        payload: { id: "kc-a", creator: { ...d0.creators.find((c) => c.id === "kc-a")! } },
        actor_id: LAN,
        created_at: "2026-12-22T03:00:00+00:00",
      },
      {
        seq: 2,
        type: a.type,
        payload: eventPayload(a),
        actor_id: LAN,
        created_at: "2026-12-22T03:01:00+00:00",
      },
    ];
    const replayed = replayKoc(rows);
    expect(replayed.leads).toHaveLength(1);
    expect(replayed.leads[0]).toMatchObject({ id: a.id, manual: true, orderValue: 35_590_000 });
  });
});

describe("link kênh", () => {
  it("dùng link đã lưu, hoặc dựng từ tên tài khoản; tên có dấu cách thì không dựng", () => {
    expect(channelUrl({ platform: "tiktok", handle: "@tunghemassage", url: "" })).toBe(
      "https://www.tiktok.com/@tunghemassage",
    );
    expect(channelUrl({ platform: "facebook", handle: "tun.ghe.massage", url: "" })).toBe(
      "https://www.facebook.com/tun.ghe.massage",
    );
    expect(channelUrl({ platform: "facebook", handle: "Tún Ghế Massage", url: "" })).toBeNull();
    expect(
      channelUrl({ platform: "facebook", handle: "Tún Ghế Massage", url: "https://www.facebook.com/tun" }),
    ).toBe("https://www.facebook.com/tun");
    expect(channelUrl({ platform: "youtube", handle: "https://youtube.com/@abc", url: "" })).toBe(
      "https://youtube.com/@abc",
    );
    expect(channelUrl({ platform: "tiktok", handle: "x", url: "javascript:alert(1)" })).toBeNull();
  });
});
