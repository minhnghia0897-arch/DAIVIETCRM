"use client";

import { FileText, Upload } from "lucide-react";
import { useState } from "react";

import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";
import { CONTRACT_FILE_MAX, CONTRACT_FILE_TYPES, contractFileMime, KOC_MANAGE } from "@/lib/koc/actions";
import type { Contract, ContractFile, Creator } from "@/lib/koc/types";

import { Field } from "./list";
import { useKoc } from "./provider";

// Hợp đồng của một KOL, KOC trên hồ sơ: điều khoản chính (thời hạn, hoa hồng, độc quyền, quyền dùng lại nội dung)
// và tệp đính kèm (hợp đồng chính, phụ lục, biên bản nghiệm thu). Chưa có hợp đồng thì tải file (PDF, Word) ngay ở
// thẻ này: chọn file mở form điều khoản, lưu hợp đồng xong mới tải file lên (hoa hồng trên hợp đồng dùng để tính
// tiền trả nên phải nhập, không đoán). Bản demo giữ tệp trong trình duyệt suốt phiên; bản thật lưu ở bucket riêng
// tư koc-contracts, mở bằng link ký hết hạn sau 5 phút (app/(app)/kol/actions.ts).

const input = "rounded-control border border-line bg-surface px-2 py-1";
const STATUS = { draft: "Bản nháp", signed: "Đã ký", expired: "Hết hạn" } as const;
const KIND: Record<ContractFile["kind"], string> = {
  contract: "Hợp đồng chính",
  appendix: "Phụ lục",
  acceptance: "Biên bản nghiệm thu",
};
const ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const TYPES_TEXT = "PDF, Word (.docx, .doc) hoặc ảnh JPG, PNG, tối đa 10MB mỗi tệp.";

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024)
    return `${(bytes / 1024 / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB`;
  return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("vi-VN")} KB`;
}

export function ContractBlock({ c }: { c: Creator }) {
  const { who } = useKoc();
  const manage = !who.readOnly && who.perms.has(KOC_MANAGE);
  const [editing, setEditing] = useState(false);
  const [picked, setPicked] = useState<File[]>([]);
  const toast = useToast();
  const k = c.contract;

  if (editing)
    return (
      <ContractForm
        c={c}
        initialFiles={picked}
        onDone={() => {
          setEditing(false);
          setPicked([]);
        }}
      />
    );
  if (!k)
    return (
      <div className="space-y-2">
        <p className="m-0 text-text-weak">Chưa ký hợp đồng.</p>
        {manage ? (
          <>
            <div className="flex flex-wrap gap-2">
              <FilePick
                label="Tải file hợp đồng"
                inputLabel="Chọn file hợp đồng"
                primary
                onPick={(list) => {
                  const ok = acceptable(list, toast);
                  if (!ok.length) return;
                  setPicked(ok);
                  setEditing(true);
                }}
              />
              <button type="button" className="c-btn" onClick={() => setEditing(true)}>
                Tạo hợp đồng
              </button>
            </div>
            <p className="c-lbl m-0">
              {TYPES_TEXT} Chọn file xong điền hoa hồng, thời hạn để tính tiền trả cho đúng.
            </p>
          </>
        ) : null}
      </div>
    );

  return (
    <div className="space-y-3">
      <dl className="m-0 space-y-1">
        <div>
          <dt className="c-lbl">Hợp đồng {k.code}</dt>
          <dd className="m-0">
            <span className={`c-pill ${k.status === "signed" ? "is-ok" : "is-warn"}`}>
              {STATUS[k.status]}
            </span>{" "}
            {formatDate(k.startsOn)} đến {formatDate(k.endsOn)}
          </dd>
        </div>
        <div>
          <dt className="c-lbl">Hoa hồng trên đơn hoàn tất</dt>
          <dd className="m-0">{k.commissionRate}%</dd>
        </div>
        <div>
          <dt className="c-lbl">Quyền dùng lại nội dung</dt>
          <dd className="m-0">{k.usageRightsMonths ? `${k.usageRightsMonths} tháng` : "Không có"}</dd>
        </div>
        <div>
          <dt className="c-lbl">Độc quyền</dt>
          <dd className="m-0">{k.exclusivity ?? "Không"}</dd>
        </div>
      </dl>
      {manage ? (
        <button type="button" className="c-btn" onClick={() => setEditing(true)}>
          Sửa hợp đồng
        </button>
      ) : null}
      <ContractFiles creatorId={c.id} contract={k} manage={manage} />
    </div>
  );
}

function ContractFiles({
  creatorId,
  contract,
  manage,
}: {
  creatorId: string;
  contract: Contract;
  manage: boolean;
}) {
  const { act, staffName, files: live } = useKoc();
  const [kind, setKind] = useState<ContractFile["kind"]>(contract.files.length ? "appendix" : "contract");
  const [removing, setRemoving] = useState<string | null>(null);
  const { upload, uploading } = useContractUpload(creatorId);

  return (
    <div className="border-t border-line-2 pt-2" role="group" aria-label="Tệp hợp đồng">
      <b>Tệp hợp đồng</b>
      {contract.files.length ? (
        <ul className="m-0 mt-1 list-none p-0">
          {contract.files.map((f) => (
            <li key={f.id} className="flex items-start gap-2 border-t border-line-2 py-2 first:border-t-0">
              <FileText size={18} className="mt-0.5 shrink-0 text-text-weak" aria-hidden />
              <span className="min-w-0 flex-1">
                {f.url ? (
                  <a href={f.url} target="_blank" rel="noreferrer" className="c-link break-all">
                    {f.name}
                  </a>
                ) : live && f.path ? (
                  <button
                    type="button"
                    className="c-link break-all text-left"
                    onClick={() => void live.open(creatorId, f.id)}
                  >
                    {f.name}
                  </button>
                ) : (
                  <span className="break-all">{f.name}</span>
                )}
                <span className="c-lbl block">
                  {KIND[f.kind]}, {CONTRACT_FILE_TYPES[f.mime] ?? "Tệp"}, {formatSize(f.size)}
                </span>
                <span className="c-lbl block">
                  {staffName(f.uploadedBy)} tải lên {formatDate(f.uploadedAt)}
                  {f.url || f.path ? "" : ", tệp mẫu chưa có bản thật"}
                </span>
                {removing === f.id ? (
                  <span className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-err">Gỡ tệp này khỏi hợp đồng?</span>
                    <button
                      type="button"
                      className="c-btn text-err"
                      onClick={() => {
                        if (
                          act({ type: "removeContractFile", id: creatorId, fileId: f.id }, `Đã gỡ ${f.name}`)
                        ) {
                          if (f.url?.startsWith("blob:")) URL.revokeObjectURL(f.url);
                          setRemoving(null);
                        }
                      }}
                    >
                      Gỡ tệp
                    </button>
                    <button type="button" className="c-btn" onClick={() => setRemoving(null)}>
                      Giữ lại
                    </button>
                  </span>
                ) : null}
              </span>
              {f.url ? (
                <a href={f.url} download={f.name} className="c-btn" aria-label={`Tải về ${f.name}`}>
                  Tải về
                </a>
              ) : live && f.path ? (
                <button
                  type="button"
                  className="c-btn"
                  aria-label={`Tải về ${f.name}`}
                  onClick={() => void live.open(creatorId, f.id)}
                >
                  Tải về
                </button>
              ) : null}
              {manage && removing !== f.id ? (
                <button
                  type="button"
                  className="c-btn"
                  aria-label={`Gỡ ${f.name}`}
                  onClick={() => setRemoving(f.id)}
                >
                  Gỡ
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 mt-1 text-text-weak">
          Chưa có tệp nào. Tải bản scan hoặc PDF hợp đồng đã ký lên đây.
        </p>
      )}
      {manage ? (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Field label="Loại tệp">
            <select
              className={input}
              value={kind}
              onChange={(e) => setKind(e.target.value as ContractFile["kind"])}
            >
              {Object.entries(KIND).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <FilePick
            label={uploading ? "Đang tải lên…" : "Tải tệp hợp đồng"}
            inputLabel="Chọn tệp hợp đồng"
            primary
            disabled={uploading}
            onPick={(list) => void upload(list, () => kind)}
          />
        </div>
      ) : null}
      <p className="c-lbl mb-0 mt-2">
        {TYPES_TEXT}{" "}
        {live
          ? "Tệp lưu ở kho riêng tư, link xem hết hạn sau 5 phút; mỗi lần tải lên, mở, gỡ đều ghi nhật ký."
          : "Bản demo chỉ giữ tệp trong phiên này; bản thật lưu ở kho tệp riêng tư, link xem hết hạn sau vài phút."}
      </p>
    </div>
  );
}

function ContractForm({
  c,
  initialFiles = [],
  onDone,
}: {
  c: Creator;
  /** File chọn sẵn ở thẻ khi chưa có hợp đồng: tải lên ngay sau khi lưu hợp đồng. */
  initialFiles?: File[];
  onDone: () => void;
}) {
  const { commit, today } = useKoc();
  const toast = useToast();
  // Hợp đồng lúc mở form: lưu xong trên màn thì c.contract có ngay, form vẫn là form tạo tới khi tải file xong.
  const [k] = useState(c.contract);
  const [files, setFiles] = useState(initialFiles);
  const [saving, setSaving] = useState(false);
  const { upload } = useContractUpload(c.id);
  const end = new Date(`${today}T00:00:00Z`);
  end.setUTCMonth(end.getUTCMonth() + 6);
  const [f, setF] = useState({
    code: k?.code ?? `HĐ-${c.kind.toUpperCase()}-${today.slice(2, 4)}${today.slice(5, 7)}-`,
    status: (k?.status ?? (initialFiles.length ? "signed" : "draft")) as Contract["status"],
    startsOn: k?.startsOn ?? today,
    endsOn: k?.endsOn ?? end.toISOString().slice(0, 10),
    commissionRate: String(k?.commissionRate ?? 3),
    usageRightsMonths: String(k?.usageRightsMonths ?? 6),
    exclusivity: k?.exclusivity ?? "",
  });
  const set = (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [key]: e.target.value });

  return (
    <form
      aria-label={k ? "Sửa hợp đồng" : "Tạo hợp đồng"}
      className="grid gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (saving) return;
        setSaving(true);
        const ok = await commit(
          {
            type: "setContract",
            id: c.id,
            contract: {
              code: f.code,
              status: f.status,
              startsOn: f.startsOn,
              endsOn: f.endsOn,
              commissionRate: Number(f.commissionRate.replace(",", ".")),
              usageRightsMonths: Number(f.usageRightsMonths),
              exclusivity: f.exclusivity.trim() || null,
            },
          },
          k ? "Đã lưu hợp đồng" : "Đã tạo hợp đồng",
        );
        if (!ok) {
          setSaving(false);
          return;
        }
        // Hợp đồng chính là file đầu, các file sau là phụ lục; file lỗi vẫn tải lại được ở mục Tệp hợp đồng.
        if (files.length) await upload(files, (i) => (i === 0 ? "contract" : "appendix"));
        onDone();
      }}
    >
      <Field label="Số hợp đồng">
        <input className={input} value={f.code} onChange={set("code")} required maxLength={40} />
      </Field>
      <Field label="Trạng thái">
        <select className={input} value={f.status} onChange={set("status")}>
          {Object.entries(STATUS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Từ ngày">
          <input type="date" className={input} value={f.startsOn} onChange={set("startsOn")} required />
        </Field>
        <Field label="Đến ngày">
          <input type="date" className={input} value={f.endsOn} onChange={set("endsOn")} required />
        </Field>
        <Field label="Hoa hồng (%)">
          <input
            className={input}
            inputMode="decimal"
            value={f.commissionRate}
            onChange={set("commissionRate")}
          />
        </Field>
        <Field label="Dùng lại nội dung (tháng)">
          <input
            className={input}
            inputMode="numeric"
            value={f.usageRightsMonths}
            onChange={set("usageRightsMonths")}
          />
        </Field>
      </div>
      <Field label="Độc quyền (bỏ trống nếu không có)">
        <input className={input} value={f.exclusivity} onChange={set("exclusivity")} maxLength={200} />
      </Field>
      {k ? null : (
        <div role="group" aria-label="File hợp đồng" className="space-y-1">
          <span className="c-lbl block">File hợp đồng (PDF, Word, không bắt buộc)</span>
          {files.length ? (
            <ul className="m-0 list-none space-y-1 p-0">
              {files.map((file, i) => (
                <li key={`${file.name}-${i}`} className="flex items-center gap-2">
                  <FileText size={16} className="shrink-0 text-text-weak" aria-hidden />
                  <span className="min-w-0 flex-1 break-all">
                    {file.name}
                    <span className="c-lbl block">
                      {i === 0 ? KIND.contract : KIND.appendix},{" "}
                      {CONTRACT_FILE_TYPES[contractFileMime(file.name, file.type)] ?? "Tệp"},{" "}
                      {formatSize(file.size)}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="c-btn"
                    aria-label={`Bỏ ${file.name}`}
                    disabled={saving}
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                  >
                    Bỏ
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <FilePick
            label={files.length ? "Thêm file" : "Chọn file"}
            inputLabel="Chọn file cho hợp đồng"
            disabled={saving}
            onPick={(list) => setFiles([...files, ...acceptable(list, toast)])}
          />
        </div>
      )}
      <div className="flex gap-1.5">
        <button type="submit" className="c-btn is-go" disabled={saving}>
          {saving ? "Đang lưu…" : files.length && !k ? "Lưu hợp đồng và tải file" : "Lưu hợp đồng"}
        </button>
        <button type="button" className="c-btn" onClick={onDone} disabled={saving}>
          Hủy
        </button>
      </div>
    </form>
  );
}

type Toast = ReturnType<typeof useToast>;

/** Giữ lại tệp đúng loại, không quá 10MB; báo từng tệp bị bỏ. */
function acceptable(list: File[], toast: Toast): File[] {
  return list.filter((file) => {
    if (!CONTRACT_FILE_TYPES[contractFileMime(file.name, file.type)]) {
      toast(`Chỉ nhận tệp PDF, Word hoặc ảnh JPG, PNG, chưa nhận ${file.name}.`, "err");
      return false;
    }
    if (file.size > CONTRACT_FILE_MAX) {
      toast(`Tệp ${file.name} lớn hơn 10MB. Nén lại hoặc lưu thành PDF nhỏ hơn.`, "err");
      return false;
    }
    return true;
  });
}

/** Tải tệp lên hợp đồng đã có: bản thật qua kho tệp riêng tư, bản demo giữ trong trình duyệt. */
function useContractUpload(creatorId: string) {
  const { act, files: live } = useKoc();
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  async function upload(list: File[], kindOf: (i: number) => ContractFile["kind"]) {
    const ok = acceptable(list, toast);
    if (!ok.length) return;
    setUploading(true);
    for (const [i, file] of ok.entries()) {
      if (live) {
        await live.upload(creatorId, kindOf(i), file);
        continue;
      }
      const url = URL.createObjectURL(file);
      const mime = contractFileMime(file.name, file.type);
      const done = act(
        {
          type: "addContractFile",
          id: creatorId,
          file: { name: file.name, kind: kindOf(i), size: file.size, mime, url },
        },
        `Đã tải lên ${file.name}`,
      );
      if (!done) URL.revokeObjectURL(url);
    }
    setUploading(false);
  }

  return { upload, uploading };
}

function FilePick({
  label,
  inputLabel,
  primary,
  disabled,
  onPick,
}: {
  label: string;
  /** Tên ô chọn tệp cho trình đọc màn hình. */
  inputLabel: string;
  primary?: boolean;
  disabled?: boolean;
  onPick: (files: File[]) => void;
}) {
  return (
    <label
      className={`c-btn ${primary ? "is-blue" : ""} inline-flex cursor-pointer items-center gap-1 ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <Upload size={15} aria-hidden /> {label}
      <input
        type="file"
        className="sr-only"
        accept={ACCEPT}
        multiple
        aria-label={inputLabel}
        disabled={disabled}
        onChange={(e) => {
          const list = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (list.length) onPick(list);
        }}
      />
    </label>
  );
}
