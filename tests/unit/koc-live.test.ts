import { describe, expect, it } from "vitest";

import {
  contractFileMime,
  kocDenied,
  kocReducer,
  newCreatorId,
  nextCreatorId,
  type KocAction,
  type KocWho,
} from "@/lib/koc/actions";
import { kocSeed } from "@/lib/koc/data";
import { emptyKoc, eventPayload, replayKoc, type KocEventRow } from "@/lib/koc/replay";
import { kocActionSchema } from "@/lib/koc/schema";

// KOL, KOC bản thật: dựng lại từ nhật ký koc_events, người phụ trách, xóa hồ sơ thêm nhầm, kiểm dữ liệu gửi lên.

const OWNER = "11111111-1111-4111-8111-000000000001";
const LAN = "11111111-1111-4111-8111-000000000005";
const marketing: KocWho = { perms: new Set(["marketing.manage"]), isOwner: false, readOnly: false };

const creator = (name: string, code: string) => ({
  name,
  realName: "",
  kind: "koc" as const,
  status: "prospect" as const,
  ownerId: LAN,
  audience: "VN" as const,
  livesIn: "",
  niches: [],
  channels: [
    {
      platform: "tiktok" as const,
      handle: "@x",
      url: "",
      followers: 1000,
      avgViews: 0,
      engagementRate: 0,
      updatedAt: "2026-12-09",
    },
  ],
  rates: [],
  contract: null,
  trackingCode: code,
  phoneMasked: "Chưa có",
  phoneFull: "",
  zalo: false,
  agency: null,
  tags: [],
  note: "",
});

const row = (seq: number, a: KocAction): KocEventRow => ({
  seq,
  type: a.type,
  payload: eventPayload(a),
  actor_id: a.actor,
  created_at: a.at.replace("Z", "+00:00"),
});

describe("dựng lại từ nhật ký thao tác", () => {
  it("bắt đầu trống, không còn dữ liệu mô phỏng", () => {
    const d = replayKoc([]);
    expect(d).toEqual(emptyKoc());
  });

  it("chạy lần lượt theo seq, người làm và thời điểm lấy từ dòng nhật ký", () => {
    const add: KocAction = {
      type: "addCreator",
      creator: creator("Chị Mai", "MAI"),
      actor: LAN,
      at: "2026-12-08T18:30:00Z",
    };
    const owner: KocAction = {
      type: "setOwner",
      id: "kc-1",
      ownerId: OWNER,
      actor: LAN,
      at: "2026-12-09T03:00:00Z",
    };
    const d = replayKoc([row(7, owner), row(3, add)]);
    expect(d.creators).toHaveLength(1);
    expect(d.creators[0].id).toBe("kc-1");
    expect(d.creators[0].ownerId).toBe(OWNER);
    // 18:30 UTC ngày 08 là 01:30 sáng 09/12 giờ VN.
    expect(d.creators[0].createdAt).toBe("2026-12-09");
    expect(d.activity.map((x) => x.text)).toEqual(["Đổi người phụ trách", "Thêm vào danh sách KOL, KOC"]);
    expect(d.activity.every((x) => x.actor === LAN)).toBe(true);
  });

  it("bỏ qua dòng hỏng thay vì làm hỏng cả khu", () => {
    const add: KocAction = {
      type: "addCreator",
      creator: creator("A", "AAA"),
      actor: LAN,
      at: "2026-12-09T03:00:00Z",
    };
    const d = replayKoc([
      row(1, add),
      {
        seq: 2,
        type: "advanceBooking",
        payload: { id: "bk-99" },
        actor_id: LAN,
        created_at: "2026-12-09T03:01:00+00:00",
      },
      { seq: 3, type: "khongCo", payload: {}, actor_id: LAN, created_at: "2026-12-09T03:02:00+00:00" },
      { seq: 4, type: "addNote", payload: null, actor_id: LAN, created_at: "2026-12-09T03:03:00+00:00" },
    ]);
    expect(d.creators.map((c) => c.name)).toEqual(["A"]);
  });
});

