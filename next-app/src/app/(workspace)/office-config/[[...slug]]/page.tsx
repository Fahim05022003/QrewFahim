"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";

const CONFIG_VIEWS = new Set(["invoice-templates", "roles-permissions", "roles", "customize-fields", "plans-entitlements", "plans"]);

export default function OfficeConfigPage() {
  const params = useParams<{ slug?: string[] }>();
  const slug = params?.slug || [];
  const view = slug[0] && CONFIG_VIEWS.has(slug[0]) ? slug[0] : slug[2] || "invoice-templates";

  switch (view) {
    case "roles-permissions":
    case "roles":
      return <BlankTitledPage title="Roles and Permissions" />;
    case "customize-fields":
      return <BlankTitledPage title="Customize fields" />;
    case "plans-entitlements":
    case "plans":
      return <BlankTitledPage title="Plans and Entitlement" />;
    case "invoice-templates":
    default:
      return <BlankTitledPage title="Invoice Templates" />;
  }
}
