"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { useToast } from "@/components/ui/toast";
import { browserClient } from "@/lib/db/browser";
import { contractFileMime, kocDenied, kocReducer, type KocAction, type KocWho } from "@/lib/koc/actions";
import { ownedBy, type OwnerFilter } from "@/lib/koc/logic";
import type { ContractFile, KocData } from "@/lib/koc/types";

import { useShell } from "../shell-context";

// Dữ liệu KOL, KOC sống trong khu /kol (đổi tab con không mất). Mọi thao tác đi qua kocDenied trước khi đổi dữ liệu.
// Bản demo: dữ liệu mô phỏng trong trình duyệt. Bản thật (có `server`): đổi ngay trên màn rồi gửi server action; server
// kiểm lại, ghi vào database và trả dữ liệu mới; server từ chối thì báo lỗi và tải lại dữ liệu thật.

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type KocInput = DistributiveOmit<KocAction, "actor" | "at">;
type Act = (a: KocInput, ok?: string) => boolean;
/** Như Act nhưng chờ server ghi xong: true khi đã lưu thật (bản demo: ngay khi đổi trên màn). */
type Commit = (a: KocInput, ok?: string) => Promise<boolean>;
type Result = { ok: true; message: string } | { ok: false; message: string };

export interface KocStaff {
  id: string;
  name: string;
  /** Còn làm trong showroom: chỉ người còn làm mới được chọn làm người phụ trách. */
  active: boolean;
}

/** Server action của bản thật (app/(app)/kol/actions.ts). */
export interface KocServer {
  act: (input: KocInput, ok?: string) => Promise<Result>;
  prepareUpload: (input: {
    creatorId: string;
    kind: ContractFile["kind"];
    name: string;
    mime: string;
    size: number;
  }) => Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }>;
  attachFile: (input: {
    creatorId: string;
    kind: ContractFile["kind"];
    name: string;
    mime: string;
    size: number;
    path: string;
  }) => Promise<Result>;
  openFile: (input: { creatorId: string; fileId: string }) => Promise<{ ok: true; url: string } | Result>;
}

export interface KocFiles {
  upload: (creatorId: string, kind: ContractFile["kind"], file: File) => Promise<boolean>;
  open: (creatorId: string, fileId: string) => Promise<void>;
}

/** Một dòng so sánh với kênh khác ở màn Hiệu quả (bản demo). */
export interface KocCompareRow {
  name: string;
  costPerOrder: number;
  roas: number;
}

interface KocCtx {
  data: KocData;
  who: KocWho;
  act: Act;
  /** Dùng khi bước sau cần dữ liệu đã lưu ở server, ví dụ tạo hợp đồng rồi tải tệp lên. */
  commit: Commit;
  /** Kiểm trước một thao tác để ẩn nút không được dùng (DESIGN.md 2, điều 4). */
  can: (a: KocInput) => boolean;
  staffName: (id: string) => string;
  /** Nhân sự của showroom (người phụ trách chọn trong danh sách này). */
  staff: KocStaff[];
  /** Hôm nay theo giờ VN (yyyy-mm-dd). */
  today: string;
  /** Thời điểm hiện tại (UTC) để tính giờ còn lại tới lúc đăng. */
  now: string;
  /** Tên sản phẩm chọn khi đặt booking, gửi hàng mẫu. */
  products: string[];
  /** Đang chạy dữ liệu thật. */
  live: boolean;
  /** Tải, mở tệp hợp đồng ở bản thật (bucket riêng tư); null ở bản demo. */
  files: KocFiles | null;
  compare: KocCompareRow[] | null;
  /** Người phụ trách đang lọc, giữ nguyên khi chuyển giữa các tab KOL, KOC. */
  owner: OwnerFilter;
  setOwner: (owner: OwnerFilter) => void;
  /** Dữ liệu sau khi lọc người phụ trách: dùng cho danh sách, booking, lịch đăng, hiệu quả. */
  view: KocData;
}

const Ctx = createContext<KocCtx | null>(null);

