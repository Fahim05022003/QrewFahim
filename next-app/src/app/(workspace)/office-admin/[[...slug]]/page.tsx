"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";

const ADMIN_VIEWS = new Set(["overview", "invoice", "staffs-management", "staff"]);

export default function OfficeAdminPage() {
  const params = useParams<{ slug?: string[] }>();
  const slug = params?.slug || [];
  const view = slug[0] && ADMIN_VIEWS.has(slug[0]) ? slug[0] : slug[2] || "overview";

  switch (view) {
    case "invoice":
      return <BlankTitledPage title="Invoice" />;
    case "staffs-management":
    case "staff":
      return <BlankTitledPage title="Staffs Management" />;
    case "overview":
    default:
      return <BlankTitledPage title="Overview" />;
  }
}
