import { KocNav } from "@/components/crm/koc/nav";
import { KocProvider } from "@/components/crm/koc/provider";
import { requireAnyPermission } from "@/lib/auth/session";
import { createClient } from "@/lib/db/server";
import { KOC_VIEW } from "@/lib/koc/actions";
import { kocForClient, loadKocRaw } from "@/lib/koc/server";

import { attachKocFile, kocAct, openKocFile, prepareKocUpload } from "./actions";

// Khu KOL, KOC chạy dữ liệu thật (09/12/2026): bắt đầu trống, thêm từ đầu; người phụ trách chọn trong nhân sự đang làm
// của showroom. Dữ liệu dựng từ nhật ký thao tác koc_events (lib/koc/server.ts), số điện thoại che theo quyền.
export default async function KocLayout({ children }: LayoutProps<"/kol">) {
  const user = await requireAnyPermission(KOC_VIEW);
  const supabase = await createClient();
  const [{ data }, { data: people }, { data: products }] = await Promise.all([
    loadKocRaw(user.showroomId),
    supabase.from("profiles").select("id, full_name, is_active").order("full_name"),
    supabase.from("products").select("name").is("deleted_at", null).eq("status", "active").order("name"),
  ]);
  const now = new Date();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);

  return (
    <KocProvider
      initial={kocForClient(data, user)}
      staff={(people ?? []).map((p) => ({ id: p.id, name: p.full_name, active: p.is_active }))}
      today={today}
      now={now.toISOString()}
      products={[...new Set((products ?? []).map((p) => p.name))]}
      readOnly={Boolean(user.viewAs)}
      server={{
        act: kocAct,
        prepareUpload: prepareKocUpload,
        attachFile: attachKocFile,
        openFile: openKocFile,
      }}
    >
      <div className="mx-auto max-w-7xl space-y-4">
        <KocNav />
        {children}
      </div>
    </KocProvider>
  );
}