export function KocProvider({
  initial,
  staff,
  today,
  now,
  products,
  readOnly,
  server,
  compare,
  children,
}: {
  initial: KocData;
  staff: KocStaff[];
  today: string;
  now: string;
  products: string[];
  readOnly: boolean;
  server?: KocServer;
  compare?: KocCompareRow[];
  children: React.ReactNode;
}) {
  // Server gửi dữ liệu mới (sau khi ghi, hoặc tải lại) thì thay cả bản đang hiện trên màn.
  const [state, setState] = useState({ base: initial, data: initial });
  if (state.base !== initial) setState({ base: initial, data: initial });
  const data = state.base === initial ? state.data : initial;

  const { perms, isOwner, userId } = useShell();
  const toast = useToast();
  const router = useRouter();
  const latest = useRef(data);
  useEffect(() => {
    latest.current = data;
  }, [data]);
  const who = useMemo<KocWho>(() => ({ perms, isOwner, readOnly }), [perms, isOwner, readOnly]);

  // Đổi ngay trên màn rồi gửi server; `saved` xong khi server ghi xong (hoặc từ chối).
  const run = useCallback(
    (partial: KocInput, ok?: string): Promise<boolean> | null => {
      const a = { ...partial, actor: userId, at: new Date().toISOString() } as KocAction;
      const why = kocDenied(latest.current, a, who);
      if (why) {
        toast(why, "err");
        return null;
      }
      const next = kocReducer(latest.current, a);
      latest.current = next;
      setState((s) => ({ ...s, data: next }));
      if (!server) {
        if (ok) toast(ok, "ok");
        return Promise.resolve(true);
      }
      return server
        .act(partial, ok)
        .catch(() => ({ ok: false, message: "Chưa lưu được, kiểm tra mạng rồi thử lại." }) as Result)
        .then((r) => {
          if (r.ok) {
            if (ok) toast(r.message, "ok");
            return true;
          }
          toast(r.message, "err");
          router.refresh();
          return false;
        });
    },
    [who, userId, toast, server, router],
  );
  const act = useCallback<Act>((partial, ok) => run(partial, ok) !== null, [run]);
  const commit = useCallback<Commit>((partial, ok) => run(partial, ok) ?? Promise.resolve(false), [run]);
  const can = useCallback(
    (partial: KocInput) => kocDenied(data, { ...partial, actor: userId, at: "" } as KocAction, who) === null,
    [data, who, userId],
  );
  const staffName = useCallback(
    (id: string) => staff.find((s) => s.id === id)?.name ?? "Người khác",
    [staff],
  );

  const files = useMemo<KocFiles | null>(() => {
    if (!server) return null;
    return {
      async upload(creatorId, kind, file) {
        const mime = contractFileMime(file.name, file.type);
        const meta = { creatorId, kind, name: file.name, mime, size: file.size };
        const prep = await server.prepareUpload(meta);
        if (!prep.ok) {
          toast(prep.message, "err");
          return false;
        }
        const sb = browserClient();
        const up = sb
          ? await sb.storage.from("koc-contracts").uploadToSignedUrl(prep.path, prep.token, file, {
              contentType: mime,
            })
          : { error: new Error("no client") };
        if (up.error) {
          toast("Chưa tải được tệp lên, kiểm tra mạng rồi thử lại.", "err");
          return false;
        }
        const r = await server.attachFile({ ...meta, path: prep.path });
        toast(r.message, r.ok ? "ok" : "err");
        return r.ok;
      },
      async open(creatorId, fileId) {
        // Mở cửa sổ trước khi chờ server để trình duyệt không chặn cửa sổ bật lên.
        const w = window.open("", "_blank");
        const r = await server.openFile({ creatorId, fileId });
        if ("url" in r) {
          if (w) w.location.href = r.url;
          else window.location.href = r.url;
          return;
        }
        w?.close();
        toast(r.message, "err");
      },
    };
  }, [server, toast]);

  const [owner, setOwner] = useState<OwnerFilter>("all");
  const view = useMemo(() => ownedBy(data, owner), [data, owner]);

  const value = useMemo(
    () => ({
      data,
      owner,
      setOwner,
      view,
      who,
      act,
      commit,
      can,
      staffName,
      staff,
      today,
      now,
      products,
      live: Boolean(server),
      files,
      compare: compare ?? null,
    }),
    [
      data,
      owner,
      view,
      who,
      act,
      commit,
      can,
      staffName,
      staff,
      today,
      now,
      products,
      server,
      files,
      compare,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useKoc() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useKoc must be used inside KocProvider");
  return ctx;
}
