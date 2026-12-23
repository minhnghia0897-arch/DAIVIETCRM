import { LEAD_STAGE_LABEL } from "@/lib/leads/labels";

import { BUDGET_LIMIT, FORMAT_LABEL, STATUS_LABEL, nextStatus, stepBlocker } from "./logic";
import { PORTAL_TOKEN } from "./portal";
import type {
  AttributedLead,
  Booking,
  Contract,
  ContractFile,
  Creator,
  KocData,
  PartnerStatus,
  Payout,
  Post,
  Rating,
  Sample,
} from "./types";

// Thao tác trên dữ liệu KOL, KOC: kiểm quyền và điều kiện (kocDenied) rồi mới đổi dữ liệu (kocReducer). Hàm thuần,
// thời điểm truyền từ ngoài. Bản thật chạy kocDenied ở server trước khi ghi nhật ký koc_events (app/(app)/kol/actions.ts).

/**
 * Khu KOL, KOC nằm trong menu Marketing (10/10/2026): xem theo `marketing.view`, quản lý theo `marketing.manage`;
 * duyệt ngân sách vượt mức: Owner; ghi tiền trả cho KOL, KOC: người xác nhận được thanh toán.
 */
export const KOC_VIEW = ["marketing.view"];
export const KOC_MANAGE = "marketing.manage";
export const KOC_PAYOUT = "payment.confirm";

export interface KocWho {
  perms: ReadonlySet<string>;
  isOwner: boolean;
  readOnly: boolean;
}

type Meta = { actor: string; at: string };

export type CreatorDraft = Omit<Creator, "id" | "createdAt" | "rating" | "contract"> & {
  contract: Creator["contract"];
};
/**
 * Thông tin hồ sơ sửa được; trạng thái, người phụ trách, hợp đồng, đánh giá có thao tác riêng. Có `phoneFull` thì thay
 * số (chuỗi rỗng là bỏ số), không có thì giữ số cũ: người không được xem số không thấy số cũ nên không ghi đè nhầm.
 */
export type CreatorEdit = Pick<
  Creator,
  | "name"
  | "realName"
  | "kind"
  | "audience"
  | "livesIn"
  | "niches"
  | "channels"
  | "rates"
  | "trackingCode"
  | "zalo"
  | "agency"
  | "note"
> & { phoneFull?: string; phoneMasked?: string };

/**
 * Lead, đơn nhân viên ghi tay về một KOL, KOC; giai đoạn, giá trị, VAT, hoa hồng sửa được về sau (cọc rồi chốt).
 * Tiền KOL nhận = hoa hồng (%) × giá trước VAT (giá bán chia 1 + VAT), cả hai % nhập tay trên đơn.
 */
export type ManualLeadDraft = Pick<
  AttributedLead,
  "creatorId" | "bookingId" | "name" | "market" | "createdAt" | "stage" | "orderValue"
> & { orderCode: string; note: string; vatRate: number; commissionRate: number };
/** Phần sửa được của một đơn ghi tay. */
export type ManualLeadTerms = Pick<ManualLeadDraft, "stage" | "orderValue" | "vatRate" | "commissionRate">;

export type BookingDraft = Pick<
  Booking,
  "creatorId" | "campaign" | "products" | "format" | "postAt" | "fee" | "commissionRate" | "note"
>;

