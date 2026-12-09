"use client";

import { Clapperboard } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { MarketTag } from "@/components/market-tag";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatMoney, formatMoneyShort } from "@/lib/format";
import type { KocLiveActions, KocOptions, LiveCreator } from "@/lib/koc/live";
import {
  KIND_LABEL,
  PLATFORM_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  formatFollowers,
  tierOf,
} from "@/lib/koc/logic";
import { LEAD_STAGE_LABEL } from "@/lib/leads/labels";

import { PageHead } from "../parts";
import { CreatorForm, marketTags } from "./live-list";

// Hồ sơ một KOL, KOC: thông tin, kênh, mã giới thiệu, số lead, đơn, doanh số và các lead quy về người này mà người
// xem được phép xem (RLS của lead). Booking, hợp đồng, thanh toán làm đợt sau.

export interface CreatorLead {
  id: string;
  name: string;
  stage: string;
  ownerName: string | null;
  createdAt: string;
}

export function KocLiveProfile({
  creator: c,
  rows,
  options,
  canManage,
  leads,
  actions,
}: {
  creator: LiveCreator;
  rows: LiveCreator[];
  options: KocOptions;
  canManage: boolean;
  /** null: người xem không có quyền xem lead nào. */
  leads: CreatorLead[] | null;
  actions: KocLiveActions;
}) {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const tags = useMemo(() => marketTags(options), [options]);

  function remove() {
    start(async () => {
      const r = await actions.deleteCreator({ id: c.id });
      toast(r.message, r.ok ? "ok" : "err");
      if (r.ok) router.push("/kol");
    });
  }

  return (
    <div className="c-stack">
      <section className="c-card" aria-label={`Hồ sơ ${c.name}`} aria-busy={pending}>
        <PageHead
          icon={Clapperboard}
          color="var(--obj-lead)"
          kicker={KIND_LABEL[c.kind]}
          title={c.name}
          back={{ href: "/kol", label: "KOL, KOC" }}
        >
          <span className={`c-pill ${STATUS_TONE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
          {canManage ? (
            <>
              <button
                type="button"
                className="c-btn"
                aria-expanded={editing}
                onClick={() => setEditing((v) => !v)}
              >
                Sửa
              </button>
              <button
                type="button"
                className="c-btn"
                style={{ color: "var(--err)" }}
                onClick={() => setConfirm(true)}
              >
                Xóa
              </button>
            </>
          ) : null}
        </PageHead>
        <div className="c-kpis">
          <div>
            <span className="c-lbl">Lead</span>
            <strong>{c.stats.leads}</strong>
          </div>
          <div>
            <span className="c-lbl">Lead 30 ngày qua</span>
            <strong>{c.stats.leads30}</strong>
          </div>
          <div>
            <span className="c-lbl">Đơn đã cọc</span>
            <strong>{c.stats.orders}</strong>
          </div>
          <div>
            <span className="c-lbl">Doanh số</span>
            <strong title={formatMoney(c.stats.revenue)}>{formatMoneyShort(c.stats.revenue)}</strong>
          </div>
        </div>
      </section>

      {editing ? (
        <CreatorForm
          initial={c}
          rows={rows}
          options={options}
          save={actions.saveCreator}
          onDone={() => setEditing(false)}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="c-card c-cb" aria-label="Thông tin">
          <b>Thông tin</b>
          <dl className="mt-2 mb-0 grid grid-cols-[140px_1fr] gap-x-3 gap-y-1.5">
            <dt className="c-lbl">Mã giới thiệu</dt>
            <dd className="m-0">
              <b className="tabular text-[16px]">{c.code}</b>
            </dd>
            <dt className="c-lbl">Tên thật</dt>
            <dd className="m-0">{c.realName ?? <span className="c-lbl">Chưa có</span>}</dd>
            <dt className="c-lbl">Khán giả chính</dt>
            <dd className="m-0">
              {c.audience ? (
                <MarketTag code={c.audience} markets={tags} />
              ) : (
                <span className="c-lbl">Chưa rõ</span>
              )}
            </dd>
            <dt className="c-lbl">Đang sống ở</dt>
            <dd className="m-0">{c.livesIn ?? <span className="c-lbl">Chưa có</span>}</dd>
            <dt className="c-lbl">Người phụ trách</dt>
            <dd className="m-0">{c.ownerName ?? <span className="c-lbl">Chưa giao</span>}</dd>
            <dt className="c-lbl">Chủ đề</dt>
            <dd className="m-0">
              {c.topics.length ? c.topics.join(", ") : <span className="c-lbl">Chưa có</span>}
            </dd>
            <dt className="c-lbl">Ghi chú</dt>
            <dd className="m-0 whitespace-pre-line">{c.note ?? <span className="c-lbl">Chưa có</span>}</dd>
          </dl>
          <p className="c-lbl mt-3 mb-0">
            Khách nhắc mã {c.code} khi gọi, nhắn tin thì người bán ghi mã vào hồ sơ lead (mục KOL, KOC giới
            thiệu).
          </p>
        </section>

        <section className="c-card" aria-label="Kênh">
          <div className="c-cb pb-0">
            <b>Kênh</b>
          </div>
          {c.channels.length ? (
            <div className="c-tw">
              <table className="c-table">
                <thead>
                  <tr>
                    <th>Nền tảng</th>
                    <th>Tài khoản</th>
                    <th className="text-right">Người theo dõi</th>
                    <th>Hạng</th>
                  </tr>
                </thead>
                <tbody>
                  {c.channels.map((ch, i) => (
                    <tr key={i}>
                      <td>{PLATFORM_LABEL[ch.platform]}</td>
                      <td>
                        {ch.url ? (
                          <a href={ch.url} target="_blank" rel="noopener noreferrer" className="c-link">
                            {ch.handle}
                          </a>
                        ) : (
                          ch.handle
                        )}
                      </td>
                      <td className="text-right tabular">
                        {ch.followers ? formatFollowers(ch.followers) : "0"}
                      </td>
                      <td>{tierOf(ch.followers).split(" (")[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="c-empty">Chưa có kênh nào.{canManage ? " Bấm Sửa để thêm kênh." : ""}</p>
          )}
        </section>
      </div>

      <section className="c-card" aria-label="Lead từ mã giới thiệu">
        <div className="c-cb pb-0">
          <b>Lead từ mã giới thiệu</b>
        </div>
        {leads === null ? (
          <p className="c-empty">
            Anh chị chưa có quyền xem lead nên không thấy danh sách khách. Số lead, đơn, doanh số ở trên vẫn
            đủ.
          </p>
        ) : leads.length ? (
          <div className="c-tw">
            <table className="c-table">
              <thead>
                <tr>
                  <th>Khách</th>
                  <th>Giai đoạn</th>
                  <th>Phụ trách</th>
                  <th>Ngày vào</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/leads/${l.id}`} className="c-link font-semibold">
                        {l.name}
                      </Link>
                    </td>
                    <td>
                      <span
                        className={`c-pill ${l.stage === "lost" ? "is-err" : l.stage === "won" ? "is-ok" : "is-n"}`}
                      >
                        {LEAD_STAGE_LABEL[l.stage] ?? l.stage}
                      </span>
                    </td>
                    <td>{l.ownerName ?? <span className="c-lbl">Chưa phân</span>}</td>
                    <td className="tabular">{formatDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="c-empty">
            {c.stats.leads
              ? "Các lead của người này đang do người khác giữ, anh chị chưa xem được."
              : "Chưa có lead nào ghi mã giới thiệu này."}
          </p>
        )}
      </section>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Xóa ${c.name}?`}
        description={`${c.name} biến mất khỏi danh sách KOL, KOC và mã ${c.code} được nhả ra cho người khác dùng. Lead đã ghi mã này vẫn giữ nguyên.`}
        confirmLabel="Xóa khỏi danh sách"
        danger
        onConfirm={remove}
      />
    </div>
  );
}
