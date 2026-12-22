"use client";

import { useState } from "react";

import { formatDate, formatMoney, formatMoneyShort } from "@/lib/format";
import { LEAD_STAGE_LABEL } from "@/lib/leads/labels";
import { KOC_MANAGE, MANUAL_STAGES, newLeadId } from "@/lib/koc/actions";
import { creatorStats } from "@/lib/koc/logic";
import type { AttributedLead, AudienceMarket, Creator } from "@/lib/koc/types";

import { Field } from "./list";
import { LinkText } from "./link-text";
import { useKoc } from "./provider";

// Lead và đơn quy về một KOL, KOC. Lead, đơn của CRM chưa tự quy về mã giới thiệu (docs/open-questions.md #55), nên
// nhân viên ghi tay đơn khách nhắc mã hoặc đến từ bài của người này; doanh thu, hoa hồng, hiệu quả tính từ các dòng này.

const input = "rounded-control border border-line bg-surface px-2 py-1";
const MARKET_LABEL: Record<AudienceMarket, string> = { VN: "Việt Nam", KR: "Hàn Quốc" };

/** "35.590.000" thành 35590000; giữ chữ số. */
const money = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const moneyText = (v: string) => (v.replace(/\D/g, "") ? money(v).toLocaleString("vi-VN") : "");

export function LeadsSection({ c }: { c: Creator }) {
  const { data, who } = useKoc();
  const [adding, setAdding] = useState(false);
  const manage = !who.readOnly && who.perms.has(KOC_MANAGE);
  const s = creatorStats(data, c.id);
  const leads = data.leads
    .filter((l) => l.creatorId === c.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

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
                <th>Từ booking</th>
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
    </section>
  );
}

function LeadRow({ l, manage }: { l: AttributedLead; manage: boolean }) {
  const { data, act, staffName } = useKoc();
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const [stage, setStage] = useState(l.stage);
  const [value, setValue] = useState(moneyText(String(l.orderValue || "")));
  const booking = l.bookingId ? data.bookings.find((b) => b.id === l.bookingId) : null;
  const tone = l.stage === "won" ? "is-ok" : l.stage === "lost" ? "is-err" : "is-n";

  return (
    <tr>
      <td>
        {l.name}
        {l.manual ? <span className="c-pill is-n ml-1">Nhập tay</span> : null}
        {l.orderCode ? <span className="c-lbl block">Đơn {l.orderCode}</span> : null}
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
      <td>{booking ? booking.campaign : "Mã giới thiệu"}</td>
      {mode === "edit" ? (
        <>
          <td>
            <select
              aria-label="Giai đoạn"
              className={input}
              value={stage}
              onChange={(e) => setStage(e.target.value as AttributedLead["stage"])}
            >
              {MANUAL_STAGES.map((k) => (
                <option key={k} value={k}>
                  {LEAD_STAGE_LABEL[k]}
                </option>
              ))}
            </select>
          </td>
          <td className="text-right">
            <input
              aria-label="Giá trị đơn (đồng)"
              className={`${input} w-32 text-right tabular`}
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(moneyText(e.target.value))}
            />
          </td>
          <td>
            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                className="c-btn is-go"
                onClick={() => {
                  if (
                    act(
                      { type: "updateLead", id: l.id, stage, orderValue: money(value) },
                      "Đã sửa đơn nhập tay",
                    )
                  )
                    setMode("view");
                }}
              >
                Lưu
              </button>
              <button type="button" className="c-btn" onClick={() => setMode("view")}>
                Hủy
              </button>
            </div>
          </td>
        </>
      ) : (
        <>
          <td>
            <span className={`c-pill ${tone}`}>{LEAD_STAGE_LABEL[l.stage] ?? l.stage}</span>
          </td>
          <td className="text-right tabular">{l.orderValue ? formatMoney(l.orderValue) : ""}</td>
          {manage ? (
            <td>
              <div className="flex flex-col items-end gap-1">
                {!l.manual ? null : mode === "remove" ? (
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
                        setStage(l.stage);
                        setValue(moneyText(String(l.orderValue || "")));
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
        </>
      )}
    </tr>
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
    stage: "won" as AttributedLead["stage"],
    value: "",
    note: "",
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
          stage: f.stage,
          orderValue: money(f.value),
          note: f.note.trim(),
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
        <Field label="Ngày">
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
          <select className={input} value={f.bookingId} onChange={set("bookingId")}>
            <option value="">Mã giới thiệu, không qua booking</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.campaign}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Giai đoạn">
          <select
            className={input}
            value={f.stage}
            onChange={(e) => setF({ ...f, stage: e.target.value as AttributedLead["stage"] })}
          >
            {MANUAL_STAGES.map((k) => (
              <option key={k} value={k}>
                {LEAD_STAGE_LABEL[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Giá trị đơn (đồng)">
          <input
            className={`${input} tabular`}
            inputMode="numeric"
            value={f.value}
            onChange={(e) => setF({ ...f, value: moneyText(e.target.value) })}
            required={f.stage === "deposit" || f.stage === "won"}
            placeholder="35.590.000"
          />
        </Field>
        <Field label="Ghi chú">
          <input className={input} value={f.note} onChange={set("note")} maxLength={300} />
        </Field>
      </div>
      <p className="c-lbl mb-0 mt-2">
        Doanh thu và hoa hồng tính trên đơn ở giai đoạn Chốt đơn; Đã đặt cọc tính vào số đã cọc trở lên. Cọc
        rồi chốt thì bấm Sửa ở dòng đơn để đổi giai đoạn.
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
