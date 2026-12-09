import { requireAnyPermission } from "@/lib/auth/session";
import { KOC_VIEW } from "@/lib/koc/actions";

// Khu KOL, KOC chạy dữ liệu thật (migration 20261209000100_creators.sql): danh sách, hồ sơ, mã giới thiệu. Booking,
// lịch đăng, hiệu quả hoàn vốn làm đợt sau nên bản thật chưa có các tab đó (bản demo tĩnh giữ nguyên).
export default async function KocLayout({ children }: LayoutProps<"/kol">) {
  await requireAnyPermission(KOC_VIEW);
  return <div className="mx-auto max-w-7xl space-y-4">{children}</div>;
}
