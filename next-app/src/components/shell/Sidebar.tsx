"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QrewIcon } from "@/components/ui/Icons";
import type { SidebarConfig, WorkspaceContext } from "@/lib/workspace-config";

const COLLAPSED_KEY = "qrew_sidebar_collapsed";
const WIDTH_KEY = "qrew_sidebar_width";

function subscribeNoop() {
  return () => {};
}

function getCollapsedClient(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

export function Sidebar({
  config,
  ctx,
  mobileOpen,
  onCloseMobile,
}: {
  config: SidebarConfig;
  ctx: WorkspaceContext;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const router = useRouter();
  const initialCollapsed = useSyncExternalStore(subscribeNoop, getCollapsedClient, () => false);
  const [collapsedOverride, setCollapsedOverride] = useState<boolean | null>(null);
  const collapsed = collapsedOverride !== null ? collapsedOverride : initialCollapsed;
  const sidebarRef = useRef<HTMLElement | null>(null);
  const resizerRef = useRef<HTMLDivElement | null>(null);
  const [isResizing, setIsResizing] = useState(false);

  const setCollapsed = useCallback((updater: boolean | ((prev: boolean) => boolean)) => {
    setCollapsedOverride((prev) => {
      const current = prev !== null ? prev : getCollapsedClient();
      const next = typeof updater === "function" ? updater(current) : updater;
      try {
        window.localStorage.setItem(COLLAPSED_KEY, String(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, [setCollapsed]);

  useEffect(() => {
    try {
      const savedW = parseInt(window.localStorage.getItem(WIDTH_KEY) || "", 10);
      if (savedW >= 180 && savedW <= 500) {
        document.documentElement.style.setProperty("--sidebar-width", `${savedW}px`);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  const handleResizerMouseDown = (e: React.MouseEvent) => {
    if (collapsed) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarRef.current ? sidebarRef.current.getBoundingClientRect().width : 256;
    setIsResizing(true);
    document.body.classList.add("is-resizing");

    const onMouseMove = (moveEv: MouseEvent) => {
      let newWidth = startWidth + (moveEv.clientX - startX);
      if (newWidth < 180) newWidth = 180;
      else if (newWidth > 500) newWidth = 500;
      document.documentElement.style.setProperty("--sidebar-width", `${newWidth}px`);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.body.classList.remove("is-resizing");
      const currentWidth = sidebarRef.current ? sidebarRef.current.getBoundingClientRect().width : 256;
      if (currentWidth >= 180 && currentWidth <= 500) {
        try {
          window.localStorage.setItem(WIDTH_KEY, String(Math.round(currentWidth)));
        } catch {}
      }
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const handleResizerDoubleClick = () => {
    document.documentElement.style.setProperty("--sidebar-width", "256px");
    try {
      window.localStorage.setItem(WIDTH_KEY, "256");
    } catch {}
  };

  const handleBrandClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (collapsed) {
      toggleSidebar();
      return;
    }
    if (config.brandHome === "platform") {
      router.push("/");
    } else {
      router.push(`/tenant-landing/${ctx.tenantId || "ten_sst"}`);
    }
  };

  const toggleLabel = collapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)";

  return (
    <aside
      ref={sidebarRef}
      className={`sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}
      id="sidebar"
    >
      <div className="sidebar-header" id="sidebar-header">
        <div
          className="brand-wrapper"
          id="brand-wrapper"
          title={collapsed ? "Expand sidebar (Ctrl+B)" : config.brandTitle}
          data-tooltip={collapsed ? "Expand sidebar (Ctrl+B)" : undefined}
          onClick={handleBrandClick}
        >
          <div className="brand-logo" id="sidebar-brand-logo" style={{ backgroundColor: config.logoBg }}>
            {config.logoText}
          </div>
          <div className="brand-info" id="sidebar-brand-info">
            <span className="brand-name" id="sidebar-brand-name">
              {config.brandName}
            </span>
            <span className="brand-badge" id="sidebar-brand-badge">
              {config.brandBadge}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-toggle-btn"
          id="sidebar-toggle-btn"
          title={toggleLabel}
          aria-label={toggleLabel}
          data-tooltip={toggleLabel}
          onClick={(e) => {
            e.stopPropagation();
            toggleSidebar();
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <line x1="9" x2="9" y1="3" y2="21" />
            <path d="m14 9-3 3 3 3" />
          </svg>
        </button>
      </div>

      {/* Context Selector */}
      <div
        className="sidebar-context-picker"
        id="sidebar-context-picker"
        style={{ display: config.picker ? "flex" : "none" }}
      >
        {config.picker ? (
          <>
            {config.picker.label ? (
              <span className="sidebar-context-label" id="sidebar-context-label" style={{ display: "block" }}>
                {config.picker.label}
              </span>
            ) : null}
            <select
              className="sidebar-context-select"
              id="sidebar-context-select"
              aria-label="Switch organization or branch"
              value={config.picker.value}
              onChange={(e) => {
                const href = config.picker?.buildHref(e.target.value);
                if (href) router.push(href);
              }}
            >
              {config.picker.options.length > 0 ? (
                config.picker.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))
              ) : (
                <option disabled>No offices created</option>
              )}
            </select>
          </>
        ) : null}
      </div>

      <nav className="sidebar-nav" id="sidebar-nav">
        <div className="nav-section">
          {config.navItems.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore ? <div className="nav-divider" /> : null}
              <Link
                href={item.href}
                className={`nav-item${item.active ? " active" : ""}`}
                title={item.label}
                data-tooltip={item.label}
                aria-label={item.label}
                onClick={onCloseMobile}
              >
                <span className="nav-icon">
                  <QrewIcon name={item.icon} />
                </span>
                <span className="nav-label">{item.label}</span>
              </Link>
            </React.Fragment>
          ))}
        </div>
      </nav>

      <div
        className="sidebar-footer"
        id="sidebar-footer"
        style={{ display: config.footerLink ? "flex" : "none" }}
      >
        {config.footerLink ? (
          <Link
            href={config.footerLink.href}
            className="footer-action-link"
            title={config.footerLink.tooltip}
            data-tooltip={config.footerLink.tooltip}
            onClick={onCloseMobile}
          >
            <span className="footer-action-icon">
              <QrewIcon name={config.footerLink.icon} />
            </span>
            <span className="footer-action-label">{config.footerLink.label}</span>
          </Link>
        ) : null}
      </div>

      <div
        ref={resizerRef}
        className={`sidebar-resizer${isResizing ? " resizing" : ""}`}
        id="sidebar-resizer"
        title="Drag to resize sidebar (double-click to reset)"
        onMouseDown={handleResizerMouseDown}
        onDoubleClick={handleResizerDoubleClick}
      />
    </aside>
  );
}
