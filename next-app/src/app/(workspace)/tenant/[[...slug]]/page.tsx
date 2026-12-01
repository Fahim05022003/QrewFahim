"use client";

import React, { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { RouteSuspenseFallback } from "@/components/shell/RouteSuspenseFallback";
import { TenantMembersView } from "@/features/tenant/TenantMembersView";
import { TenantOfficesView } from "@/features/tenant/TenantOfficesView";
import { TenantOverviewView } from "@/features/tenant/TenantOverviewView";
import { TenantRolesView } from "@/features/tenant/TenantRolesView";
import { TenantSettingsView } from "@/features/tenant/TenantSettingsView";

const TENANT_VIEWS = new Set(["overview", "offices", "members", "roles", "settings"]);

function TenantContent() {
  const params = useParams<{ slug?: string[] }>();
  const searchParams = useSearchParams();
  const slug = params?.slug || [];

  let tenantId = searchParams.get("id") || searchParams.get("tenantId") || undefined;
  let view = "overview";

  if (slug[0]) {
    if (TENANT_VIEWS.has(slug[0])) {
      view = slug[0];
    } else {
      tenantId = slug[0];
      view = slug[1] || "overview";
    }
  }

  switch (view) {
    case "offices":
      return <TenantOfficesView tenantId={tenantId} />;
    case "members":
      return <TenantMembersView tenantId={tenantId} />;
    case "roles":
      return <TenantRolesView tenantId={tenantId} />;
    case "settings":
      return <TenantSettingsView tenantId={tenantId} />;
    case "overview":
    default:
      return <TenantOverviewView tenantId={tenantId} />;
  }
}

export default function TenantPage() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <TenantContent />
    </Suspense>
  );
}
