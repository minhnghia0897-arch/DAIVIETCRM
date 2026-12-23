import { creatorStats, leadCommission, leadNet, leadRate } from "./logic";
import type { AttributedLead, CreatorKind, KocData, Payout } from "./types";

// Link riêng cho từng KOL, KOC tự xem đơn có mã của mình và hoa hồng (23/12/2026), như trang đối tác của các mạng
// tiếp thị liên kết. Mở không cần đăng nhập bằng mã khó đoán trong link (/k/<mã>), dùng tới khi người quản lý thu hồi
// hoặc tạo link mới. Trang chỉ nhận PortalView dựng ở server: tên khách như nhân viên đã ghi, mã đơn, giai đoạn, tiền;
// không có ghi chú nội bộ, số điện thoại, người phụ trách hay chi phí của showroom.

/** Mã trong link: 43 ký tự base64url (32 byte ngẫu nhiên). */
export const PORTAL_TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** Mã ngẫu nhiên, dùng được cả ở trình duyệt và server (Web Crypto). */
export function newPortalToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Bản demo tĩnh không có server: mã cố định theo người và lần tạo để dựng sẵn trang (app/k/[token]/page.demo.tsx). */
export function demoPortalToken(creatorId: string, count: number): string {
  return `demo-${creatorId}-${count}`.slice(0, 43).padEnd(43, "0");
}

/** Số lần tạo link mà bản demo dựng sẵn trang cho mỗi người. */
export const DEMO_PORTAL_VERSIONS = 5;

export interface PortalOrder {
  id: string;
  /** Ngày ghi nhận, yyyy-mm-dd. */
  date: string;
  customer: string;
  orderCode: string;
  /** Booking nào đưa khách tới, hoặc khách nhắc mã giới thiệu. */
  source: string;
  stage: AttributedLead["stage"];
  orderValue: number;
  vatRate: number;
  /** Hoa hồng (%) áp cho đơn này. */
  rate: number;
  /** Giá trước VAT. */
  net: number;
  /** Tiền KOL nhận theo công thức (đã duyệt khi Chốt đơn, tạm tính khi Đã đặt cọc). */
  commission: number;
}

export interface PortalPayout {
  id: string;
  date: string;
  kind: Payout["kind"];
  amount: number;
  reference: string;
}

export interface PortalView {
  name: string;
  kind: CreatorKind;
  trackingCode: string;
  /** Mới nhất lên trên. */
  orders: PortalOrder[];
  payouts: PortalPayout[];
  /** Tổng đã nhận (mọi lần trả). */
  paid: number;
  /** Còn chờ thanh toán: hoa hồng đơn Chốt đơn và phí booking đã nghiệm thu, trừ phần đã trả. */
  owed: number;
}

/** Dữ liệu an toàn để gửi xuống trang của KOL, KOC: chỉ phần của đúng người này. */
export function portalView(data: KocData, creatorId: string): PortalView | null {
  const c = data.creators.find((x) => x.id === creatorId);
  if (!c) return null;
  const s = creatorStats(data, creatorId);
  const orders = data.leads
    .filter((l) => l.creatorId === creatorId)
    .map((l, i) => ({ l, i }))
    // Cùng ngày thì đơn ghi sau lên trước (đơn mới nằm đầu mảng leads).
    .sort((a, b) => b.l.createdAt.localeCompare(a.l.createdAt) || a.i - b.i)
    .map(({ l }): PortalOrder => {
      const b = l.bookingId ? data.bookings.find((x) => x.id === l.bookingId) : null;
      return {
        id: l.id,
        date: l.createdAt,
        customer: l.name,
        orderCode: l.orderCode ?? "",
        source: b ? `Booking ${b.campaign}` : "Mã giới thiệu",
        stage: l.stage,
        orderValue: l.orderValue,
        vatRate: l.vatRate ?? 0,
        rate: leadRate(data, l),
        net: leadNet(l),
        commission: l.orderValue ? leadCommission(data, l) : 0,
      };
    });
  const payouts = data.payouts
    .filter((p) => p.creatorId === creatorId)
    .map((p) => ({ id: p.id, date: p.paidAt, kind: p.kind, amount: p.amount, reference: p.reference }))
    .sort((a, b) => b.date.localeCompare(a.date));
  return {
    name: c.name,
    kind: c.kind,
    trackingCode: c.trackingCode,
    orders,
    payouts,
    paid: s.paid,
    owed: s.owed,
  };
}

export interface PortalTally {
  count: number;
  commission: number;
}

export interface PortalSummary {
  /** Đơn Chốt đơn: hoa hồng đã duyệt. */
  approved: PortalTally;
  /** Đơn Đã đặt cọc: hoa hồng tạm tính, duyệt khi chốt. */
  pending: PortalTally;
  /** Đơn có giá trị nhưng Thất bại: hoa hồng không được tính. */
  cancelled: PortalTally;
  /** Doanh số và giá trước VAT của đơn Chốt đơn. */
  revenue: number;
  net: number;
  /** Khách đang tư vấn (chưa cọc, chưa có giá trị đơn). */
  open: number;
}

/** Cộng số theo tháng (yyyy-mm) hoặc mọi lúc (null). */
export function portalSummary(orders: readonly PortalOrder[], month: string | null): PortalSummary {
  const out: PortalSummary = {
    approved: { count: 0, commission: 0 },
    pending: { count: 0, commission: 0 },
    cancelled: { count: 0, commission: 0 },
    revenue: 0,
    net: 0,
    open: 0,
  };
  for (const o of orders) {
    if (month && !o.date.startsWith(month)) continue;
    if (o.stage === "won") {
      out.approved.count += 1;
      out.approved.commission += o.commission;
      out.revenue += o.orderValue;
      out.net += o.net;
    } else if (o.stage === "deposit" && o.orderValue) {
      out.pending.count += 1;
      out.pending.commission += o.commission;
    } else if (o.stage === "lost") {
      if (o.orderValue) {
        out.cancelled.count += 1;
        out.cancelled.commission += o.commission;
      }
    } else out.open += 1;
  }
  return out;
}

/** Các tháng có đơn, cộng tháng hiện tại, mới nhất trước. */
export function portalMonths(orders: readonly PortalOrder[], today: string): string[] {
  return [...new Set([today.slice(0, 7), ...orders.map((o) => o.date.slice(0, 7))])].sort((a, b) =>
    b.localeCompare(a),
  );
}
