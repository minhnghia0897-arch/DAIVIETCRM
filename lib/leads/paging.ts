// Chia trang danh sách lead (Owner chốt 01/12/2026: không giới hạn số lead, mỗi trang 20 lead).

export const LEAD_PAGE_SIZE = 20;

/** Số trang của `total` dòng; luôn ít nhất 1 trang để màn trống vẫn có "trang 1". */
export function pageCount(total: number, size = LEAD_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(Math.max(0, total) / size));
}

/** Trang hỏi trên URL (chuỗi) thành số trang hợp lệ, trong khoảng 1..pages. */
export function clampPage(asked: string | number | undefined, pages: number): number {
  const n = Math.floor(Number(asked));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, Math.max(1, pages));
}

/**
 * Các ô số trang để bấm: luôn có trang đầu, trang cuối, trang đang xem và hai trang hai bên; chỗ bị bỏ qua là "gap".
 * Ví dụ trang 6/12: 1 … 4 5 6 7 8 … 12.
 */
export function pageItems(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= pages) keep.add(p);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) out.push("gap");
    out.push(p);
  });
  return out;
}
