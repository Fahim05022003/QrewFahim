"use client";

import React, { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { RouteSuspenseFallback } from "@/components/shell/RouteSuspenseFallback";
import { MemberView } from "@/features/member/MemberView";

function MemberContent() {
  const params = useParams<{ slug?: string[] }>();
  const searchParams = useSearchParams();
  const slug = params?.slug || [];
  const userId =
    slug[0] && slug[0] !== "overview" ? slug[0] : searchParams.get("userId") || searchParams.get("memberId") || undefined;
  return <MemberView userId={userId} />;
}

export default function MemberPage() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <MemberContent />
    </Suspense>
  );
}
