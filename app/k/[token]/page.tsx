import type { Metadata } from "next";

import { KocPortalPage } from "@/components/crm/koc/portal";
import { createAdminClient } from "@/lib/db/admin";
import { portalView } from "@/lib/koc/portal";
import { loadKocPortal } from "@/lib/koc/server";

export const metadata: Metadata = {
  title: "Đơn và hoa hồng · Showroom Đại Việt",
  robots: { index: false, follow: false },
  // Không gửi link (có mã) sang trang khác qua Referer.
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

// Trang riêng của KOL, KOC (23/12/2026): mở bằng mã khó đoán, không cần đăng nhập, dùng tới khi người quản lý thu hồi
// hoặc tạo link mới trên hồ sơ. Server dựng PortalView (lib/koc/portal.ts) nên trình duyệt chỉ nhận phần của đúng
// người này: tên khách như đã ghi, mã đơn, giai đoạn, tiền; không có ghi chú nội bộ, số điện thoại.
export default async function Page({ params }: PageProps<"/k/[token]">) {
  const { token } = await params;
  const found = await loadKocPortal(token);
  const view = found ? portalView(found.data, found.creator.id) : null;
  if (!found || !view) {
    return (
      <main className="flex flex-1 justify-center bg-surface-2 px-4 py-10">
        <article className="c-legal w-full max-w-2xl rounded-card border border-line bg-surface px-6 py-8">
          <h1>Link không còn dùng được</h1>
          <p>
            Link có thể đã sai hoặc đã được thu hồi. Anh chị nhắn người phụ trách ở showroom để nhận link mới.
          </p>
        </article>
      </main>
    );
  }
  const { data: room } = await createAdminClient()
    .from("showrooms")
    .select("name")
    .eq("id", found.showroomId)
    .maybeSingle();
  const now = new Date();
  return (
    <KocPortalPage
      view={view}
      showroom={room?.name ?? "Showroom Đại Việt"}
      updatedAt={now.toISOString()}
      today={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now)}
    />
  );
}
