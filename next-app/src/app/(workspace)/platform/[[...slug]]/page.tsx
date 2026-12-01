"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";
import { PlatformTenantsView } from "@/features/platform/PlatformTenantsView";

const PLACEHOLDER_TITLES: Record<string, string> = {
  "platform-access": "Platform Access",
  "permission-access": "Permission Access",
  "template-defaults": "Template & Defaults",
  "templates-defaults": "Template & Defaults",
  "plans-entitlements": "Plans and Entitlements",
  "usage-analytics": "Usage & Analytics",
  "audit-log": "Audit log",
  "audit-logs": "Audit log",
  "support-access": "Support Access",
  "system-health": "System Health and Incidents",
};

export default function PlatformPage() {
  const params = useParams<{ slug?: string[] }>();
  const view = params?.slug?.[0] || "overview";

  if (view === "tenants") {
    return <PlatformTenantsView />;
  }
  if (PLACEHOLDER_TITLES[view]) {
    return <BlankTitledPage title={PLACEHOLDER_TITLES[view]} />;
  }
  return <BlankTitledPage title="Platform Dashboard" />;
}
