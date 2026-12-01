"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { parseRouteFromPathname, type ProfileRouteContext } from "@/lib/routes";
import type { WorkspaceId } from "@/lib/types";
import { buildWorkspaceContext, getSidebarConfig } from "@/lib/workspace-config";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const ACTIVE_WORKSPACE_SESSION_KEY = "qrew_active_workspace";
const ACTIVE_CONTEXT_SESSION_KEY = "qrew_active_context";
const EMPTY_CONTEXT_JSON = "{}";

function subscribeNoop() {
  return () => {};
}

function getSessionWorkspaceClient(): WorkspaceId {
  try {
    return (window.sessionStorage.getItem(ACTIVE_WORKSPACE_SESSION_KEY) as WorkspaceId | null) || "platform";
  } catch {
    return "platform";
  }
}

function getSessionContextJsonClient(): string {
  try {
    return window.sessionStorage.getItem(ACTIVE_CONTEXT_SESSION_KEY) || EMPTY_CONTEXT_JSON;
  } catch {
    return EMPTY_CONTEXT_JSON;
  }
}

interface QueryState extends ProfileRouteContext {
  ws: string | null;
  tab: string | null;
}

function QueryParamReader({ onQuery }: { onQuery: (query: QueryState) => void }) {
  const searchParams = useSearchParams();
  const ws = searchParams.get("ws") || searchParams.get("workspace") || searchParams.get("from");
  const tab = searchParams.get("tab");
  const tenantId = searchParams.get("tenantId") || searchParams.get("id") || undefined;
  const officeId = searchParams.get("officeId") || undefined;
  const deptId = searchParams.get("deptId") || undefined;
  const userId = searchParams.get("userId") || searchParams.get("memberId") || undefined;

  useEffect(() => {
    onQuery({ ws, tab, tenantId, officeId, deptId, userId });
  }, [ws, tab, tenantId, officeId, deptId, userId, onQuery]);

  return null;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const { store, version } = useQrewStore();
  const { setShellFlags } = useTheme();
  const [mobileOpenedPath, setMobileOpenedPath] = useState<string | null>(null);
  const [queryState, setQueryState] = useState<QueryState>({ ws: null, tab: null });

  const mobileOpen = mobileOpenedPath === pathname;

  const fallbackWs = useSyncExternalStore(subscribeNoop, getSessionWorkspaceClient, () => "platform" as WorkspaceId);
  const fallbackContextJson = useSyncExternalStore(subscribeNoop, getSessionContextJsonClient, () => EMPTY_CONTEXT_JSON);

  const fallbackContext = useMemo<ProfileRouteContext>(() => {
    try {
      return JSON.parse(fallbackContextJson) as ProfileRouteContext;
    } catch {
      return {};
    }
  }, [fallbackContextJson]);

  const syntheticParams = useMemo(() => {
    const sp = new URLSearchParams();
    if (queryState.ws) sp.set("ws", queryState.ws);
    if (queryState.tab) sp.set("tab", queryState.tab);
    if (queryState.tenantId) sp.set("tenantId", queryState.tenantId);
    if (queryState.officeId) sp.set("officeId", queryState.officeId);
    if (queryState.deptId) sp.set("deptId", queryState.deptId);
    if (queryState.userId) sp.set("userId", queryState.userId);
    return sp;
  }, [queryState]);

  const parsed = useMemo(
    () => parseRouteFromPathname(pathname, syntheticParams, fallbackWs),
    [pathname, syntheticParams, fallbackWs]
  );

  const ctx = useMemo(() => {
    void version;
    return buildWorkspaceContext(store, parsed.workspace, parsed.view, {
      tenantId: parsed.tenantId ?? (parsed.isProfile ? fallbackContext.tenantId : undefined),
      officeId: parsed.officeId ?? (parsed.isProfile ? fallbackContext.officeId : undefined),
      deptId: parsed.deptId ?? (parsed.isProfile ? fallbackContext.deptId : undefined),
      userId: parsed.userId ?? (parsed.isProfile ? fallbackContext.userId : undefined),
    });
  }, [store, version, parsed, fallbackContext]);

  const sidebarConfig = useMemo(() => {
    void version;
    return getSidebarConfig(store, ctx);
  }, [store, version, ctx]);

  useEffect(() => {
    setShellFlags({
      workspace: parsed.workspace,
      isLandingMode: false,
      isProfileMode: parsed.isProfile,
    });
    if (
      parsed.workspace &&
      parsed.workspace !== "landing" &&
      parsed.workspace !== "tenant-landing" &&
      !parsed.isProfile
    ) {
      try {
        window.sessionStorage.setItem(ACTIVE_WORKSPACE_SESSION_KEY, parsed.workspace);
        window.sessionStorage.setItem(
          ACTIVE_CONTEXT_SESSION_KEY,
          JSON.stringify({
            tenantId: ctx.tenantId,
            officeId: ctx.officeId,
            deptId: ctx.deptId,
            userId: ctx.userId,
          })
        );
      } catch {}
    }
  }, [parsed.workspace, parsed.isProfile, ctx.tenantId, ctx.officeId, ctx.deptId, ctx.userId, setShellFlags]);

  const handleQuery = useCallback((next: QueryState) => {
    setQueryState((prev) =>
      prev.ws === next.ws &&
      prev.tab === next.tab &&
      prev.tenantId === next.tenantId &&
      prev.officeId === next.officeId &&
      prev.deptId === next.deptId &&
      prev.userId === next.userId
        ? prev
        : next
    );
  }, []);

  const closeMobile = useCallback(() => setMobileOpenedPath(null), []);
  const toggleMobile = useCallback(
    () => setMobileOpenedPath((prev) => (prev === pathname ? null : pathname)),
    [pathname]
  );

  return (
    <>
      <Suspense fallback={null}>
        <QueryParamReader onQuery={handleQuery} />
      </Suspense>
      <div className="app-shell">
        <Sidebar config={sidebarConfig} ctx={ctx} mobileOpen={mobileOpen} onCloseMobile={closeMobile} />
        <div
          className={`sidebar-backdrop${mobileOpen ? " active" : ""}`}
          id="sidebar-backdrop"
          aria-hidden="true"
          onClick={closeMobile}
        />
        <div className="main-wrapper">
          <Topbar
            ctx={ctx}
            isProfile={parsed.isProfile}
            profileTab={parsed.profileTab}
            onOpenMobileMenu={toggleMobile}
          />
          <main className="content-area" id="main-content" role="main">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
