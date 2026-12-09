"use client";

import { useState } from "react";

import { KocNav } from "@/components/crm/koc/nav";
import { KocProvider } from "@/components/crm/koc/provider";
import { useCrm } from "@/components/crm/store";
import { DemoPage } from "@/components/demo/demo-user";
import { CHANNEL_STATS } from "@/lib/demo/crm-data";
import { STAFF } from "@/lib/demo/data";
import { KOC_VIEW } from "@/lib/koc/actions";
import { KOC_DEMO_PRODUCTS, KOC_TODAY, kocSeed } from "@/lib/koc/data";

// Bản demo tĩnh: dữ liệu KOL, KOC mô phỏng giữ trong trình duyệt suốt phiên.
const STAFF_LIST = STAFF.map((s) => ({ id: s.id, name: s.fullName, active: true }));
const COMPARE = CHANNEL_STATS.filter(([, , cost]) => cost > 0).map(([name, , cost, orders, rev]) => ({
  name,
  costPerOrder: (cost * 1_000_000) / orders,
  roas: rev / cost,
}));

function DemoKoc({ children }: { children: React.ReactNode }) {
  const { who } = useCrm();
  const [seed] = useState(kocSeed);
  return (
    <KocProvider
      initial={seed}
      staff={STAFF_LIST}
      today={KOC_TODAY}
      now={`${KOC_TODAY}T02:00:00.000Z`}
      products={KOC_DEMO_PRODUCTS}
      readOnly={Boolean(who.readOnly)}
      compare={COMPARE}
    >
      {children}
    </KocProvider>
  );
}

export default function KocLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoPage anyOf={KOC_VIEW}>
      {() => (
        <DemoKoc>
          <div className="mx-auto max-w-7xl space-y-4">
            <KocNav />
            {children}
          </div>
        </DemoKoc>
      )}
    </DemoPage>
  );
}
