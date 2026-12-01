"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";

export default function SuperAdminPage() {
  const params = useParams<{ slug?: string[] }>();
  const view = params?.slug?.[0] || "permission-catalog";

  if (view === "platform-settings" || view === "platform-setting") {
    return <BlankTitledPage title="Platform Settings" />;
  }
  return <BlankTitledPage title="Permission Catalog" />;
}
