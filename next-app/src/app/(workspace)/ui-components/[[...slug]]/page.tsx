"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BlankTitledPage } from "@/features/common/BlankTitledPage";
import { UiComponentsOverviewView } from "@/features/ui-components/UiComponentsOverviewView";
import { UiComponentsTableView } from "@/features/ui-components/UiComponentsTableView";

export default function UiComponentsPage() {
  const params = useParams<{ slug?: string[] }>();
  const view = params?.slug?.[0] || "overview";

  if (view === "overview") {
    return <UiComponentsOverviewView />;
  }
  if (view === "table") {
    return <UiComponentsTableView />;
  }
  return <BlankTitledPage title={view} />;
}
