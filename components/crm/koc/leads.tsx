"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { formatDate, formatMoney, formatMoneyShort } from "@/lib/format";
import { LEAD_STAGE_LABEL } from "@/lib/leads/labels";
import {
  KOC_MANAGE,
  MANUAL_STAGES,
  MAX_RATE,
  MAX_VAT,
  newLeadId,
  type ManualLeadTerms,
} from "@/lib/koc/actions";
import {
  commissionByMonth,
  creatorStats,
  defaultRate,
  leadCommission,
  leadNet,
  leadRate,
} from "@/lib/koc/logic";
import type { AttributedLead, AudienceMarket, Creator } from "@/lib/koc/types";

import { Field } from "./list";
import { LinkText } from "./link-text";
import { useKoc } from "./provider";

// Lead và đơn quy về một KOL, KOC. Lead, đơn của CRM chưa tự quy về mã giới thiệu (docs/open-questions.md #55), nên
// nhân viên ghi tay đơn khách nhắc mã hoặc đến từ bài của người này. Tiền KOL nhận = hoa hồng (%) × giá trước VAT
// (giá bán chia 1 + VAT), hai % nhập tay trên từng đơn; tổng theo tháng ghi nhận đơn.

const input = "rounded-control border border-line bg-surface px-2 py-1";
const MARKET_LABEL: Record<AudienceMarket, string> = { VN: "Việt Nam", KR: "Hàn Quốc" };
/** VAT mặc định của đơn ghi tay (đang áp 8%); người ghi sửa được từng đơn. */
const DEFAULT_VAT = 8;

/** "35.590.000" thành 35590000; giữ chữ số. */
const money = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const moneyText = (v: string) => (v.replace(/\D/g, "") ? money(v).toLocaleString("vi-VN") : "");
/** "8", "2,5" thành số; trống là NaN để báo lỗi. */
const percent = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : NaN);
const pctText = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const monthText = (ym: string) => `${ym.slice(5, 7)}/${ym.slice(0, 4)}`;

/** Ô nhập giai đoạn, giá trị, VAT, hoa hồng dùng chung cho form ghi đơn và sửa đơn. */
interface TermsText {
  stage: AttributedLead["stage"];
  value: string;
  vat: string;
  rate: string;
}
const toTerms = (t: TermsText): ManualLeadTerms => ({
  stage: t.stage,
  orderValue: money(t.value),
  vatRate: percent(t.vat),
  commissionRate: percent(t.rate),
});