export type KocAction =
  /** `id` do máy người thêm tạo (newCreatorId) để mở đúng hồ sơ vừa thêm dù người khác cùng lúc thêm người mới;
   * nhật ký cũ không có `id` thì đánh số theo thứ tự (nextCreatorId). */
  | ({ type: "addCreator"; id?: string; creator: CreatorDraft } & Meta)
  | ({ type: "setStatus"; id: string; status: PartnerStatus } & Meta)
  | ({ type: "setOwner"; id: string; ownerId: string } & Meta)
  | ({ type: "removeCreator"; id: string } & Meta)
  | ({ type: "editCreator"; id: string; creator: CreatorEdit } & Meta)
  /** `id` do máy người ghi tạo (newLeadId), như addCreator. */
  | ({ type: "addLead"; id: string; lead: ManualLeadDraft } & Meta)
  | ({ type: "updateLead"; id: string } & ManualLeadTerms & Meta)
  | ({ type: "removeLead"; id: string } & Meta)
  | ({ type: "addNote"; id: string; text: string } & Meta)
  | ({ type: "rate"; id: string; rating: Omit<Rating, "by" | "at"> } & Meta)
  | ({ type: "addBooking"; booking: BookingDraft } & Meta)
  | ({ type: "advanceBooking"; id: string } & Meta)
  | ({ type: "cancelBooking"; id: string; reason: string } & Meta)
  | ({ type: "addPost"; bookingId: string; post: Post } & Meta)
  | ({ type: "sendSample"; bookingId: string; product: string; serial: string | null } & Meta)
  | ({ type: "sampleStatus"; id: string; status: Sample["status"] } & Meta)
  | ({ type: "recordPayout"; payout: Omit<Payout, "id" | "paidAt" | "recordedBy"> } & Meta)
  | ({ type: "setContract"; id: string; contract: Omit<Contract, "files"> } & Meta)
  | ({
      type: "addContractFile";
      id: string;
      file: Omit<ContractFile, "id" | "uploadedAt" | "uploadedBy">;
    } & Meta)
  | ({ type: "removeContractFile"; id: string; fileId: string } & Meta)
  /** Tạo (hoặc tạo lại) link riêng cho người này tự theo dõi đơn, hoa hồng. Bản thật: server thay mã trình duyệt gửi
   * bằng mã ngẫu nhiên của server (app/(app)/kol/actions.ts). */
  | ({ type: "setPortal"; id: string; token: string } & Meta)
  | ({ type: "revokePortal"; id: string } & Meta);

/** Tệp hợp đồng nhận: PDF, ảnh chụp, Word (.docx và .doc cũ); tối đa 10MB mỗi tệp. */
export const CONTRACT_FILE_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "Ảnh JPG",
  "image/png": "Ảnh PNG",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word",
  "application/msword": "Word",
};
/** Đuôi tệp lưu trong bucket theo loại tệp. */
export const CONTRACT_FILE_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/msword": "doc",
};
export const CONTRACT_FILE_MAX = 10 * 1024 * 1024;

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
};

/**
 * Loại tệp hợp đồng theo trình duyệt báo, hoặc theo đuôi tên tệp khi trình duyệt không biết (máy Windows chưa cài
 * Word thường báo trống với tệp .docx, .doc). Trả chuỗi trình duyệt báo nếu không nhận ra.
 */
export function contractFileMime(name: string, type: string): string {
  if (CONTRACT_FILE_TYPES[type]) return type;
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  return (ext && MIME_BY_EXT[ext]) || type;
}

const READ_ONLY = "Đang xem như người dùng khác, chỉ đọc.";

/**
 * Mã cho người mới thêm: kc-<số>. Lấy số lớn nhất đã dùng (kể cả khi đã xóa hồ sơ thêm nhầm) để không trùng mã cũ;
 * bản demo có 8 người mẫu nên người thêm đầu tiên là kc-9 (app/(app)/kol/[id]/page.demo.tsx).
 */
export function nextCreatorId(data: KocData): string {
  const used = data.creators.map((c) => Number(/^kc-(\d+)$/.exec(c.id)?.[1] ?? 0));
  const removed = data.activity.map((a) => Number(/^kc-(\d+)$/.exec(a.creatorId)?.[1] ?? 0));
  return `kc-${Math.max(data.creators.length, ...used, ...removed) + 1}`;
}

function randomId(prefix: string, taken: ReadonlySet<string>): string {
  for (;;) {
    // getRandomValues chạy cả khi trang mở qua http (randomUUID chỉ có trên https).
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(16).padStart(2, "0"));
    const id = `${prefix}-${hex.join("")}`;
    if (!taken.has(id)) return id;
  }
}

/** Mã hồ sơ mới, ngẫu nhiên nên hai người thêm cùng lúc không trùng; tránh mã đang dùng hay đã xóa. */
export function newCreatorId(data: KocData): string {
  return randomId(
    "kc",
    new Set([...data.creators.map((c) => c.id), ...data.activity.map((a) => a.creatorId)]),
  );
}

