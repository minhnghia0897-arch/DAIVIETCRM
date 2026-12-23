import { KocPortalPage } from "@/components/crm/koc/portal";
import { KOC_TODAY, kocSeed } from "@/lib/koc/data";
import { DEMO_PORTAL_VERSIONS, demoPortalToken, portalView } from "@/lib/koc/portal";

export const dynamicParams = false;

// Bản demo tĩnh: dựng sẵn trang riêng cho mỗi người mẫu theo mã cố định của từng lần tạo link (lib/koc/portal.ts),
// số liệu lấy từ dữ liệu mô phỏng gốc (đơn ghi thêm trong phiên demo không có ở đây).
const tokens = () =>
  kocSeed().creators.flatMap((c) =>
    Array.from({ length: DEMO_PORTAL_VERSIONS }, (_, i) => ({
      id: c.id,
      token: demoPortalToken(c.id, i + 1),
    })),
  );

export function generateStaticParams() {
  return tokens().map(({ token }) => ({ token }));
}

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = tokens().find((t) => t.token === token)?.id;
  const view = id ? portalView(kocSeed(), id) : null;
  if (!view) return null;
  return (
    <KocPortalPage
      view={view}
      showroom="Showroom Đại Việt Quận 4"
      updatedAt="2026-10-04T02:30:00.000Z"
      today={KOC_TODAY}
    />
  );
}
