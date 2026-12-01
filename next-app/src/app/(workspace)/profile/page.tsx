"use client";

import React, { Suspense } from "react";
import { RouteSuspenseFallback } from "@/components/shell/RouteSuspenseFallback";
import { ProfileView } from "@/features/profile/ProfileView";

export default function ProfilePage() {
  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <ProfileView />
    </Suspense>
  );
}
