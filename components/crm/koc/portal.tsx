"use client";

import { BadgeCheck, Hourglass, ShoppingCart, XCircle } from "lucide-react";
import { useState } from "react";

import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { KIND_LABEL } from "@/lib/koc/logic";
import { portalMonths, portalSummary, type PortalOrder, type PortalView } from "@/lib/koc/portal";
import { LEAD_STAGE_LABEL } from "@/lib/leads/labels";

// Trang riêng của KOL, KOC (/k/<mã>): tự xem đơn có mã giới thiệu của mình và hoa hồng theo tháng, như trang đối tác
// của các mạng tiếp thị liên kết. Thiết kế cho điện thoại, không có khung ứng dụng. Chỉ hiện dữ liệu PortalView dựng ở
// server (lib/koc/portal.ts): không có ghi chú nội bộ, số điện thoại, người phụ trách.

const monthText = (ym: string) => `${ym.slice(5, 7)}/${ym.slice(0, 4)}`;
const pct = (n: number) => n.toLocaleString("vi-VN");
const TONE: Record<PortalOrder["stage"], string> = {
  new: "is-n",
  contacted: "is-n",
  quoted: "is-n",
  deposit: "is-warn",
  won: "is-ok",
  lost: "is-err",
};

export function KocPortalPage({
  view,
  showroom,
  updatedAt,
  today,
}: {
  view: PortalView;
  showroom: string;
  /** Thời điểm dựng số liệu (UTC). */
  updatedAt: string;
  /** Hôm nay theo giờ VN (yyyy-mm-dd). */
  today: string;
}) {
  const months = portalMonths(view.orders, today);
  const [month, setMonth] = useState<string | null>(today.slice(0, 7));
  const sum = portalSummary(view.orders, month);
  const orders = view.orders.filter((o) => !month || o.date.startsWith(month));
  const groups: { month: string; orders: PortalOrder[] }[] = [];
  for (const o of orders) {
    const m = o.date.slice(0, 7);
    const last = groups.at(-1);
    if (last?.month === m) last.orders.push(o);
    else groups.push({ month: m, orders: [o] });
  }
  const period = month ? `tháng ${monthText(month)}` : "tất cả các tháng";

  return (
    <main className="flex flex-1 justify-center bg-surface-2 px-3 py-6 sm:px-4 sm:py-10">
      <div className="w-full max-w-2xl space-y-4">
        <header className="px-1">
          <p className="c-lbl m-0">{showroom}</p>
          <h1 className="m-0 mt-1 text-[22px] leading-tight font-extrabold">Xin chào {view.name}</h1>
          <p className="c-lbl m-0 mt-1">
            {KIND_LABEL[view.kind]}, mã giới thiệu <b className="text-text">{view.trackingCode}</b>. Số liệu
            cập nhật lúc {formatDateTime(updatedAt)}.
          </p>
        </header>

        <label className="flex items-center gap-2 px-1 text-sm">
          <span className="c-lbl">Xem theo</span>
          <select
            className="rounded-control border border-line bg-surface px-2 py-1.5 font-semibold"
            value={month ?? "all"}
            onChange={(e) => setMonth(e.target.value === "all" ? null : e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                Tháng {monthText(m)}
                {m === today.slice(0, 7) ? " (tháng này)" : ""}
              </option>
            ))}
            <option value="all">Tất cả các tháng</option>
          </select>
        </label>

        <section className="grid gap-3 sm:grid-cols-2" aria-label={`Hoa hồng ${period}`}>
          <Tile
            icon={<BadgeCheck aria-hidden className="size-7" />}
            color="bg-ok"
            label="Hoa hồng đã duyệt"
            value={formatMoney(sum.approved.commission)}
            sub={`${sum.approved.count} đơn chốt`}
          />
          <Tile
            icon={<Hourglass aria-hidden className="size-7" />}
            color="bg-ai"
            label="Hoa hồng tạm tính"
            value={formatMoney(sum.pending.commission)}
            sub={`${sum.pending.count} đơn đã cọc, duyệt khi chốt`}
          />
          <Tile
            icon={<XCircle aria-hidden className="size-7" />}
            color="bg-err"
            label="Hoa hồng đã hủy"
            value={formatMoney(sum.cancelled.commission)}
            sub={`${sum.cancelled.count} đơn hủy`}
          />
          <Tile
            icon={<ShoppingCart aria-hidden className="size-7" />}
            color="bg-brand"
            label="Doanh số đơn chốt"
            value={formatMoney(sum.revenue)}
            sub={`Trước VAT ${formatMoney(sum.net)}`}
          />
        </section>

        <section className="c-card" aria-label="Thanh toán">
          <div className="c-ch">
            <h2>Thanh toán</h2>
          </div>
          <dl className="c-cb m-0 grid grid-cols-2 gap-x-3 gap-y-1">
            <dt className="c-lbl">Đã nhận</dt>
            <dd className="m-0 text-right tabular">{formatMoney(view.paid)}</dd>
            <dt className="font-semibold">Còn chờ thanh toán</dt>
            <dd className="m-0 text-right font-semibold tabular">{formatMoney(view.owed)}</dd>
          </dl>
          {view.payouts.length ? (
            <ul className="m-0 list-none px-4 pb-3">
              {view.payouts.map((p) => (
                <li key={p.id} className="flex gap-2 border-t border-line-2 py-1.5">
                  <span className="min-w-0 flex-1">
                    {p.kind === "fee" ? "Phí booking" : "Hoa hồng"}
                    {p.reference ? <span className="c-lbl block truncate">{p.reference}</span> : null}
                  </span>
                  <span className="text-right tabular">
                    {formatMoney(p.amount)}
                    <span className="c-lbl block">{formatDate(p.date)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="c-lbl mx-4 mt-0 mb-3">Chưa có lần thanh toán nào.</p>
          )}
        </section>

        <section className="c-card" aria-label="Đơn có mã giới thiệu">
          <div className="c-ch flex-wrap">
            <h2>{month ? `Đơn tháng ${monthText(month)}` : "Tất cả đơn"}</h2>
            <span className="c-lbl ml-auto">
              {orders.length} đơn{sum.open ? `, ${sum.open} khách đang tư vấn` : ""}
            </span>
          </div>
          {groups.length ? (
            groups.map((g) => (
              <div key={g.month} role="group" aria-label={`Tháng ${monthText(g.month)}`}>
                {month ? null : (
                  <p className="m-0 flex flex-wrap gap-x-3 border-t border-line-2 bg-surface-2 px-4 py-1.5 text-sm">
                    <b>Tháng {monthText(g.month)}</b>
                    <span className="c-lbl ml-auto">
                      Hoa hồng đã duyệt{" "}
                      <b className="text-text tabular">
                        {formatMoney(portalSummary(g.orders, g.month).approved.commission)}
                      </b>
                    </span>
                  </p>
                )}
                <ul className="m-0 list-none p-0">
                  {g.orders.map((o) => (
                    <OrderRow key={o.id} o={o} />
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="c-lbl mx-4 mt-0 mb-3">
              Chưa có đơn nào có mã {view.trackingCode} trong {period}.
            </p>
          )}
        </section>

        <footer className="c-lbl space-y-1 px-1 pb-4 text-sm">
          <p className="m-0">
            Hoa hồng = % hoa hồng × giá trước VAT (giá bán chia 1 + VAT). Hoa hồng được duyệt khi đơn ở Chốt
            đơn; đơn đã cọc là số tạm tính.
          </p>
          <p className="m-0">
            Thắc mắc về số liệu, anh chị nhắn người phụ trách ở showroom. Link này dành riêng cho anh chị, vui
            lòng không chia sẻ cho người khác.
          </p>
        </footer>
      </div>
    </main>
  );
}

function Tile({
  icon,
  color,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  color: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="flex overflow-hidden rounded-card border border-line bg-surface">
      <div className={`flex w-16 shrink-0 items-center justify-center text-white ${color}`}>{icon}</div>
      <div className="min-w-0 flex-1 px-3 py-2.5">
        <p className="c-lbl m-0 text-xs font-bold tracking-wide uppercase">{label}</p>
        <p className="m-0 text-[22px] leading-tight font-extrabold tabular">{value}</p>
        <p className="c-lbl m-0 text-sm">{sub}</p>
      </div>
    </div>
  );
}

function OrderRow({ o }: { o: PortalOrder }) {
  const meta = [formatDate(o.date).slice(0, 5), o.orderCode ? `Đơn ${o.orderCode}` : "", o.source]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="border-t border-line-2 px-4 py-2.5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="m-0 font-semibold [overflow-wrap:anywhere]">{o.customer}</p>
          <p className="c-lbl m-0 text-sm">{meta}</p>
        </div>
        <div className="shrink-0 text-right">
          <span className={`c-pill ${TONE[o.stage]}`}>{LEAD_STAGE_LABEL[o.stage] ?? o.stage}</span>
          {o.orderValue ? <p className="m-0 mt-0.5 tabular">{formatMoney(o.orderValue)}</p> : null}
        </div>
      </div>
      {o.orderValue && o.stage !== "new" && o.stage !== "contacted" && o.stage !== "quoted" ? (
        <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="c-lbl">
            {pct(o.rate)}% × {formatMoney(o.net)}
            {o.vatRate ? ` (trước VAT ${pct(o.vatRate)}%)` : ""}
          </span>
          <span
            className={`ml-auto tabular ${o.stage === "lost" ? "text-text-weak line-through" : "font-semibold"}`}
          >
            {o.stage === "won" ? "Hoa hồng " : o.stage === "deposit" ? "Tạm tính " : "Đã hủy "}
            {formatMoney(o.commission)}
          </span>
        </p>
      ) : null}
    </li>
  );
}
