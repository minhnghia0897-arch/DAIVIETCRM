"use client";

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
  const manage = !who.readOnly && who.perms.has(KOC_MANAGE);
  const s = creatorStats(data, c.id);
  const leads = data.leads
    .filter((l) => l.creatorId === c.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const months = commissionByMonth(data, c.id);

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
      {leads.length ? (
        <div className="c-tw">
          <table className="c-table">
            <thead>
              <tr>
                <th>Khách</th>
                <th>Ngày</th>
                <th>Giai đoạn</th>
                <th className="text-right">Giá trị đơn</th>
                {manage ? <th aria-label="Thao tác" /> : null}
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <LeadRow key={l.id} l={l} manage={manage} />
              ))}
            </tbody>
          </table>
        </div>
      ) : adding ? null : (
        <p className="c-empty">
          Chưa có lead, đơn nào có mã {c.trackingCode}. Nhắc người này ghim mã hoặc link Zalo OA trong bài;
          khách nhắc mã khi mua thì bấm Ghi đơn nhập tay.
        </p>
      )}
      {months.length ? (
        <div
          className="c-tw border-t border-line-2"
          role="group"
          aria-label="Tiền KOL nhận theo tháng ghi nhận"
        >
          <table className="c-table">
            <thead>
              <tr>
                <th>Tháng ghi nhận</th>
                <th className="text-right">Đơn chốt</th>
                <th className="text-right">Giá bán</th>
                <th className="text-right">Giá trước VAT</th>
                <th className="text-right">Tiền KOL nhận</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.month}>
                  <td className="tabular">{monthText(m.month)}</td>
                  <td className="text-right tabular">{m.orders}</td>
                  <td className="text-right tabular">{formatMoney(m.revenue)}</td>
                  <td className="text-right tabular">{formatMoney(m.net)}</td>
                  <td className="text-right font-semibold tabular">{formatMoney(m.commission)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

function LeadRow({ l, manage }: { l: AttributedLead; manage: boolean }) {
  const { data, act, staffName } = useKoc();
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const booking = l.bookingId ? data.bookings.find((b) => b.id === l.bookingId) : null;
  const tone = l.stage === "won" ? "is-ok" : l.stage === "lost" ? "is-err" : "is-n";
  const rate = leadRate(data, l);
  const [t, setT] = useState<TermsText>(() => termsOf(l, rate));

  const cols = manage ? 5 : 4;

  return (
    <>
      <tr>
        <td>
          {l.name}
          {l.manual ? <span className="c-pill is-n ml-1">Nhập tay</span> : null}
          {l.orderCode ? <span className="c-lbl block">Đơn {l.orderCode}</span> : null}
          <span className="c-lbl block">{booking ? `Từ booking ${booking.campaign}` : "Mã giới thiệu"}</span>
          {l.note ? (
            <span className="c-lbl block">
              <LinkText text={l.note} />
            </span>
          ) : null}
          {l.manual && l.recordedBy ? (
            <span className="c-lbl block">Ghi bởi {staffName(l.recordedBy)}</span>
          ) : null}
        </td>
        <td className="tabular">{formatDate(l.createdAt)}</td>
        <td>
          <span className={`c-pill ${tone}`}>{LEAD_STAGE_LABEL[l.stage] ?? l.stage}</span>
        </td>
        <td className="text-right tabular">
          {l.orderValue ? formatMoney(l.orderValue) : ""}
          {l.orderValue && l.vatRate ? (
            <span className="c-lbl block">
              Trước VAT {pctText(l.vatRate)}%: {formatMoney(leadNet(l))}
            </span>
          ) : null}
          {l.orderValue && (l.stage === "won" || l.stage === "deposit") ? (
            <span className="c-lbl block">
              {l.stage === "won"
                ? `KOL nhận ${pctText(rate)}%: ${formatMoney(leadCommission(data, l))}`
                : `KOL nhận ${pctText(rate)}% khi chốt`}
            </span>
          ) : null}
        </td>
        {manage ? (
          <td>
            <div className="flex flex-col items-end gap-1">
              {!l.manual || mode === "edit" ? null : mode === "remove" ? (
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
          </td>
        ) : null}
      </tr>
      {mode === "edit" ? (
        <tr>
          <td colSpan={cols}>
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