/** Mã đơn ghi tay mới, ngẫu nhiên như mã hồ sơ. */
export function newLeadId(data: KocData): string {
  return randomId("ld", new Set(data.leads.map((l) => l.id)));
}

/** Số che tạm trên máy người nhập cho tới khi server chuẩn hóa và che lại theo đầu số. */
export function draftPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 6 ? `${digits.slice(0, 3)}•••${digits.slice(-3)}` : "Chưa có";
}

/** Giai đoạn chọn được khi ghi đơn tay, theo thứ tự. */
export const MANUAL_STAGES: AttributedLead["stage"][] = [
  "new",
  "contacted",
  "quoted",
  "deposit",
  "won",
  "lost",
];

const PHONE_IN_TEXT = "Không ghi số điện thoại khách ở đây; số khách nằm ở hồ sơ khách trên CRM.";
/** Chuỗi có dãy từ 8 chữ số trở lên (bỏ dấu cách, chấm, ngoặc, dấu cộng) thì coi như có số điện thoại. */
const hasPhone = (s: string) => /\d{8,}/.test(s.replace(/[\s.()+]/g, ""));

/** VAT tối đa, hoa hồng tối đa nhập được trên một đơn ghi tay (%). */
export const MAX_VAT = 20;
export const MAX_RATE = 30;

function leadTermsIssue(t: ManualLeadTerms): string | null {
  if (!(Number.isInteger(t.orderValue) && t.orderValue >= 0)) return "Giá trị đơn là số tiền không âm.";
  if ((t.stage === "deposit" || t.stage === "won") && !(t.orderValue > 0))
    return "Đơn đã cọc hoặc đã chốt cần ghi giá trị đơn.";
  if (!(t.vatRate >= 0 && t.vatRate <= MAX_VAT)) return `VAT từ 0 đến ${MAX_VAT}%.`;
  if (!(t.commissionRate >= 0 && t.commissionRate <= MAX_RATE)) return `Hoa hồng từ 0 đến ${MAX_RATE}%.`;
  return null;
}

function codeIssue(data: KocData, raw: string, selfId?: string): string | null {
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{3,12}$/.test(code)) return "Mã giới thiệu gồm 3 đến 12 chữ in và số, không dấu.";
  if (data.creators.some((x) => x.id !== selfId && x.trackingCode === code))
    return `Mã ${code} đã có người dùng.`;
  return null;
}

/** Hồ sơ thêm nhầm chỉ xóa được khi chưa có booking, hàng mẫu, tiền trả hay lead nào gắn với người đó. */
export function removeBlocker(data: KocData, id: string): string | null {
  if (data.bookings.some((b) => b.creatorId === id))
    return "Đã có booking, đổi trạng thái Ngừng hợp tác thay vì xóa.";
  if (data.samples.some((s) => s.creatorId === id)) return "Đã gửi hàng mẫu, không xóa được hồ sơ.";
  if (data.payouts.some((p) => p.creatorId === id)) return "Đã ghi tiền trả, không xóa được hồ sơ.";
  if (data.leads.some((l) => l.creatorId === id))
    return "Đã có lead có mã của người này, không xóa được hồ sơ.";
  return null;
}

