"use client";

import { useState } from "react";

import { draftPhoneMask, type CreatorEdit } from "@/lib/koc/actions";
import { AUDIENCE_LABEL, FORMAT_LABEL, KIND_LABEL, PLATFORM_LABEL } from "@/lib/koc/logic";
import type {
  AudienceMarket,
  ContentFormat,
  Creator,
  CreatorKind,
  Platform,
  SocialChannel,
} from "@/lib/koc/types";

import { Field } from "./list";
import { useKoc } from "./provider";

// Sửa thông tin hồ sơ KOL, KOC: tên, loại, khán giả, kênh kèm link, bảng giá, mã giới thiệu, liên hệ, ghi chú.
// Trạng thái, người phụ trách, hợp đồng, đánh giá sửa ở chỗ riêng trên hồ sơ.

const input = "rounded-control border border-line bg-surface px-2 py-1";
const MAX_ROWS = 6;

type ChannelRow = {
  platform: Platform;
  handle: string;
  url: string;
  followers: string;
  avgViews: string;
  engagementRate: string;
  updatedAt: string;
};
type RateRow = { format: ContentFormat; price: string };

const num = (v: number) => (v ? String(v) : "");
/** "9.900", "9 900" thành 9900. */
const count = (v: string) => Number(v.replace(/\D/g, "")) || 0;
/** "3,2" thành 3.2. */
const decimal = (v: string) => Number(v.replace(",", ".")) || 0;
const million = (v: number) => (v ? String(v / 1_000_000).replace(".", ",") : "");