describe("người phụ trách và xóa hồ sơ thêm nhầm", () => {
  const meta = { actor: LAN, at: "2026-12-09T03:00:00Z" };
  const base = kocReducer(emptyKoc(), { type: "addCreator", creator: creator("A", "AAA"), ...meta });

  it("đổi người phụ trách cần chọn người khác người đang phụ trách", () => {
    expect(kocDenied(base, { type: "setOwner", id: "kc-1", ownerId: LAN, ...meta }, marketing)).toMatch(
      /phụ trách rồi/,
    );
    expect(kocDenied(base, { type: "setOwner", id: "kc-1", ownerId: OWNER, ...meta }, marketing)).toBeNull();
    expect(kocDenied(base, { type: "setOwner", id: "kc-9", ownerId: OWNER, ...meta }, marketing)).toMatch(
      /Không tìm thấy/,
    );
  });

  it("xóa được hồ sơ chưa có booking; mã mới không dùng lại mã đã xóa", () => {
    expect(kocDenied(base, { type: "removeCreator", id: "kc-1", ...meta }, marketing)).toBeNull();
    const removed = kocReducer(base, { type: "removeCreator", id: "kc-1", ...meta });
    expect(removed.creators).toHaveLength(0);
    expect(nextCreatorId(removed)).toBe("kc-2");
  });

  it("hồ sơ đã có booking thì không xóa, phải đổi Ngừng hợp tác", () => {
    const booked = kocReducer(base, {
      type: "addBooking",
      booking: {
        creatorId: "kc-1",
        campaign: "Tết",
        products: [],
        format: "short_video",
        postAt: "2026-12-20T13:00:00Z",
        fee: 1_000_000,
        commissionRate: 0,
        note: "",
      },
      ...meta,
    });
    expect(kocDenied(booked, { type: "removeCreator", id: "kc-1", ...meta }, marketing)).toMatch(
      /Ngừng hợp tác/,
    );
  });

  it("bản demo vẫn đánh mã người thêm mới từ kc-9", () => {
    expect(nextCreatorId(kocSeed())).toBe("kc-9");
  });
});

describe("kiểm dữ liệu gửi từ trình duyệt", () => {
  it("người phụ trách phải là mã nhân sự", () => {
    const ok = kocActionSchema.safeParse({ type: "addCreator", creator: creator("A", "AAA") });
    expect(ok.success).toBe(true);
    const bad = kocActionSchema.safeParse({
      type: "addCreator",
      creator: { ...creator("A", "AAA"), ownerId: "u-lan" },
    });
    expect(bad.success).toBe(false);
  });

  it("không nhận tệp hợp đồng hay thao tác lạ qua đường chung", () => {
    expect(
      kocActionSchema.safeParse({
        type: "addContractFile",
        id: "kc-1",
        file: { name: "x.pdf", kind: "contract", size: 1, mime: "application/pdf", url: null, path: "x" },
      }).success,
    ).toBe(false);
    expect(kocActionSchema.safeParse({ type: "dropAll" }).success).toBe(false);
  });

  it("giới hạn số tiền, hoa hồng, đánh giá", () => {
    expect(
      kocActionSchema.safeParse({
        type: "rate",
        id: "kc-1",
        rating: { content: 6, punctuality: 5, results: 5, note: "" },
      }).success,
    ).toBe(false);
    expect(
      kocActionSchema.safeParse({
        type: "recordPayout",
        payout: { creatorId: "kc-1", bookingId: null, kind: "fee", amount: -1, reference: "CK" },
      }).success,
    ).toBe(false);
  });
});

