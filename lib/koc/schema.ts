import { z } from "zod";

// Kiểm dữ liệu mỗi thao tác KOL, KOC gửi từ trình duyệt lên server (bản thật). Nhật ký koc_events chỉ nhận thao tác
// đã qua lớp này và kocDenied. Tệp hợp đồng đi đường riêng (tải lên bằng link ký) nên không nhận ở đây.

const id = z.string().regex(/^[a-z0-9-]{1,40}$/, "Mã không đúng.");
const text = (max: number) => z.string().max(max, `Tối đa ${max} ký tự.`);
const count = z.number().int().min(0).max(10_000_000_000);
const money = z.number().int().min(0).max(100_000_000_000);
const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày chưa đúng.");
const iso = z.iso.datetime({ offset: true });
const https = z
  .string()
  .max(500)
  .regex(/^https:\/\/\S+$/, "Link cần bắt đầu bằng https://");

const kind = z.enum(["kol", "koc", "affiliate"]);
const platform = z.enum(["tiktok", "facebook", "youtube", "instagram"]);
const partnerStatus = z.enum(["prospect", "negotiating", "active", "paused", "ended"]);
const format = z.enum(["short_video", "livestream", "post", "story", "showroom_visit"]);

const channel = z.object({
  platform,
  handle: text(100),
  url: z.union([z.literal(""), https]),
  followers: count,
  avgViews: count,
  engagementRate: z.number().min(0).max(100),
  updatedAt: ymd,
});

const creator = z.object({
  name: text(80),
  realName: text(80),
  kind,
  status: partnerStatus,
  ownerId: z.uuid("Chọn người phụ trách."),
  audience: z.enum(["VN", "KR"]),
  livesIn: text(120),
  niches: z.array(text(60)).max(10),
  channels: z.array(channel).min(1).max(6),
  rates: z.array(z.object({ format, price: money })).max(6),
  contract: z.null(),
  trackingCode: text(12),
  phoneMasked: text(40),
  phoneFull: text(40),
  zalo: z.boolean(),
  agency: text(120).nullable(),
  tags: z.array(text(40)).max(10),
  note: text(500),
});

// Người không được xem số không gửi phoneFull (giữ số cũ). phoneMasked server tự tính lại theo đầu số.
const creatorEdit = creator
  .pick({
    name: true,
    realName: true,
    kind: true,
    audience: true,
    livesIn: true,
    niches: true,
    channels: true,
    rates: true,
    trackingCode: true,
    zalo: true,
    agency: true,
    note: true,
  })
  .extend({ phoneFull: text(40).optional() });

const leadStage = z.enum(["new", "contacted", "quoted", "deposit", "won", "lost"]);
const vatRate = z.number().min(0, "VAT từ 0 đến 20%.").max(20, "VAT từ 0 đến 20%.");
const leadRate = z.number().min(0, "Hoa hồng từ 0 đến 30%.").max(30, "Hoa hồng từ 0 đến 30%.");

export const kocActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("addCreator"), id: id.optional(), creator }),
  z.object({ type: z.literal("setStatus"), id, status: partnerStatus }),
  z.object({ type: z.literal("setOwner"), id, ownerId: z.uuid("Chọn người phụ trách.") }),
  z.object({ type: z.literal("removeCreator"), id }),
  z.object({ type: z.literal("editCreator"), id, creator: creatorEdit }),
  z.object({
    type: z.literal("addLead"),
    id,
    lead: z.object({
      creatorId: id,
      bookingId: id.nullable(),
      name: text(80),
      orderCode: text(40),
      market: z.enum(["VN", "KR"]),
      createdAt: ymd,
      stage: leadStage,
      orderValue: money,
      note: text(300),
      vatRate,
      commissionRate: leadRate,
    }),
  }),
  z.object({
    type: z.literal("updateLead"),
    id,
    stage: leadStage,
    orderValue: money,
    vatRate,
    commissionRate: leadRate,
  }),
  z.object({ type: z.literal("removeLead"), id }),
  z.object({ type: z.literal("addNote"), id, text: text(1000).trim().min(1, "Ghi chú trống.") }),
  z.object({
    type: z.literal("rate"),
    id,
    rating: z.object({
      content: z.number().int().min(1).max(5),
      punctuality: z.number().int().min(1).max(5),
      results: z.number().int().min(1).max(5),
      note: text(500),
    }),
  }),
  z.object({
    type: z.literal("addBooking"),
    booking: z.object({
      creatorId: id,
      campaign: text(120),
      products: z.array(text(200)).max(10),
      format,
      postAt: iso,
      fee: money,
      commissionRate: z.number().min(0).max(30),
      note: text(1000),
    }),
  }),
  z.object({ type: z.literal("advanceBooking"), id }),
  z.object({ type: z.literal("cancelBooking"), id, reason: text(300) }),
  z.object({
    type: z.literal("addPost"),
    bookingId: id,
    post: z.object({
      url: z.string().max(500),
      platform,
      postedAt: iso,
      views: count,
      likes: count,
      comments: count,
      shares: count,
    }),
  }),
  z.object({ type: z.literal("sendSample"), bookingId: id, product: text(200), serial: text(60).nullable() }),
  z.object({ type: z.literal("sampleStatus"), id, status: z.enum(["with_creator", "returned", "gifted"]) }),
  z.object({
    type: z.literal("recordPayout"),
    payout: z.object({
      creatorId: id,
      bookingId: id.nullable(),
      kind: z.enum(["fee", "commission"]),
      amount: money,
      reference: text(120),
    }),
  }),
  z.object({
    type: z.literal("setContract"),
    id,
    contract: z.object({
      code: text(40),
      startsOn: ymd,
      endsOn: ymd,
      commissionRate: z.number().min(0).max(30),
      exclusivity: text(200).nullable(),
      usageRightsMonths: z.number().int().min(0).max(36),
      status: z.enum(["draft", "signed", "expired"]),
    }),
  }),
  z.object({ type: z.literal("removeContractFile"), id, fileId: z.string().regex(/^[a-z0-9-]{1,60}$/) }),
  // Mã trình duyệt gửi chỉ để giữ chỗ; server thay bằng mã ngẫu nhiên của server trước khi ghi.
  z.object({ type: z.literal("setPortal"), id, token: z.string().max(60) }),
  z.object({ type: z.literal("revokePortal"), id }),
]);

export type KocActionInput = z.infer<typeof kocActionSchema>;

export const kocUploadSchema = z.object({
  creatorId: id,
  kind: z.enum(["contract", "appendix", "acceptance"]),
  name: z.string().trim().min(1, "Tệp chưa có tên.").max(200),
  mime: z.string().max(120),
  size: z
    .number()
    .int()
    .min(1)
    .max(10 * 1024 * 1024, "Tệp lớn hơn 10MB. Nén lại hoặc chụp thành PDF nhỏ hơn."),
});