export function EditCreator({ c, onDone }: { c: Creator; onDone: () => void }) {
  const { act, who, today } = useKoc();
  // Người không được xem số chỉ thấy bản che: ô số để trống, để trống thì giữ số cũ.
  const seesPhone = who.perms.has("contact.phone_reveal");
  const phone0 = seesPhone ? c.phoneFull : "";
  const [f, setF] = useState({
    name: c.name,
    realName: c.realName,
    kind: c.kind,
    audience: c.audience,
    livesIn: c.livesIn,
    niches: c.niches.join(", "),
    trackingCode: c.trackingCode,
    agency: c.agency ?? "",
    phone: phone0,
    zalo: c.zalo,
    note: c.note,
  });
  const [channels, setChannels] = useState<ChannelRow[]>(
    c.channels.map((ch) => ({
      platform: ch.platform,
      handle: ch.handle,
      url: ch.url,
      followers: num(ch.followers),
      avgViews: num(ch.avgViews),
      engagementRate: ch.engagementRate ? String(ch.engagementRate).replace(".", ",") : "",
      updatedAt: ch.updatedAt,
    })),
  );
  const [rates, setRates] = useState<RateRow[]>(
    c.rates.map((r) => ({ format: r.format, price: million(r.price) })),
  );
  const set =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });
  const setChannel = (i: number, patch: Partial<ChannelRow>) =>
    setChannels(channels.map((ch, j) => (j === i ? { ...ch, ...patch } : ch)));
  const setRate = (i: number, patch: Partial<RateRow>) =>
    setRates(rates.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const code = f.trackingCode.trim().toUpperCase();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const edit: CreatorEdit = {
      name: f.name.trim(),
      realName: f.realName.trim(),
      kind: f.kind,
      audience: f.audience,
      livesIn: f.livesIn.trim(),
      niches: f.niches
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      channels: channels.map((ch): SocialChannel => ({
        platform: ch.platform,
        handle: ch.handle.trim(),
        url: ch.url.trim(),
        followers: count(ch.followers),
        avgViews: count(ch.avgViews),
        engagementRate: decimal(ch.engagementRate),
        updatedAt: ch.updatedAt || today,
      })),
      rates: rates
        .filter((r) => decimal(r.price) > 0)
        .map((r) => ({ format: r.format, price: Math.round(decimal(r.price) * 1_000_000) })),
      trackingCode: code,
      zalo: f.zalo,
      agency: f.agency.trim() || null,
      note: f.note.trim(),
      // Chỉ gửi số khi đổi; server chuẩn hóa và che lại theo đầu số.
      ...(f.phone.trim() !== phone0.trim()
        ? { phoneFull: f.phone.trim(), phoneMasked: draftPhoneMask(f.phone) }
        : {}),
    };
    if (act({ type: "editCreator", id: c.id, creator: edit }, "Đã lưu thông tin")) onDone();
  }

  return (
    <form className="c-card c-cb" aria-label="Sửa thông tin KOL, KOC" onSubmit={submit}>
      <b>Sửa thông tin {c.name}</b>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Tên hiển thị">
          <input className={input} value={f.name} onChange={set("name")} required maxLength={80} />
        </Field>
        <Field label="Tên thật">
          <input className={input} value={f.realName} onChange={set("realName")} maxLength={80} />
        </Field>
        <Field label="Loại">
          <select
            className={input}
            value={f.kind}
            onChange={(e) => setF({ ...f, kind: e.target.value as CreatorKind })}
          >
            {Object.entries(KIND_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Khán giả chính">
          <select
            className={input}
            value={f.audience}
            onChange={(e) => setF({ ...f, audience: e.target.value as AudienceMarket })}
          >
            {Object.entries(AUDIENCE_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Đang sống ở">
          <input className={input} value={f.livesIn} onChange={set("livesIn")} maxLength={120} />
        </Field>
        <Field label="Chủ đề (cách nhau dấu phẩy)">
          <input className={input} value={f.niches} onChange={set("niches")} />
        </Field>
        <Field label="Mã giới thiệu">
          <input
            className={input}
            value={f.trackingCode}
            onChange={(e) => setF({ ...f, trackingCode: e.target.value.toUpperCase() })}
            maxLength={12}
            required
          />
        </Field>
        <Field label="Quản lý, agency (trống nếu làm trực tiếp)">
          <input className={input} value={f.agency} onChange={set("agency")} maxLength={120} />
        </Field>
        <Field label="Số điện thoại">
          <input
            className={input}
            value={f.phone}
            onChange={set("phone")}
            inputMode="tel"
            placeholder={
              !seesPhone && c.phoneMasked !== "Chưa có" ? `Để trống thì giữ số ${c.phoneMasked}` : ""
            }
          />
        </Field>
        <label className="flex items-center gap-2 self-end pb-1">
          <input type="checkbox" checked={f.zalo} onChange={(e) => setF({ ...f, zalo: e.target.checked })} />
          <span>Có Zalo</span>
        </label>
        <Field label="Ghi chú (dán link video, bài đăng ở đây được)" wide>
          <textarea className={input} value={f.note} onChange={set("note")} maxLength={500} rows={3} />
        </Field>
      </div>
      {code !== c.trackingCode && code ? (
        <p className="c-lbl mb-0 mt-2">
          Đổi mã từ {c.trackingCode} sang {code}: khách nhắc mã cũ sẽ không còn tính cho người này.
        </p>
      ) : null}

      <fieldset className="mt-4 min-w-0 border-0 p-0" aria-label="Kênh">
        <legend className="font-semibold">Kênh</legend>
        <p className="c-lbl m-0">
          Dán link trang cá nhân để bấm mở được. Tên tài khoản dạng @ten.tai.khoan thì CRM tự tạo link.
        </p>
        {channels.map((ch, i) => (
          <div
            key={i}
            className="mt-2 grid items-end gap-2 border-t border-line-2 pt-2 first-of-type:border-t-0 sm:grid-cols-2 lg:grid-cols-[8rem_1fr_2fr_7rem_7rem_6rem_auto]"
          >
            <Field label="Nền tảng">
              <select
                className={input}
                value={ch.platform}
                onChange={(e) => setChannel(i, { platform: e.target.value as Platform })}
              >
                {Object.entries(PLATFORM_LABEL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tài khoản">
              <input
                className={input}
                value={ch.handle}
                onChange={(e) => setChannel(i, { handle: e.target.value })}
                placeholder="@ten.tai.khoan"
                required
                maxLength={100}
              />
            </Field>
            <Field label="Link kênh">
              <input
                className={input}
                type="url"
                value={ch.url}
                onChange={(e) => setChannel(i, { url: e.target.value })}
                placeholder="https://www.tiktok.com/@..."
                pattern="https://.+"
                title="Link cần bắt đầu bằng https://"
                maxLength={500}
              />
            </Field>
            <Field label="Người theo dõi">
              <input
                className={input}
                inputMode="numeric"
                value={ch.followers}
                onChange={(e) => setChannel(i, { followers: e.target.value })}
              />
            </Field>
            <Field label="Xem trung bình">
              <input
                className={input}
                inputMode="numeric"
                value={ch.avgViews}
                onChange={(e) => setChannel(i, { avgViews: e.target.value })}
              />
            </Field>
            <Field label="Tương tác (%)">
              <input
                className={input}
                inputMode="decimal"
                value={ch.engagementRate}
                onChange={(e) => setChannel(i, { engagementRate: e.target.value })}
              />
            </Field>
            <button
              type="button"
              className="c-btn"
              disabled={channels.length < 2}
              onClick={() => setChannels(channels.filter((_, j) => j !== i))}
              aria-label={`Bỏ kênh ${PLATFORM_LABEL[ch.platform]} ${ch.handle}`}
            >
              Bỏ
            </button>
          </div>
        ))}
        {channels.length < MAX_ROWS ? (
          <button
            type="button"
            className="c-btn mt-2"
            onClick={() =>
              setChannels([
                ...channels,
                {
                  platform: "facebook",
                  handle: "",
                  url: "",
                  followers: "",
                  avgViews: "",
                  engagementRate: "",
                  updatedAt: today,
                },
              ])
            }
          >
            Thêm kênh
          </button>
        ) : null}
      </fieldset>

      <fieldset className="mt-4 min-w-0 border-0 p-0" aria-label="Bảng giá">
        <legend className="font-semibold">Bảng giá</legend>
        {rates.map((r, i) => (
          <div key={i} className="mt-2 grid items-end gap-2 sm:grid-cols-[12rem_10rem_max-content]">
            <Field label="Hình thức">
              <select
                className={input}
                value={r.format}
                onChange={(e) => setRate(i, { format: e.target.value as ContentFormat })}
              >
                {Object.entries(FORMAT_LABEL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Giá (triệu)">
              <input
                className={input}
                inputMode="decimal"
                value={r.price}
                onChange={(e) => setRate(i, { price: e.target.value })}
              />
            </Field>
            <button
              type="button"
              className="c-btn"
              onClick={() => setRates(rates.filter((_, j) => j !== i))}
              aria-label={`Bỏ giá ${FORMAT_LABEL[r.format]}`}
            >
              Bỏ
            </button>
          </div>
        ))}
        {rates.length < MAX_ROWS ? (
          <button
            type="button"
            className="c-btn mt-2"
            onClick={() => {
              const used = new Set(rates.map((r) => r.format));
              const format =
                (Object.keys(FORMAT_LABEL) as ContentFormat[]).find((k) => !used.has(k)) ?? "short_video";
              setRates([...rates, { format, price: "" }]);
            }}
          >
            Thêm giá
          </button>
        ) : null}
      </fieldset>

      <div className="mt-4 flex gap-1.5">
        <button type="submit" className="c-btn is-go">
          Lưu thông tin
        </button>
        <button type="button" className="c-btn" onClick={onDone}>
          Hủy
        </button>
      </div>
    </form>
  );
}