/** Lý do không được làm; null khi được. */
export function kocDenied(data: KocData, a: KocAction, who: KocWho): string | null {
  if (who.readOnly) return READ_ONLY;
  if (!who.perms.has(KOC_MANAGE)) return "Anh chị chưa được cấp quyền quản lý KOL, KOC.";
  const creator = (id: string) => data.creators.find((c) => c.id === id);
  const booking = (id: string) => data.bookings.find((b) => b.id === id);
  switch (a.type) {
    case "addCreator": {
      const c = a.creator;
      if (
        a.id !== undefined &&
        (!/^[a-z0-9-]{1,40}$/.test(a.id) ||
          data.creators.some((x) => x.id === a.id) ||
          data.activity.some((x) => x.creatorId === a.id))
      )
        return "Hồ sơ này đã có, tải lại trang rồi thử lại.";
      if (!c.name.trim()) return "Cần nhập tên hiển thị.";
      if (!c.channels.length || !c.channels.every((ch) => ch.handle.trim()))
        return "Cần ít nhất một kênh có tên tài khoản.";
      if (c.channels.some((ch) => ch.url.trim() && !/^https:\/\/\S+$/.test(ch.url.trim())))
        return "Link kênh cần bắt đầu bằng https://";
      return codeIssue(data, c.trackingCode);
    }
    case "editCreator": {
      if (!creator(a.id)) return "Không tìm thấy KOL, KOC này.";
      const e = a.creator;
      if (!e.name.trim()) return "Cần nhập tên hiển thị.";
      if (!e.channels.length || !e.channels.every((ch) => ch.handle.trim()))
        return "Cần ít nhất một kênh có tên tài khoản.";
      if (e.channels.some((ch) => ch.url.trim() && !/^https:\/\/\S+$/.test(ch.url.trim())))
        return "Link kênh cần bắt đầu bằng https://";
      return codeIssue(data, e.trackingCode, a.id);
    }
    case "addLead": {
      const l = a.lead;
      if (!/^[a-z0-9-]{1,40}$/.test(a.id) || data.leads.some((x) => x.id === a.id))
        return "Đơn này đã ghi rồi, tải lại trang rồi thử lại.";
      if (!creator(l.creatorId)) return "Không tìm thấy KOL, KOC này.";
      if (!l.name.trim()) return "Cần ghi tên khách hoặc mã đơn.";
      if ([l.name, l.orderCode, l.note].some(hasPhone)) return PHONE_IN_TEXT;
      if (l.bookingId && booking(l.bookingId)?.creatorId !== l.creatorId)
        return "Booking không thuộc người này.";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(l.createdAt) || l.createdAt > vnDay(a.at))
        return "Ngày đơn không được sau hôm nay.";
      const code = l.orderCode.trim().toUpperCase();
      const dup = code ? data.leads.find((x) => x.orderCode?.toUpperCase() === code) : null;
      if (dup) {
        const who = data.creators.find((c) => c.id === dup.creatorId)?.name ?? "người khác";
        return `Đơn ${code} đã ghi cho ${who}.`;
      }
      return leadTermsIssue(l);
    }
    case "updateLead":
    case "removeLead": {
      const l = data.leads.find((x) => x.id === a.id);
      if (!l) return "Không tìm thấy đơn này.";
      if (!l.manual) return "Chỉ sửa, xóa được đơn ghi tay.";
      return a.type === "updateLead" ? leadTermsIssue(a) : null;
    }
    case "setStatus":
    case "addNote":
    case "rate":
      return creator(a.id) ? null : "Không tìm thấy KOL, KOC này.";
    case "setOwner": {
      const c = creator(a.id);
      if (!c) return "Không tìm thấy KOL, KOC này.";
      if (!a.ownerId) return "Chọn người phụ trách.";
      return c.ownerId === a.ownerId ? "Người này đang phụ trách rồi." : null;
    }
    case "removeCreator":
      return creator(a.id) ? removeBlocker(data, a.id) : "Không tìm thấy KOL, KOC này.";
    case "addBooking": {
      const c = creator(a.booking.creatorId);
      if (!c) return "Chọn KOL, KOC cho booking.";
      if (c.status === "paused" || c.status === "ended")
        return `Đang ${STATUS_LABEL[c.status].toLowerCase()} với ${c.name}. Đổi trạng thái trước khi đặt booking mới.`;
      if (!a.booking.campaign.trim()) return "Cần nhập tên chiến dịch.";
      if (a.booking.fee < 0 || a.booking.commissionRate < 0 || a.booking.commissionRate > 30)
        return "Chi phí không âm, hoa hồng từ 0 đến 30%.";
      return null;
    }
    case "advanceBooking": {
      const b = booking(a.id);
      if (!b) return "Không tìm thấy booking.";
      const to = nextStatus(b);
      if (!to) return "Booking đã xong hoặc đã hủy.";
      if (b.status === "budget_pending" && !who.isOwner)
        return `Booking trên ${BUDGET_LIMIT.toLocaleString("vi-VN")}đ cần Owner duyệt ngân sách.`;
      if (to === "paid" && !who.perms.has(KOC_PAYOUT)) return "Cần quyền xác nhận thanh toán để ghi đã trả.";
      return stepBlocker(data, b, to);
    }
    case "cancelBooking": {
      const b = booking(a.id);
      if (!b) return "Không tìm thấy booking.";
      if (["posted", "accepted", "paid", "cancelled"].includes(b.status))
        return "Bài đã đăng thì không hủy được booking.";
      return a.reason.trim() ? null : "Cần ghi lý do hủy.";
    }
    case "addPost": {
      const b = booking(a.bookingId);
      if (!b || b.status === "cancelled") return "Không tìm thấy booking.";
      if (!/^https:\/\/\S+$/.test(a.post.url)) return "Link bài cần bắt đầu bằng https://";
      if ([a.post.views, a.post.likes, a.post.comments, a.post.shares].some((n) => !(n >= 0)))
        return "Lượt xem, tương tác là số không âm.";
      return null;
    }
    case "sendSample":
      return booking(a.bookingId) && a.product.trim() ? null : "Chọn booking và sản phẩm gửi mẫu.";
    case "sampleStatus":
      return data.samples.some((s) => s.id === a.id) ? null : "Không tìm thấy hàng mẫu.";
    case "recordPayout": {
      if (!who.perms.has(KOC_PAYOUT)) return "Cần quyền xác nhận thanh toán để ghi tiền trả cho KOL, KOC.";
      if (!creator(a.payout.creatorId)) return "Không tìm thấy KOL, KOC này.";
      if (!(a.payout.amount > 0)) return "Số tiền phải lớn hơn 0.";
      if (!a.payout.reference.trim()) return "Cần ghi mã giao dịch hoặc nội dung chuyển khoản.";
      return null;
    }
    case "setContract": {
      if (!creator(a.id)) return "Không tìm thấy KOL, KOC này.";
      const k = a.contract;
      if (!k.code.trim()) return "Cần nhập số hợp đồng.";
      if (!k.startsOn || !k.endsOn || k.endsOn < k.startsOn)
        return "Ngày kết thúc phải từ ngày bắt đầu trở đi.";
      if (!(k.commissionRate >= 0 && k.commissionRate <= 30)) return "Hoa hồng từ 0 đến 30%.";
      if (!(k.usageRightsMonths >= 0 && k.usageRightsMonths <= 36))
        return "Quyền dùng lại nội dung từ 0 đến 36 tháng.";
      return null;
    }
    case "addContractFile": {
      const c = creator(a.id);
      if (!c) return "Không tìm thấy KOL, KOC này.";
      if (!c.contract) return "Tạo hợp đồng trước rồi mới tải tệp lên.";
      if (!CONTRACT_FILE_TYPES[a.file.mime]) return "Chỉ nhận tệp PDF, ảnh JPG, PNG hoặc Word.";
      if (a.file.size > CONTRACT_FILE_MAX) return "Tệp lớn hơn 10MB. Nén lại hoặc chụp thành PDF nhỏ hơn.";
      if (!a.file.name.trim()) return "Tệp chưa có tên.";
      return null;
    }
    case "removeContractFile":
      return creator(a.id)?.contract?.files.some((f) => f.id === a.fileId) ? null : "Không tìm thấy tệp này.";
    case "setPortal": {
      if (!creator(a.id)) return "Không tìm thấy KOL, KOC này.";
      if (!PORTAL_TOKEN.test(a.token)) return "Mã link chưa đúng, bấm tạo lại.";
      return data.creators.some((c) => c.portal?.token === a.token) ? "Mã link bị trùng, bấm tạo lại." : null;
    }
    case "revokePortal": {
      const c = creator(a.id);
      if (!c) return "Không tìm thấy KOL, KOC này.";
      return c.portal?.token !== null && c.portal?.token !== undefined
        ? null
        : "Người này chưa có link để thu hồi.";
    }
  }
}

