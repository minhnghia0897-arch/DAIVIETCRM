"use client";

import { Clapperboard } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { MarketTag } from "@/components/market-tag";
import { useToast } from "@/components/ui/toast";
import { formatMoneyShort } from "@/lib/format";
import {
  parseFollowers,
  parseTopics,
  type CreatorInput,
  type KocLiveActions,
  type KocOptions,
  type LiveCreator,
} from "@/lib/koc/live";
import {
  KIND_LABEL,
  PLATFORM_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  formatFollowers,
  maxFollowers,
  suggestCode,
  tierOf,
} from "@/lib/koc/logic";
import type { CreatorKind, PartnerStatus, Platform } from "@/lib/koc/types";

import { PageHead } from "../parts";

// Danh sách KOL, KOC chạy dữ liệu thật: ai đang hợp tác, khán giả ở đâu, kênh nào, mang về bao nhiêu lead, đơn,
// doanh số (lead có mã giới thiệu của từng người). Booking, lịch đăng, hiệu quả hoàn vốn làm đợt sau.

const input = "rounded-control border border-line bg-surface px-2 py-1";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

export function marketTags(o: KocOptions) {
  return o.markets.map((m) => ({ country_code: m.code, name: m.name, color_token: m.colorToken }));
}

export function KocLiveList({
  rows,
  options,
  canManage,
  actions,
}: {
  rows: LiveCreator[];
  options: KocOptions;
  canManage: boolean;
  actions: KocLiveActions;
}) {
  const [kind, setKind] = useState<CreatorKind | "all">("all");
  const [audience, setAudience] = useState<string>("all");
  const [status, setStatus] = useState<PartnerStatus | "all">("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const tags = useMemo(() => marketTags(options), [options]);

  const sum = rows.reduce(
    (a, c) => ({
      leads30: a.leads30 + c.stats.leads30,
      orders: a.orders + c.stats.orders,
      revenue: a.revenue + c.stats.revenue,
    }),
    { leads30: 0, orders: 0, revenue: 0 },
  );
  const shown = rows.filter(
    (c) =>
      (kind === "all" || c.kind === kind) &&
      (audience === "all" || (c.audience ?? "") === audience) &&
      (status === "all" || c.status === status) &&
      (!q.trim() ||
        fold(
          `${c.name} ${c.realName ?? ""} ${c.code} ${c.channels.map((ch) => ch.handle).join(" ")}`,
        ).includes(fold(q.trim()))),
  );

  return (
    <div className="c-stack">
      <section className="c-card">
        <PageHead icon={Clapperboard} color="var(--obj-lead)" kicker="Đối tác nội dung" title="KOL, KOC">
          {canManage ? (
            <button
              type="button"
              className="c-btn is-blue"
              aria-expanded={adding}
              onClick={() => setAdding((v) => !v)}
            >
              Thêm KOL, KOC
            </button>
          ) : null}
        </PageHead>
        <div className="c-kpis">
          <div>
            <span className="c-lbl">Đang hợp tác</span>
            <strong>{rows.filter((c) => c.status === "active").length}</strong>
          </div>
          <div>
            <span className="c-lbl">Lead 30 ngày qua</span>
            <strong>{sum.leads30}</strong>
          </div>
          <div>
            <span className="c-lbl">Đơn đã cọc</span>
            <strong>{sum.orders}</strong>
          </div>
          <div>
            <span className="c-lbl">Doanh số</span>
            <strong>{formatMoneyShort(sum.revenue)}</strong>
          </div>
        </div>
      </section>

      {adding ? (
        <CreatorForm
          rows={rows}
          options={options}
          save={actions.saveCreator}
          onDone={() => setAdding(false)}
          openAfter
        />
      ) : null}

      <section className="c-card" aria-label="Danh sách KOL, KOC">
        {rows.length ? (
          <>
            <div className="c-cb flex flex-wrap items-center gap-2">
              <input
                className={`${input} min-w-48 flex-1`}
                placeholder="Tìm theo tên, tài khoản, mã giới thiệu"
                aria-label="Tìm KOL, KOC"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <select
                aria-label="Loại"
                className={input}
                value={kind}
                onChange={(e) => setKind(e.target.value as typeof kind)}
              >
                <option value="all">Mọi loại</option>
                {Object.entries(KIND_LABEL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <select
                aria-label="Khán giả"
                className={input}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                <option value="all">Mọi khán giả</option>
                {options.markets.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name}
                  </option>
                ))}
                <option value="">Chưa rõ</option>
              </select>
              <select
                aria-label="Trạng thái"
                className={input}
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="all">Mọi trạng thái</option>
                {Object.entries(STATUS_LABEL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <p className="c-lbl mx-4 mt-0 mb-1">
              {shown.length} người. Lead, đơn, doanh số tính trên lead có mã giới thiệu của từng người; đơn
              tính từ khi khách cọc, doanh số là tiền hàng sau giảm.
            </p>
          </>
        ) : null}
        {shown.length ? (
          <div className="c-tw">
            <table className="c-table">
              <thead>
                <tr>
                  <th>Tên</th>
                  <th>Loại</th>
                  <th>Khán giả</th>
                  <th>Kênh</th>
                  <th>Trạng thái</th>
                  <th>Phụ trách</th>
                  <th className="text-right">Lead</th>
                  <th className="text-right">Đơn</th>
                  <th className="text-right">Doanh số</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => {
                  const top = [...c.channels].sort((a, b) => b.followers - a.followers)[0];
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/kol/${c.id}`} className="c-link font-semibold">
                          {c.name}
                        </Link>
                        <span className="c-lbl block">Mã {c.code}</span>
                      </td>
                      <td>{KIND_LABEL[c.kind]}</td>
                      <td>
                        {c.audience ? (
                          <MarketTag code={c.audience} markets={tags} />
                        ) : (
                          <span className="c-lbl">Chưa rõ</span>
                        )}
                      </td>
                      <td>
                        {top ? (
                          <>
                            {PLATFORM_LABEL[top.platform]} {formatFollowers(top.followers)}
                            <span className="c-lbl block">{tierOf(maxFollowers(c)).split(" (")[0]}</span>
                          </>
                        ) : (
                          <span className="c-lbl">Chưa có kênh</span>
                        )}
                      </td>
                      <td>
                        <span className={`c-pill ${STATUS_TONE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
                      </td>
                      <td>{c.ownerName ?? <span className="c-lbl">Chưa giao</span>}</td>
                      <td className="text-right tabular">
                        {c.stats.leads}
                        {c.stats.leads30 ? (
                          <span className="c-lbl block">{c.stats.leads30} trong 30 ngày</span>
                        ) : null}
                      </td>
                      <td className="text-right tabular">{c.stats.orders}</td>
                      <td className="text-right tabular">
                        {c.stats.revenue ? formatMoneyShort(c.stats.revenue) : "0"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : rows.length ? (
          <p className="c-empty">Không có KOL, KOC nào khớp bộ lọc. Bỏ bớt điều kiện lọc để xem thêm.</p>
        ) : (
          <p className="c-empty">
            Chưa có KOL, KOC nào.
            {canManage ? " Bấm Thêm KOL, KOC để tạo người đầu tiên và mã giới thiệu của họ." : ""}
          </p>
        )}
      </section>
    </div>
  );
}

interface ChannelDraft {
  platform: Platform;
  handle: string;
  url: string;
  followers: string;
}

/** Form thêm hoặc sửa một KOL, KOC (dùng ở danh sách và hồ sơ). */
export function CreatorForm({
  initial,
  rows,
  options,
  save,
  onDone,
  openAfter,
}: {
  initial?: LiveCreator;
  rows: LiveCreator[];
  options: KocOptions;
  save: KocLiveActions["saveCreator"];
  onDone: () => void;
  /** Thêm mới xong thì mở hồ sơ người vừa thêm. */
  openAfter?: boolean;
}) {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const taken = useMemo(
    () => new Set(rows.filter((r) => r.id !== initial?.id).map((r) => r.code)),
    [rows, initial?.id],
  );
  const [f, setF] = useState({
    name: initial?.name ?? "",
    realName: initial?.realName ?? "",
    kind: (initial?.kind ?? "koc") as CreatorKind,
    status: (initial?.status ?? "prospect") as PartnerStatus,
    audience: initial?.audience ?? "",
    livesIn: initial?.livesIn ?? "",
    topics: (initial?.topics ?? []).join(", "),
    code: initial?.code ?? "",
    ownerId: initial?.ownerId ?? "",
    note: initial?.note ?? "",
  });
  const [channels, setChannels] = useState<ChannelDraft[]>(
    initial?.channels.length
      ? initial.channels.map((c) => ({
          platform: c.platform,
          handle: c.handle,
          url: c.url ?? "",
          followers: c.followers ? String(c.followers) : "",
        }))
      : [{ platform: "tiktok", handle: "", url: "", followers: "" }],
  );
  const code = f.code || (f.name.trim() ? suggestCode(f.name, taken) : "");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });
  const setCh = (i: number, patch: Partial<ChannelDraft>) =>
    setChannels((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const title = initial ? `Sửa ${initial.name}` : "Thêm KOL, KOC";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload: CreatorInput = {
      id: initial?.id,
      name: f.name,
      realName: f.realName,
      kind: f.kind,
      status: f.status,
      ownerId: f.ownerId || null,
      audience: f.audience || null,
      livesIn: f.livesIn,
      topics: parseTopics(f.topics),
      code,
      note: f.note,
      channels: channels
        .filter((c) => c.handle.trim())
        .map((c) => ({
          platform: c.platform,
          handle: c.handle,
          url: c.url,
          followers: parseFollowers(c.followers),
        })),
    };
    start(async () => {
      const r = await save(payload);
      toast(r.message, r.ok ? "ok" : "err");
      if (!r.ok) return;
      onDone();
      if (openAfter && r.id) router.push(`/kol/${r.id}`);
      else router.refresh();
    });
  }

  return (
    <form className="c-card c-cb" aria-label={title} onSubmit={submit} aria-busy={pending}>
      <b>{title}</b>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Tên hiển thị">
          <input className={input} value={f.name} onChange={set("name")} required maxLength={80} />
        </Field>
        <Field label="Tên thật">
          <input className={input} value={f.realName} onChange={set("realName")} maxLength={80} />
        </Field>
        <Field label="Loại">
          <select className={input} value={f.kind} onChange={set("kind")}>
            {Object.entries(KIND_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Trạng thái">
          <select className={input} value={f.status} onChange={set("status")}>
            {Object.entries(STATUS_LABEL).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Khán giả chính">
          <select className={input} value={f.audience} onChange={set("audience")}>
            <option value="">Chưa rõ</option>
            {options.markets.map((m) => (
              <option key={m.code} value={m.code}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Đang sống ở">
          <input
            className={input}
            value={f.livesIn}
            onChange={set("livesIn")}
            maxLength={100}
            placeholder="Ví dụ: Ansan, Hàn Quốc"
          />
        </Field>
        <Field label="Người phụ trách">
          <select className={input} value={f.ownerId} onChange={set("ownerId")}>
            <option value="">Chưa giao</option>
            {options.staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Mã giới thiệu">
          <input
            className={input}
            value={code}
            onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })}
            required
            minLength={3}
            maxLength={12}
          />
        </Field>
        <Field label="Chủ đề (cách nhau dấu phẩy)" wide>
          <input
            className={input}
            value={f.topics}
            onChange={set("topics")}
            placeholder="Ví dụ: sức khỏe bố mẹ, đời sống ở Hàn"
          />
        </Field>
        <Field label="Ghi chú" wide>
          <input className={input} value={f.note} onChange={set("note")} maxLength={1000} />
        </Field>
      </div>

      <fieldset className="mt-3 min-w-0 border-0 p-0">
        <legend className="c-lbl mb-1 p-0">Kênh</legend>
        <div className="space-y-2">
          {channels.map((c, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[130px_1fr_1.4fr_130px_auto]">
              <select
                aria-label={`Nền tảng kênh ${i + 1}`}
                className={input}
                value={c.platform}
                onChange={(e) => setCh(i, { platform: e.target.value as Platform })}
              >
                {Object.entries(PLATFORM_LABEL).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <input
                aria-label={`Tài khoản kênh ${i + 1}`}
                className={input}
                value={c.handle}
                onChange={(e) => setCh(i, { handle: e.target.value })}
                placeholder="@ten.tai.khoan"
                maxLength={100}
              />
              <input
                aria-label={`Đường dẫn kênh ${i + 1}`}
                className={input}
                value={c.url}
                onChange={(e) => setCh(i, { url: e.target.value })}
                placeholder="https://"
                maxLength={500}
                inputMode="url"
              />
              <input
                aria-label={`Người theo dõi kênh ${i + 1}`}
                className={input}
                value={c.followers}
                onChange={(e) => setCh(i, { followers: e.target.value })}
                placeholder="Người theo dõi"
                inputMode="decimal"
              />
              <button
                type="button"
                className="c-btn"
                aria-label={`Bỏ kênh ${i + 1}`}
                onClick={() => setChannels((cs) => cs.filter((_, j) => j !== i))}
              >
                Bỏ
              </button>
            </div>
          ))}
        </div>
        {channels.length < 6 ? (
          <button
            type="button"
            className="c-btn mt-2"
            onClick={() =>
              setChannels((cs) => [...cs, { platform: "facebook", handle: "", url: "", followers: "" }])
            }
          >
            Thêm kênh
          </button>
        ) : null}
      </fieldset>

      <p className="c-lbl mt-2 mb-0">
        Khách nhắc mã giới thiệu khi gọi, nhắn tin thì người bán ghi mã đó vào hồ sơ lead, lead được tính cho
        người này.
      </p>
      <div className="mt-3 flex gap-1.5">
        <button type="submit" className="c-btn is-go" disabled={pending}>
          Lưu KOL, KOC
        </button>
        <button type="button" className="c-btn" onClick={onDone}>
          Hủy
        </button>
      </div>
    </form>
  );
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="c-lbl">{label}</span>
      {children}
    </label>
  );
}
