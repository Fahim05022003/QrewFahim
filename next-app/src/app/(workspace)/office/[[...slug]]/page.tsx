"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";

const OFFICE_VIEWS = new Set(["dashboard", "overview", "clients", "files", "financials", "staffs", "staff"]);

export default function OfficePage() {
  const params = useParams<{ slug?: string[] }>();
  const slug = params?.slug || [];
  const view = slug[0] && OFFICE_VIEWS.has(slug[0]) ? slug[0] : slug[2] || "dashboard";

  switch (view) {
    case "clients":
      return <BlankTitledPage title="Clients" />;
    case "files":
      return <BlankTitledPage title="Files" />;
    case "financials":
      return <BlankTitledPage title="Financials" />;
    case "staffs":
    case "staff":
      return <BlankTitledPage title="Staffs" />;
    case "dashboard":
    case "overview":
    default:
      return <BlankTitledPage title="Dashboard" />;
  }
}