export function LeadsSection({ c }: { c: Creator }) {
  const { data, who } = useKoc();
  const [adding, setAdding] = useState(false);
  // Tháng mới nhất mở sẵn, tháng cũ gập lại; bấm tiêu đề tháng để đảo.
  const [toggled, setToggled] = useState<Set<string>>(() => new Set());
  const manage = !who.readOnly && who.perms.has(KOC_MANAGE);
  const s = creatorStats(data, c.id);
  // Mới nhất lên trên; cùng ngày thì đơn ghi sau lên trước.
  const leads = data.leads
    .filter((l) => l.creatorId === c.id)
    .reverse()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const won = new Map(commissionByMonth(data, c.id).map((m) => [m.month, m]));
  const groups: { month: string; leads: AttributedLead[] }[] = [];
  for (const l of leads) {
    const month = l.createdAt.slice(0, 7);
    const last = groups.at(-1);
    if (last?.month === month) last.leads.push(l);
    else groups.push({ month, leads: [l] });
  }
  const isOpen = (m: string) => (m === groups[0]?.month) !== toggled.has(m);
  const toggle = (m: string) =>
    setToggled((prev) => {
      const next = new Set(prev);
      if (!next.delete(m)) next.add(m);
      return next;
    });

  return (
    <section className="c-card" aria-label="Lead và đơn có mã giới thiệu">
      <div className="c-ch flex-wrap">
        <h2>Lead và đơn có mã {c.trackingCode}</h2>
        <span className="c-lbl ml-auto">
          {s.leads} lead, {s.deposits} đã cọc trở lên, chi phí mỗi lead{" "}
          {s.cpl ? formatMoneyShort(s.cpl) : "chưa có"}
        </span>
        {manage && !adding ? (
          <button type="button" className="c-btn is-blue" onClick={() => setAdding(true)}>
            Ghi đơn nhập tay
          </button>
        ) : null}
      </div>
      {adding ? <LeadForm c={c} onDone={() => setAdding(false)} /> : null}
      {groups.length ? (
        <div className="c-tw">
          <table className="c-table">
            <thead>
              <tr>
                <th className="max-sm:hidden">Ngày</th>
                <th>Khách</th>
                <th className="max-sm:hidden">Giai đoạn</th>
                <th className="text-right">Giá bán</th>
                <th className="text-right">KOL nhận</th>
              </tr>
            </thead>
            {groups.map((g) => {
              const w = won.get(g.month);
              const on = isOpen(g.month);
              return (
                <tbody key={g.month} aria-label={`Tháng ${monthText(g.month)}`}>
                  <tr>
                    <td colSpan={COLS} className="bg-surface-2 whitespace-normal!">
                      <button
                        type="button"
                        aria-expanded={on}
                        onClick={() => toggle(g.month)}
                        className="flex w-full flex-wrap items-center gap-x-4 gap-y-0.5 text-left"
                      >
                        <span className="flex items-center gap-1.5">
                          <ChevronRight
                            aria-hidden
                            className={`size-4 shrink-0 transition-transform ${on ? "rotate-90" : ""}`}
                          />
                          <b>Tháng {monthText(g.month)}</b>
                          <span className="c-lbl">
                            {g.leads.length} đơn, {w?.orders ?? 0} đã chốt
                          </span>
                        </span>
                        <span className="tabular ml-auto flex flex-wrap gap-x-4 gap-y-0.5 text-sm">
                          <span>
                            <span className="c-lbl">Giá bán </span>
                            {formatMoney(w?.revenue ?? 0)}
                          </span>
                          <span>
                            <span className="c-lbl">Trước VAT </span>
                            {formatMoney(w?.net ?? 0)}
                          </span>
                          <span>
                            <span className="c-lbl">KOL nhận </span>
                            <b>{formatMoney(w?.commission ?? 0)}</b>
                          </span>
                        </span>
                      </button>
                    </td>
                  </tr>
                  {on ? g.leads.map((l) => <LeadRow key={l.id} l={l} manage={manage} />) : null}
                </tbody>
              );
            })}
          </table>
        </div>
      ) : adding ? null : (
        <p className="c-empty">
          Chưa có lead, đơn nào có mã {c.trackingCode}. Nhắc người này ghim mã hoặc link Zalo OA trong bài;
          khách nhắc mã khi mua thì bấm Ghi đơn nhập tay.
        </p>
      )}
      {groups.length ? (
        <p className="c-lbl mx-4 mb-3 mt-2">
          Tổng mỗi tháng tính đơn ở Chốt đơn theo ngày ghi nhận. Bấm tên khách để xem ghi chú, sửa hoặc xóa
          đơn.
        </p>
      ) : null}
    </section>
  );
}

/** Số cột của bảng đơn: Ngày, Khách, Giai đoạn, Giá bán, KOL nhận. */
const COLS = 5;

