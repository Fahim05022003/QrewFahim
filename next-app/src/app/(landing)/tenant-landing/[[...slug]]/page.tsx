"use client";

import React, { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { RouteSuspenseFallback } from "@/components/shell/RouteSuspenseFallback";
import { TenantLandingView } from "@/features/landing/TenantLandingView";

function TenantLandingContent() {
  const params = useParams<{ slug?: string[] }>();
  const searchParams = useSearchParams();
  const tenantId = params?.slug?.[0] || searchParams.get("id") || undefined;
  return <TenantLandingView tenantId={tenantId} />;
}

export default function TenantLandingPage() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <TenantLandingContent />
    </Suspense>
  );
}
