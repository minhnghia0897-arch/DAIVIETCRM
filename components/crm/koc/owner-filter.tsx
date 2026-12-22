"use client";

import { useShell } from "../shell-context";
import { useKoc } from "./provider";

// Lọc KOL, KOC theo người phụ trách. Dùng chung cho Danh sách, Booking, Lịch đăng, Hiệu quả; chọn ở tab nào thì
// các tab khác cũng lọc theo người đó cho tới khi đổi lại.

const input = "rounded-control border border-line bg-surface px-2 py-1";

export function OwnerFilter({ className = "" }: { className?: string }) {
  const { data, staffName, owner, setOwner } = useKoc();
  const { userId } = useShell();

  const counts = new Map<string, number>();
  let none = 0;
  for (const c of data.creators) {
    if (c.ownerId) counts.set(c.ownerId, (counts.get(c.ownerId) ?? 0) + 1);
    else none += 1;
  }
  // Người đang chọn vừa bị chuyển hết KOL, KOC đi thì vẫn giữ trong danh sách để ô chọn không nhảy.
  if (owner !== "all" && owner !== "none" && !counts.has(owner)) counts.set(owner, 0);
  const people = [...counts.entries()]
    .map(([id, n]) => ({ id, n, name: staffName(id) }))
    .sort((a, b) =>
      a.id === userId
        ? -1
        : b.id === userId
          ? 1
          : a.name.localeCompare(b.name, "vi", { sensitivity: "base" }),
    );

  return (
    <select
      aria-label="Người phụ trách"
      className={`${input} ${className}`}
      value={owner}
      onChange={(e) => setOwner(e.target.value)}
    >
      <option value="all">Mọi người phụ trách</option>
      {people.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
          {p.id === userId ? " (tôi)" : ""}, {p.n} người
        </option>
      ))}
      {none || owner === "none" ? <option value="none">Chưa giao, {none} người</option> : null}
    </select>
  );
}