describe("loại tệp hợp đồng", () => {
  it("nhận Word .doc, .docx kể cả khi trình duyệt báo loại tệp trống", () => {
    const doc = "application/msword";
    const docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    expect(contractFileMime("hop-dong.doc", "")).toBe(doc);
    expect(contractFileMime("HOP DONG.DOCX", "")).toBe(docx);
    expect(contractFileMime("hop-dong.docx", "application/octet-stream")).toBe(docx);
    expect(contractFileMime("scan.PDF", "")).toBe("application/pdf");
    expect(contractFileMime("anh.jpeg", "")).toBe("image/jpeg");
    // Trình duyệt đã báo đúng loại thì giữ nguyên; đuôi lạ thì trả lại loại trình duyệt báo để bị chặn.
    expect(contractFileMime("x.bin", "application/pdf")).toBe("application/pdf");
    expect(contractFileMime("anh.gif", "image/gif")).toBe("image/gif");
    expect(contractFileMime("khong-duoi", "")).toBe("");
  });

  it("tải được tệp .doc lên hợp đồng đã có", () => {
    const at = "2026-12-22T03:00:00.000Z";
    let data = kocReducer(emptyKoc(), {
      type: "addCreator",
      creator: creator("Word Cũ", "WORDCU"),
      actor: OWNER,
      at,
    } as KocAction);
    const id = data.creators[0]!.id;
    data = kocReducer(data, {
      type: "setContract",
      id,
      contract: {
        code: "HĐ-KOC-2612-01",
        status: "signed",
        startsOn: "2026-12-22",
        endsOn: "2027-06-22",
        commissionRate: 5,
        usageRightsMonths: 6,
        exclusivity: null,
      },
      actor: OWNER,
      at,
    } as KocAction);
    const add = {
      type: "addContractFile",
      id,
      file: { name: "hop-dong.doc", kind: "contract", size: 2048, mime: "application/msword", url: null },
      actor: OWNER,
      at,
    } as KocAction;
    expect(kocDenied(data, add, marketing)).toBeNull();
    expect(kocReducer(data, add).creators[0]!.contract!.files).toHaveLength(1);
  });
});

describe("hai người thêm KOL, KOC cùng lúc", () => {
  it("mỗi người mở đúng hồ sơ mình vừa thêm, kể cả sau khi dựng lại từ nhật ký", () => {
    const a = newCreatorId(emptyKoc());
    const b = newCreatorId(emptyKoc());
    expect(a).toMatch(/^kc-[0-9a-f]{10}$/);
    expect(a).not.toBe(b);
    // Cả hai máy cùng thấy danh sách trống; server ghi lần lượt.
    const rows: KocEventRow[] = [
      {
        seq: 1,
        type: "addCreator",
        payload: { id: b, creator: creator("Người B", "BBB") },
        actor_id: OWNER,
        created_at: "2026-12-22T03:00:00Z",
      },
      {
        seq: 2,
        type: "addCreator",
        payload: { id: a, creator: creator("Người A", "AAA") },
        actor_id: LAN,
        created_at: "2026-12-22T03:00:01Z",
      },
    ];
    const data = replayKoc(rows);
    expect(data.creators.find((c) => c.id === a)?.name).toBe("Người A");
    expect(data.creators.find((c) => c.id === b)?.name).toBe("Người B");
    expect(
      kocActionSchema.safeParse({ type: "addCreator", id: a, creator: creator("X", "XXX") }).success,
    ).toBe(true);
  });

  it("không dùng lại mã hồ sơ đang có hay đã xóa", () => {
    const at = "2026-12-22T03:00:00.000Z";
    const add = (id: string, name: string, code: string) =>
      ({ type: "addCreator", id, creator: creator(name, code), actor: OWNER, at }) as KocAction;
    let data = kocReducer(emptyKoc(), add("kc-aaaaaaaaaa", "Một", "MOT"));
    expect(kocDenied(data, add("kc-aaaaaaaaaa", "Hai", "HAI"), marketing)).toMatch(/đã có/);
    data = kocReducer(data, { type: "removeCreator", id: "kc-aaaaaaaaaa", actor: OWNER, at } as KocAction);
    expect(kocDenied(data, add("kc-aaaaaaaaaa", "Hai", "HAI"), marketing)).toMatch(/đã có/);
    expect(kocDenied(data, add("kc-bbbbbbbbbb", "Hai", "HAI"), marketing)).toBeNull();
  });
});