/** Trường hiện trong dòng hoạt động khi sửa thông tin. Không ghi giá trị số điện thoại vào nhật ký. */
const EDIT_LABEL = {
  name: "tên hiển thị",
  realName: "tên thật",
  kind: "loại",
  audience: "khán giả",
  livesIn: "nơi sống",
  niches: "chủ đề",
  channels: "kênh",
  rates: "bảng giá",
  trackingCode: "mã giới thiệu",
  phoneFull: "số điện thoại",
  zalo: "Zalo",
  agency: "quản lý, agency",
  note: "ghi chú",
} satisfies Partial<Record<keyof Creator, string>>;

const pct = (n: number) => `${n.toLocaleString("vi-VN")}%`;
const leadText = (l: AttributedLead) =>
  `${l.name}${l.orderCode ? ` (${l.orderCode})` : ""}, ${LEAD_STAGE_LABEL[l.stage] ?? l.stage}` +
  (l.orderValue ? `, ${l.orderValue.toLocaleString("vi-VN")}đ` : "") +
  (l.commissionRate !== undefined
    ? `, hoa hồng ${pct(l.commissionRate)} trên giá trước VAT ${pct(l.vatRate ?? 0)}`
    : "");

function log(data: KocData, creatorId: string, a: Meta, text: string): KocData {
  return { ...data, activity: [{ creatorId, at: a.at, actor: a.actor, text }, ...data.activity] };
}

