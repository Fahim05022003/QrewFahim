"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { getDomainBadge, getPanelUserInfo, type WorkspaceContext } from "@/lib/workspace-config";

export function Topbar({
  ctx,
  isProfile,
  profileTab,
  onOpenMobileMenu,
}: {
  ctx: WorkspaceContext;
  isProfile: boolean;
  profileTab: string;
  onOpenMobileMenu: () => void;
}) {
  const router = useRouter();
  const { store, panelOverrides } = useQrewStore();
  const { confirmDialog, showToast } = useUiFeedback();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const badge = getDomainBadge(store, ctx, isProfile, profileTab);
  const user = getPanelUserInfo(store, ctx.workspace, ctx, panelOverrides);
  const recentLogs = store.getAuditLogs().slice(0, 5);

  const ws = ctx.workspace;
  const showPlatformBtn =
    !isProfile &&
    (ws === "tenant" ||
      ws === "office" ||
      ws === "office-admin" ||
      ws === "office-config" ||
      ws === "ui-components" ||
      ws === "department" ||
      ws === "member");

  useEffect(() => {
    const onDocClick = () => {
      setNotifOpen(false);
      setProfileMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const navigateToProfile = () => {
    setProfileMenuOpen(false);
    const sp = new URLSearchParams();
    sp.set("ws", ws);
    if (ctx.tenantId) sp.set("tenantId", ctx.tenantId);
    if (ctx.officeId) sp.set("officeId", ctx.officeId);
    if (ctx.deptId) sp.set("deptId", ctx.deptId);
    if (ctx.userId) sp.set("userId", ctx.userId);
    router.push(`/profile?${sp.toString()}`);
  };

  const handleLogout = () => {
    setProfileMenuOpen(false);
    confirmDialog({
      title: "Log Out",
      message: "Are you sure you want to log out of your Qrew session?",
      confirmText: "Log Out",
      confirmClass: "btn-danger",
      onConfirm: () => {
        showToast("You have been logged out successfully.", "info");
        router.push("/");
      },
    });
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          id="mobile-menu-btn"
          aria-label="Open sidebar menu"
          onClick={onOpenMobileMenu}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>

        <div className="topbar-profile-brand" id="topbar-profile-brand">
          <div
            className="brand-logo"
            style={{
              width: "28px",
              height: "28px",
              fontSize: "13px",
              borderRadius: "6px",
              background: "var(--panel-accent, var(--color-accent))",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
            }}
          >
            Q
          </div>
          <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--color-text-primary)" }}>Qrew</span>
        </div>

        <Link
          href="/"
          className="topbar-platform-btn"
          id="topbar-platform-btn"
          title="Back to Qrew Platform"
          style={{ display: showPlatformBtn ? "inline-flex" : "none" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span>Qrew Platform</span>
        </Link>
      </div>

      <div className="topbar-center" id="topbar-center">
        <div className="topbar-domain-badge">
          <span className="topbar-domain-dot" style={{ backgroundColor: badge.dotColor }} />
          <span id="topbar-domain-text">{badge.text}</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn"
            id="notifications-trigger"
            title="Recent Activity Notifications"
            aria-label="Notifications"
            onClick={(e) => {
              e.stopPropagation();
              setNotifOpen((prev) => !prev);
              setProfileMenuOpen(false);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="notification-badge" />
          </button>

          <div
            className={`notifications-popover${notifOpen ? " show" : ""}`}
            id="notifications-popover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="notifications-header">
              <span className="notifications-title">System Activities</span>
              <span style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>Recent Events</span>
            </div>
            <div className="notifications-list" id="notifications-list">
              {recentLogs.map((l) => (
                <div key={l.id} className="notification-item">
                  <div className="notification-desc">
                    <strong>{l.actor}</strong>: {l.description}
                  </div>
                  <div className="notification-time">{l.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="user-profile-menu">
          <button
            type="button"
            className="user-profile-trigger"
            id="user-profile-trigger"
            aria-haspopup="true"
            onClick={(e) => {
              e.stopPropagation();
              setProfileMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
          >
            <div
              className="user-avatar"
              id="topbar-user-avatar"
              style={{ backgroundColor: user.avatarBg || "var(--color-dark)" }}
            >
              {user.avatar || user.name.charAt(0).toUpperCase()}
            </div>
            <div className="user-meta">
              <span className="user-name" id="topbar-user-name">
                {user.name}
              </span>
              <span className="user-role-tag" id="topbar-user-role">
                {user.role}
              </span>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--color-text-muted)" }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <div
            className={`dropdown-menu${profileMenuOpen ? " show" : ""}`}
            id="user-dropdown-menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="dropdown-header"
              id="dropdown-header-btn"
              style={{ cursor: "pointer" }}
              title="Click to edit profile"
              onClick={navigateToProfile}
            >
              <div className="dropdown-user-title" id="dropdown-user-title">
                {user.name}
              </div>
              <div className="dropdown-user-email" id="dropdown-user-email">
                {user.email}
              </div>
              <div
                className="dropdown-user-role"
                id="dropdown-user-role"
                style={{ fontSize: "11px", color: "var(--panel-accent, var(--color-accent))", fontWeight: 600, marginTop: "2px" }}
              >
                {user.role}
              </div>
            </div>
            <div className="dropdown-item" id="action-my-profile" onClick={navigateToProfile}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              My Profile
            </div>
            <div className="dropdown-item danger" id="action-logout" onClick={handleLogout}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" x2="9" y1="12" y2="12" />
              </svg>
              Logout
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
