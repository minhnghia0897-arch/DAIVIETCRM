import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { KocLiveProfile, type CreatorLead } from "@/components/crm/koc/live-profile";
import { requireAnyPermission } from "@/lib/auth/session";
import { createClient } from "@/lib/db/server";
import { KOC_MANAGE, KOC_VIEW } from "@/lib/koc/actions";
import { loadCreators, loadKocOptions } from "@/lib/koc/live-server";

import { deleteCreator, saveCreator } from "../actions";

export const metadata: Metadata = { title: "Hồ sơ KOL, KOC · Đại Việt CRM" };

// Lead quy về người này đọc qua RLS của lead: người xem chỉ thấy lead mình được xem.
export default async function Page({ params }: PageProps<"/kol/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const user = await requireAnyPermission(KOC_VIEW);
  const supabase = await createClient();
  const canSeeLeads = user.permissions.has("lead.view_all") || user.permissions.has("lead.view_own");
  const [rows, options, leadRes] = await Promise.all([
    loadCreators(supabase),
    loadKocOptions(supabase),
    canSeeLeads
      ? supabase
          .from("leads")
          .select(
            "id, stage, created_at, buyer:contacts!leads_contact_id_fkey(full_name), owner:profiles!leads_assigned_to_fkey(full_name)",
          )
          .eq("creator_id", id)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(200)
      : null,
  ]);
  const creator = rows.find((r) => r.id === id);
  if (!creator) notFound();
  const leads: CreatorLead[] | null = leadRes
    ? (leadRes.data ?? []).map((l) => ({
        id: l.id,
        name: l.buyer?.full_name ?? "Chưa có tên",
        stage: l.stage,
        ownerName: l.owner?.full_name ?? null,
        createdAt: l.created_at,
      }))
    : null;
  return (
    <KocLiveProfile
      creator={creator}
      rows={rows}
      options={options}
      canManage={user.permissions.has(KOC_MANAGE) && !user.viewAs}
      leads={leads}
      actions={{ saveCreator, deleteCreator }}
    />
  );
}
