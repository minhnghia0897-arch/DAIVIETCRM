"use client";

import { useState, useSyncExternalStore } from "react";

import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";
import { KOC_MANAGE } from "@/lib/koc/actions";
import { demoPortalToken, newPortalToken } from "@/lib/koc/portal";
import type { Creator } from "@/lib/koc/types";
import { IS_DEMO } from "@/lib/nav";

import { useKoc } from "./provider";

// Thẻ "Link tự theo dõi" trên hồ sơ KOL, KOC: người quản lý tạo link riêng (/k/<mã>) gửi cho người này tự xem đơn có
// mã giới thiệu, hoa hồng theo tháng và tiền đã nhận, không cần đăng nhập. Tạo link mới hoặc thu hồi thì link cũ không
// mở được nữa. Người chỉ có quyền xem thấy là đã có link, không nhận được mã.

const noop = () => () => {};
/** Bản demo chạy dưới đường dẫn gốc /DAIVIETCRM, có dấu / cuối (next.config.ts). */
const portalUrl = (origin: string, token: string) =>
  IS_DEMO ? `${origin}/DAIVIETCRM/k/${token}/` : `${origin}/k/${token}`;

export function PortalLinkCard({ c }: { c: Creator }) {
  const { who, live, commit, can } = useKoc();
  const toast = useToast();
  const origin = useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );
  const [mode, setMode] = useState<"view" | "renew" | "revoke">("view");
  // Bản thật: server thay mã trình duyệt gửi bằng mã của server. Còn thấy mã giữ chỗ thì chưa hiện link để không sao
  // chép nhầm link chưa dùng được.
  const [draft, setDraft] = useState<string | null>(null);
  const token = c.portal?.token ?? null;
  const waiting = live && draft !== null && token === draft;
  const manage = who.perms.has(KOC_MANAGE);
  const canEdit = can({ type: "setPortal", id: c.id, token: newPortalToken() });
  const url = token ? portalUrl(origin, token) : "";

  const create = async (ok: string) => {
    const t = live ? newPortalToken() : demoPortalToken(c.id, (c.portal?.count ?? 0) + 1);
    setDraft(t);
    setMode("view");
    if (!(await commit({ type: "setPortal", id: c.id, token: t }, ok))) setDraft(null);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Đã sao chép link", "ok");
    } catch {
      toast("Chưa sao chép được, bấm giữ vào link để sao chép.", "err");
    }
  };

  return (
    <section className="c-card" aria-label="Link tự theo dõi">
      <div className="c-ch">
        <h2>Link tự theo dõi</h2>
      </div>
      <div className="c-cb space-y-2">
        {waiting ? (
          <p className="m-0 text-text-weak">Đang tạo link…</p>
        ) : token ? (
          <>
            <input
              readOnly
              value={url}
              aria-label={`Link riêng của ${c.name}`}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-control border border-line bg-surface-2 px-2 py-1 text-sm"
            />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className="c-btn is-blue" onClick={copy}>
                Sao chép
              </button>
              <a className="c-btn" href={url} target="_blank" rel="noopener noreferrer">
                Mở thử
              </a>
              {canEdit && mode === "view" ? (
                <>
                  <button type="button" className="c-btn" onClick={() => setMode("renew")}>
                    Tạo link mới
                  </button>
                  <button type="button" className="c-btn" onClick={() => setMode("revoke")}>
                    Thu hồi
                  </button>
                </>
              ) : null}
            </div>
            {mode === "renew" ? (
              <Confirm
                text="Link cũ sẽ không mở được nữa, phải gửi link mới cho người này."
                yes="Tạo link mới"
                no="Giữ link cũ"
                onYes={() => create("Đã tạo link mới, link cũ không mở được nữa")}
                onNo={() => setMode("view")}
              />
            ) : mode === "revoke" ? (
              <Confirm
                text="Thu hồi thì link không mở được nữa."
                yes="Thu hồi link"
                no="Giữ lại"
                danger
                onYes={() => {
                  setMode("view");
                  void commit({ type: "revokePortal", id: c.id }, "Đã thu hồi link");
                }}
                onNo={() => setMode("view")}
              />
            ) : null}
            <p className="c-lbl m-0">
              Tạo ngày {formatDate(c.portal!.since)}. Ai có link đều xem được số liệu này, chỉ gửi riêng cho{" "}
              {c.name}.
            </p>
          </>
        ) : token === "" ? (
          <p className="m-0">
            Đã có link từ ngày {formatDate(c.portal!.since)}. Người quản lý KOL, KOC sao chép và gửi link.
          </p>
        ) : (
          <>
            <p className="m-0">
              Gửi link riêng để {c.name} tự xem đơn có mã {c.trackingCode || "giới thiệu"}, hoa hồng theo
              tháng và tiền đã nhận, không cần đăng nhập. Trang không hiện ghi chú nội bộ.
            </p>
            {c.portal ? (
              <p className="c-lbl m-0">Link cũ đã thu hồi ngày {formatDate(c.portal.since)}.</p>
            ) : null}
            {manage && canEdit ? (
              <button type="button" className="c-btn is-blue" onClick={() => create("Đã tạo link")}>
                Tạo link
              </button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

function Confirm({
  text,
  yes,
  no,
  danger,
  onYes,
  onNo,
}: {
  text: string;
  yes: string;
  no: string;
  danger?: boolean;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 rounded-control bg-warn-soft px-2 py-1.5"
      role="group"
    >
      <span className="min-w-0 flex-1 basis-48 text-sm">{text}</span>
      <button type="button" className={`c-btn ${danger ? "text-err" : "is-blue"}`} onClick={onYes}>
        {yes}
      </button>
      <button type="button" className="c-btn" onClick={onNo}>
        {no}
      </button>
    </div>
  );
}
