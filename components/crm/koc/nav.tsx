"use client";

import { DemoBadge } from "@/components/record";
import { FilterTabs } from "@/components/filter-tabs";

import { useKoc } from "./provider";

// Tab con của khu KOL, KOC. Bản demo gắn nhãn dữ liệu mô phỏng; bản thật chạy dữ liệu trong database.
export function KocNav() {
  const { live } = useKoc();
  return (
    <FilterTabs
      label="KOL, KOC"
      tabs={[
        { href: "/kol", label: "Danh sách", exact: true },
        { href: "/kol/bookings", label: "Booking" },
        { href: "/kol/calendar", label: "Lịch đăng" },
        { href: "/kol/performance", label: "Hiệu quả" },
      ]}
    >
      {live ? null : (
        <span className="hidden sm:inline">
          <DemoBadge />
        </span>
      )}
    </FilterTabs>
  );
}