function LeadRow({ l, manage }: { l: AttributedLead; manage: boolean }) {
  const { data, act, staffName } = useKoc();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const booking = l.bookingId ? data.bookings.find((b) => b.id === l.bookingId) : null;
  const tone = l.stage === "won" ? "is-ok" : l.stage === "lost" ? "is-err" : "is-n";
  const rate = leadRate(data, l);
  const [t, setT] = useState<TermsText>(() => termsOf(l, rate));
  const sub = [l.orderCode ? `Đơn ${l.orderCode}` : "", l.note].filter(Boolean).join(", ");
  const pay = l.stage === "won" && l.orderValue ? leadCommission(data, l) : null;
  const day = formatDate(l.createdAt).slice(0, 5);
  const pill = <span className={`c-pill ${tone}`}>{LEAD_STAGE_LABEL[l.stage] ?? l.stage}</span>;

  return (
    <>
      <tr>
        <td className="tabular max-sm:hidden">{day}</td>
        <td className="w-full min-w-32 max-w-0 sm:min-w-44">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => {
              setOpen((v) => !v);
              setMode("view");
            }}
            className="c-link flex max-w-full items-center gap-1 text-left font-semibold"
          >
            <span className="truncate">{l.name}</span>
            <ChevronRight
              aria-hidden
              className={`size-3.5 shrink-0 transition-transform ${open ? "rotate-90" : ""}`}
            />
          </button>
          {/* Màn hẹp: ngày và giai đoạn nằm dưới tên để cột tiền không bị đẩy ra ngoài. */}
          <span className="mt-0.5 flex items-center gap-1.5 sm:hidden">
            <span className="c-lbl tabular">{day}</span>
            {pill}
          </span>
          {sub ? <span className="c-lbl block truncate">{sub}</span> : null}
        </td>
        <td className="max-sm:hidden">{pill}</td>
        <td className="text-right tabular">{l.orderValue ? formatMoney(l.orderValue) : ""}</td>
        <td className="text-right tabular">
          {pay !== null ? (
            formatMoney(pay)
          ) : l.stage === "deposit" && l.orderValue ? (
            <span className="c-lbl">Khi chốt</span>
          ) : null}
        </td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={COLS} className="whitespace-normal!">
            {mode === "edit" ? (
              <form
                className="flex flex-wrap items-end gap-2"
                aria-label={`Sửa đơn ${l.name}`}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (act({ type: "updateLead", id: l.id, ...toTerms(t) }, "Đã sửa đơn nhập tay"))
                    setMode("view");
                }}
              >
                <TermsFields t={t} onChange={setT} />
                <div className="flex gap-1.5">
                  <button type="submit" className="c-btn is-go">
                    Lưu
                  </button>
                  <button type="button" className="c-btn" onClick={() => setMode("view")}>
                    Hủy
                  </button>
                </div>
                <Payout t={t} />
              </form>
            ) : (
              <div
                className="flex flex-wrap items-start gap-x-6 gap-y-2"
                role="group"
                aria-label={`Chi tiết đơn ${l.name}`}
              >
                <dl className="m-0 grid min-w-0 flex-1 basis-72 grid-cols-[max-content_1fr] gap-x-3 gap-y-1">
                  <dt className="c-lbl">Nguồn</dt>
                  <dd className="m-0">
                    {booking ? `Booking ${booking.campaign}` : "Mã giới thiệu"}
                    {l.manual ? ", nhập tay" : ""}
                  </dd>
                  {l.orderCode ? (
                    <>
                      <dt className="c-lbl">Mã đơn</dt>
                      <dd className="m-0">{l.orderCode}</dd>
                    </>
                  ) : null}
                  <dt className="c-lbl">Ngày ghi nhận</dt>
                  <dd className="m-0 tabular">{formatDate(l.createdAt)}</dd>
                  {l.orderValue ? (
                    <>
                      <dt className="c-lbl">Tiền KOL nhận</dt>
                      <dd className="m-0 tabular">
                        {pctText(rate)}% × {formatMoney(leadNet(l))}{" "}
                        {l.vatRate ? `(giá trước VAT ${pctText(l.vatRate)}%)` : "(giá bán)"} ={" "}
                        {pay !== null ? <b>{formatMoney(pay)}</b> : "tính khi Chốt đơn"}
                      </dd>
                    </>
                  ) : null}
                  {l.note ? (
                    <>
                      <dt className="c-lbl">Ghi chú</dt>
                      <dd className="m-0 min-w-0 whitespace-pre-line [overflow-wrap:anywhere]">
                        <LinkText text={l.note} />
                      </dd>
                    </>
                  ) : null}
                  {l.recordedBy ? (
                    <>
                      <dt className="c-lbl">Ghi bởi</dt>
                      <dd className="m-0">{staffName(l.recordedBy)}</dd>
                    </>
                  ) : null}
                </dl>
                {manage && l.manual ? (
                  <div className="flex gap-1.5">
                    {mode === "remove" ? (
                      <>
                        <button
                          type="button"
                          className="c-btn text-err"
                          onClick={() => act({ type: "removeLead", id: l.id }, "Đã xóa đơn nhập tay")}
                        >
                          Xóa đơn
                        </button>
                        <button type="button" className="c-btn" onClick={() => setMode("view")}>
                          Giữ lại
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="c-btn"
                          onClick={() => {
                            setT(termsOf(l, rate));
                            setMode("edit");
                          }}
                          aria-label={`Sửa đơn ${l.name}`}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="c-btn"
                          onClick={() => setMode("remove")}
                          aria-label={`Xóa đơn ${l.name}`}
                        >
                          Xóa
                        </button>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </td>
        </tr>
      ) : null}
    </>
  );
}

function termsOf(l: AttributedLead, rate: number): TermsText {
  return {
    stage: l.stage,
    value: moneyText(String(l.orderValue || "")),
    vat: pctText(l.vatRate ?? 0),
    rate: pctText(rate),
  };
}

function TermsFields({ t, onChange }: { t: TermsText; onChange: (t: TermsText) => void }) {
  return (
    <>
      <Field label="Giai đoạn">
        <select
          className={input}
          value={t.stage}
          onChange={(e) => onChange({ ...t, stage: e.target.value as AttributedLead["stage"] })}
        >
          {MANUAL_STAGES.map((k) => (
            <option key={k} value={k}>
              {LEAD_STAGE_LABEL[k]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Giá bán (đồng, đã gồm VAT)">
        <input
          className={`${input} tabular`}
          inputMode="numeric"
          value={t.value}
          onChange={(e) => onChange({ ...t, value: moneyText(e.target.value) })}
          required={t.stage === "deposit" || t.stage === "won"}
          placeholder="35.590.000"
        />
      </Field>
      <Field label="VAT (%)">
        <input
          className={`${input} w-20 tabular`}
          inputMode="decimal"
          value={t.vat}
          onChange={(e) => onChange({ ...t, vat: e.target.value })}
          required
        />
      </Field>
      <Field label="Hoa hồng (%)">
        <input
          className={`${input} w-20 tabular`}
          inputMode="decimal"
          value={t.rate}
          onChange={(e) => onChange({ ...t, rate: e.target.value })}
          required
        />
      </Field>
    </>
  );
}

/** Phép tính tiền KOL nhận ngay khi gõ, để người ghi đối chiếu trước khi lưu. */
function Payout({ t }: { t: TermsText }) {
  const value = money(t.value);
  const vat = percent(t.vat);
  const rate = percent(t.rate);
  if (!value || !(vat >= 0 && vat <= MAX_VAT) || !(rate >= 0 && rate <= MAX_RATE)) return null;
  const net = leadNet({ orderValue: value, vatRate: vat });
  const pay = Math.round((net * rate) / 100);
  return (
    <p className="c-lbl m-0 basis-full" aria-live="polite">
      Giá trước VAT = {formatMoney(value)} ÷ {pctText(1 + vat / 100)} = {formatMoney(net)}. Tiền KOL nhận ={" "}
      {pctText(rate)}% × {formatMoney(net)} = <b className="text-text">{formatMoney(pay)}</b>
      {t.stage === "won" ? "." : " (tính khi đơn ở Chốt đơn)."}
    </p>
  );
}

function LeadForm({ c, onDone }: { c: Creator; onDone: () => void }) {
  const { data, act, today } = useKoc();
  const bookings = data.bookings.filter((b) => b.creatorId === c.id && b.status !== "cancelled");
  const [f, setF] = useState({
    name: "",
    orderCode: "",
    createdAt: today,
    bookingId: "",
    market: c.audience,
    note: "",
  });
  const contractRate = defaultRate(data, c.id, null);
  const [t, setT] = useState<TermsText>({
    stage: "won",
    value: "",
    vat: String(DEFAULT_VAT),
    rate: contractRate ? pctText(contractRate) : "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = act(
      {
        type: "addLead",
        id: newLeadId(data),
        lead: {
          creatorId: c.id,
          bookingId: f.bookingId || null,
          name: f.name.trim(),
          orderCode: f.orderCode.trim().toUpperCase(),
          market: f.market,
          createdAt: f.createdAt,
          note: f.note.trim(),
          ...toTerms(t),
        },
      },
      "Đã ghi đơn",
    );
    if (ok) onDone();
  }

  return (
    <form className="c-cb border-b border-line-2" aria-label="Ghi đơn nhập tay" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Khách (tên gọi, không ghi số)">
          <input
            className={input}
            value={f.name}
            onChange={set("name")}
            required
            maxLength={80}
            placeholder="Chị Lan, Quận 7"
          />
        </Field>
        <Field label="Mã đơn (nếu có)">
          <input
            className={input}
            value={f.orderCode}
            onChange={set("orderCode")}
            maxLength={40}
            placeholder="Q4-2612-0001"
          />
        </Field>
        <Field label="Ngày ghi nhận">
          <input
            className={input}
            type="date"
            value={f.createdAt}
            max={today}
            onChange={set("createdAt")}
            required
          />
        </Field>
        <Field label="Khách ở">
          <select
            className={input}
            value={f.market}
            onChange={(e) => setF({ ...f, market: e.target.value as AudienceMarket })}
          >
            {Object.entries(MARKET_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Từ booking">
          <select
            className={input}
            value={f.bookingId}
            onChange={(e) => {
              const id = e.target.value;
              setF({ ...f, bookingId: id });
              // Hoa hồng gợi ý theo booking (hoặc hợp đồng); người ghi vẫn sửa tay được.
              const r = defaultRate(data, c.id, id || null);
              setT({ ...t, rate: r ? pctText(r) : t.rate });
            }}
          >
            <option value="">Mã giới thiệu, không qua booking</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.campaign}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ghi chú" wide>
          <input className={input} value={f.note} onChange={set("note")} maxLength={300} />
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <TermsFields t={t} onChange={setT} />
        <Payout t={t} />
      </div>
      <p className="c-lbl mb-0 mt-2">
        Tiền KOL nhận = hoa hồng × giá trước VAT, tính trên đơn ở Chốt đơn, cộng theo tháng ghi nhận. Đã đặt
        cọc tính vào số đã cọc trở lên; cọc rồi chốt thì bấm Sửa ở dòng đơn.
      </p>
      <div className="mt-3 flex gap-1.5">
        <button type="submit" className="c-btn is-go">
          Lưu đơn
        </button>
        <button type="button" className="c-btn" onClick={onDone}>
          Hủy
        </button>
      </div>
    </form>
  );
}