/** Ngày theo giờ VN của một thời điểm UTC (dd của lịch VN, không phụ thuộc múi giờ máy). */
const vnDay = (at: string) => new Date(Date.parse(at) + 7 * 3_600_000).toISOString().slice(0, 10);

const nextId = (prefix: string, xs: { id: string }[]) =>
  `${prefix}-${String(xs.length + 1).padStart(2, "0")}`;

/** Đổi dữ liệu theo thao tác. Gọi sau khi kocDenied trả null. */
export function kocReducer(data: KocData, a: KocAction): KocData {
  const withContract = (id: string, f: (k: Contract) => Contract) => ({
    ...data,
    creators: data.creators.map((c) => (c.id === id && c.contract ? { ...c, contract: f(c.contract) } : c)),
  });
  switch (a.type) {
    case "setContract": {
      const prev = data.creators.find((c) => c.id === a.id)?.contract;
      const next = {
        ...data,
        creators: data.creators.map((c) =>
          c.id === a.id
            ? { ...c, contract: { ...a.contract, code: a.contract.code.trim(), files: prev?.files ?? [] } }
            : c,
        ),
      };
      return log(next, a.id, a, `${prev ? "Sửa" : "Tạo"} hợp đồng ${a.contract.code.trim()}`);
    }
    case "addContractFile": {
      const all = data.creators.flatMap((c) => c.contract?.files ?? []);
      const file: ContractFile = {
        ...a.file,
        id: `cf-${String(all.length + 1).padStart(2, "0")}-${a.at.slice(11, 19).replace(/:/g, "")}`,
        uploadedAt: vnDay(a.at),
        uploadedBy: a.actor,
      };
      return log(
        withContract(a.id, (k) => ({ ...k, files: [file, ...k.files] })),
        a.id,
        a,
        `Tải lên tệp hợp đồng ${file.name}`,
      );
    }
    case "removeContractFile": {
      const name = data.creators
        .find((c) => c.id === a.id)
        ?.contract?.files.find((f) => f.id === a.fileId)?.name;
      return log(
        withContract(a.id, (k) => ({ ...k, files: k.files.filter((f) => f.id !== a.fileId) })),
        a.id,
        a,
        `Gỡ tệp hợp đồng ${name ?? ""}`.trim(),
      );
    }
    case "addCreator": {
      const id = a.id ?? nextCreatorId(data);
      const c: Creator = {
        ...a.creator,
        id,
        trackingCode: a.creator.trackingCode.trim().toUpperCase(),
        rating: null,
        createdAt: vnDay(a.at),
      };
      return log({ ...data, creators: [c, ...data.creators] }, id, a, "Thêm vào danh sách KOL, KOC");
    }
    case "setStatus": {
      const next = {
        ...data,
        creators: data.creators.map((c) => (c.id === a.id ? { ...c, status: a.status } : c)),
      };
      return log(next, a.id, a, `Đổi trạng thái: ${STATUS_LABEL[a.status]}`);
    }
    case "setOwner": {
      const next = {
        ...data,
        creators: data.creators.map((c) => (c.id === a.id ? { ...c, ownerId: a.ownerId } : c)),
      };
      return log(next, a.id, a, "Đổi người phụ trách");
    }
    case "removeCreator": {
      const name = data.creators.find((c) => c.id === a.id)?.name ?? "";
      return log(
        { ...data, creators: data.creators.filter((c) => c.id !== a.id) },
        a.id,
        a,
        `Xóa hồ sơ thêm nhầm ${name}`.trim(),
      );
    }
    case "editCreator": {
      const prev = data.creators.find((c) => c.id === a.id)!;
      const { phoneFull, phoneMasked, ...e } = a.creator;
      const day = vnDay(a.at);
      const channels = e.channels.map((ch) => {
        const handle = ch.handle.trim();
        const url = ch.url.trim();
        const old = prev.channels.find((o) => o.platform === ch.platform && o.handle === handle);
        const same =
          old &&
          old.url === url &&
          old.followers === ch.followers &&
          old.avgViews === ch.avgViews &&
          old.engagementRate === ch.engagementRate;
        return { ...ch, handle, url, updatedAt: same ? old.updatedAt : day };
      });
      const next: Creator = {
        ...prev,
        ...e,
        name: e.name.trim(),
        realName: e.realName.trim(),
        livesIn: e.livesIn.trim(),
        agency: e.agency?.trim() || null,
        note: e.note.trim(),
        trackingCode: e.trackingCode.trim().toUpperCase(),
        channels,
        ...(phoneFull === undefined ? {} : { phoneFull, phoneMasked: phoneMasked ?? "Chưa có" }),
      };
      const changed = (Object.keys(EDIT_LABEL) as (keyof typeof EDIT_LABEL)[])
        .filter((k) => JSON.stringify(prev[k]) !== JSON.stringify(next[k]))
        .map((k) => EDIT_LABEL[k]);
      return log(
        { ...data, creators: data.creators.map((c) => (c.id === a.id ? next : c)) },
        a.id,
        a,
        changed.length ? `Sửa thông tin: ${changed.join(", ")}` : "Sửa thông tin",
      );
    }
    case "addLead": {
      const l: AttributedLead = {
        ...a.lead,
        id: a.id,
        name: a.lead.name.trim(),
        orderCode: a.lead.orderCode.trim().toUpperCase(),
        note: a.lead.note.trim(),
        manual: true,
        recordedBy: a.actor,
      };
      return log({ ...data, leads: [l, ...data.leads] }, l.creatorId, a, `Ghi đơn nhập tay: ${leadText(l)}`);
    }
    case "updateLead": {
      const prev = data.leads.find((x) => x.id === a.id)!;
      const l = {
        ...prev,
        stage: a.stage,
        orderValue: a.orderValue,
        vatRate: a.vatRate,
        commissionRate: a.commissionRate,
      };
      return log(
        { ...data, leads: data.leads.map((x) => (x.id === a.id ? l : x)) },
        l.creatorId,
        a,
        `Sửa đơn nhập tay: ${leadText(l)}`,
      );
    }
    case "removeLead": {
      const l = data.leads.find((x) => x.id === a.id)!;
      return log(
        { ...data, leads: data.leads.filter((x) => x.id !== a.id) },
        l.creatorId,
        a,
        `Xóa đơn nhập tay: ${l.name}${l.orderCode ? ` (${l.orderCode})` : ""}`,
      );
    }
    case "addNote":
      return log(data, a.id, a, `Ghi chú: ${a.text.trim()}`);
    case "rate": {
      const rating: Rating = { ...a.rating, by: a.actor, at: vnDay(a.at) };
      const next = { ...data, creators: data.creators.map((c) => (c.id === a.id ? { ...c, rating } : c)) };
      return log(
        next,
        a.id,
        a,
        `Đánh giá: nội dung ${rating.content}/5, đúng hạn ${rating.punctuality}/5, hiệu quả ${rating.results}/5`,
      );
    }
    case "addBooking": {
      const b: Booking = {
        ...a.booking,
        id: nextId("bk", data.bookings),
        status: "proposed",
        createdBy: a.actor,
        approvedBy: null,
        posts: [],
        cancelReason: null,
      };
      return log(
        { ...data, bookings: [b, ...data.bookings] },
        b.creatorId,
        a,
        `Đề xuất booking: ${b.campaign} (${FORMAT_LABEL[b.format]})`,
      );
    }
    case "advanceBooking": {
      const b = data.bookings.find((x) => x.id === a.id)!;
      const to = nextStatus(b)!;
      const approved = b.status === "budget_pending";
      const next = {
        ...data,
        bookings: data.bookings.map((x) =>
          x.id === a.id ? { ...x, status: to, approvedBy: approved ? a.actor : x.approvedBy } : x,
        ),
      };
      const text = approved
        ? `Duyệt ngân sách và chốt booking: ${b.campaign}`
        : `${b.campaign}: chuyển sang bước tiếp theo`;
      return log(next, b.creatorId, a, text);
    }
    case "cancelBooking": {
      const b = data.bookings.find((x) => x.id === a.id)!;
      const next = {
        ...data,
        bookings: data.bookings.map((x) =>
          x.id === a.id ? { ...x, status: "cancelled" as const, cancelReason: a.reason.trim() } : x,
        ),
      };
      return log(next, b.creatorId, a, `Hủy booking ${b.campaign}: ${a.reason.trim()}`);
    }
    case "addPost": {
      const b = data.bookings.find((x) => x.id === a.bookingId)!;
      const next = {
        ...data,
        bookings: data.bookings.map((x) =>
          x.id === a.bookingId ? { ...x, posts: [...x.posts, a.post] } : x,
        ),
      };
      return log(next, b.creatorId, a, `Ghi bài đã đăng: ${b.campaign}`);
    }
    case "sendSample": {
      const b = data.bookings.find((x) => x.id === a.bookingId)!;
      const s: Sample = {
        id: nextId("sm", data.samples),
        creatorId: b.creatorId,
        bookingId: b.id,
        product: a.product.trim(),
        serial: a.serial?.trim() || null,
        sentAt: vnDay(a.at),
        status: "with_creator",
      };
      return log({ ...data, samples: [s, ...data.samples] }, b.creatorId, a, `Gửi hàng mẫu ${s.product}`);
    }
    case "sampleStatus": {
      const s = data.samples.find((x) => x.id === a.id)!;
      const next = {
        ...data,
        samples: data.samples.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)),
      };
      const label = a.status === "returned" ? "Đã thu hồi" : a.status === "gifted" ? "Tặng luôn" : "Đang giữ";
      return log(next, s.creatorId, a, `Hàng mẫu ${s.product}: ${label}`);
    }
    case "setPortal": {
      const prev = data.creators.find((c) => c.id === a.id)?.portal;
      const portal = { token: a.token, since: vnDay(a.at), count: (prev?.count ?? 0) + 1 };
      return log(
        { ...data, creators: data.creators.map((c) => (c.id === a.id ? { ...c, portal } : c)) },
        a.id,
        a,
        prev?.token !== null && prev?.token !== undefined
          ? "Tạo link theo dõi mới, link cũ không mở được nữa"
          : "Tạo link riêng để tự theo dõi đơn, hoa hồng",
      );
    }
    case "revokePortal": {
      const next = {
        ...data,
        creators: data.creators.map((c) =>
          c.id === a.id && c.portal ? { ...c, portal: { ...c.portal, token: null, since: vnDay(a.at) } } : c,
        ),
      };
      return log(next, a.id, a, "Thu hồi link theo dõi");
    }
    case "recordPayout": {
      const p: Payout = {
        ...a.payout,
        id: nextId("po", data.payouts),
        reference: a.payout.reference.trim(),
        paidAt: vnDay(a.at),
        recordedBy: a.actor,
      };
      return log(
        { ...data, payouts: [p, ...data.payouts] },
        p.creatorId,
        a,
        `Ghi đã trả ${p.amount.toLocaleString("vi-VN")}đ (${p.kind === "fee" ? "phí booking" : "hoa hồng"})`,
      );
    }
  }
}
