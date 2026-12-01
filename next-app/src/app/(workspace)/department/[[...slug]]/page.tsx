"use client";

import React, { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { RouteSuspenseFallback } from "@/components/shell/RouteSuspenseFallback";
import { DepartmentView } from "@/features/department/DepartmentView";

const DEPT_VIEWS = new Set(["overview", "members", "queue"]);

function DepartmentContent() {
  const params = useParams<{ slug?: string[] }>();
  const searchParams = useSearchParams();
  const slug = params?.slug || [];
  const deptId =
    slug[0] && !DEPT_VIEWS.has(slug[0]) ? slug[0] : searchParams.get("deptId") || undefined;
  return <DepartmentView deptId={deptId} />;
}

export default function DepartmentPage() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <DepartmentContent />
    </Suspense>
  );
}
