import type { Metadata } from "next";

import { KocLiveList } from "@/components/crm/koc/live-list";
import { requireAnyPermission } from "@/lib/auth/session";
import { createClient } from "@/lib/db/server";
import { KOC_MANAGE, KOC_VIEW } from "@/lib/koc/actions";
import { loadCreators, loadKocOptions } from "@/lib/koc/live-server";

import { deleteCreator, saveCreator } from "./actions";

export const metadata: Metadata = { title: "KOL, KOC · Đại Việt CRM" };

export default async function Page() {
  const user = await requireAnyPermission(KOC_VIEW);
  const supabase = await createClient();
  const [rows, options] = await Promise.all([loadCreators(supabase), loadKocOptions(supabase)]);
  return (
    <KocLiveList
      rows={rows}
      options={options}
      canManage={user.permissions.has(KOC_MANAGE) && !user.viewAs}
      actions={{ saveCreator, deleteCreator }}
    />
  );
}
