"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { QrewIcon } from "@/components/ui/Icons";
import { parseRouteFromPathname } from "@/lib/routes";
import { buildWorkspaceContext, getPanelUserInfo } from "@/lib/workspace-config";

const AVATAR_SWATCHES = [
  { color: "#9E5334", title: "Terracotta" },
  { color: "#713B2B", title: "Mahogany" },
  { color: "#B77942", title: "Warm Ochre" },
  { color: "#65734B", title: "Olive Forest" },
  { color: "#26201D", title: "Dark Espresso" },
];

const ACCENT_SWATCHES = [
  { color: "#9E5334", label: "Terracotta", title: "Terracotta (Default)" },
  { color: "#713B2B", label: "Mahogany", title: "Mahogany" },
  { color: "#B77942", label: "Ochre", title: "Warm Ochre" },
  { color: "#536B46", label: "Forest", title: "Forest Green" },
  { color: "#26201D", label: "Espresso", title: "Espresso" },
];

export function ProfileView() {
  const pathname = usePathname() || "/profile";
  const searchParams = useSearchParams();
  const router = useRouter();
  const { store, mutate, panelOverrides, setPanelUserOverride } = useQrewStore();
  const { theme, accent, density, activeWorkspace, setTheme, setAccent, setDensity } = useTheme();
  const { showToast } = useUiFeedback();

  const parsed = useMemo(() => parseRouteFromPathname(pathname, searchParams, activeWorkspace), [pathname, searchParams, activeWorkspace]);
  const currentTab = parsed.profileTab;
  const ctx = useMemo(
    () =>
      buildWorkspaceContext(store, parsed.workspace, "profile", {
        tenantId: parsed.tenantId,
        officeId: parsed.officeId,
        deptId: parsed.deptId,
        userId: parsed.userId,
      }),
    [store, parsed]
  );

  const user = getPanelUserInfo(store, parsed.workspace, ctx, panelOverrides);
  const [selectedAvatarBg, setSelectedAvatarBg] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState(user.name);
  const [emailInput, setEmailInput] = useState(user.email);
  const [phoneInput, setPhoneInput] = useState(user.phone || "+880 1712-345678");
  const [titleInput, setTitleInput] = useState(user.role);
  const [bioInput, setBioInput] = useState(
    user.bio || "Managing platform infrastructure, multi-tenant organizations, and system permissions."
  );

  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const avatarBg = selectedAvatarBg || user.avatarBg || "var(--panel-accent, #9E5334)";

  const ws = parsed.workspace || "platform";
  let backHref = "/platform/overview";
  let workspaceTitle = "Platform Admin";

  if (ws === "super-admin") {
    backHref = "/super-admin/permission-catalog";
    workspaceTitle = "Super Admin";
  } else if (ws === "tenant") {
    backHref = `/tenant/overview?id=${ctx.tenantId || "ten_sst"}`;
    workspaceTitle = "Tenant Panel";
  } else if (ws === "office") {
    backHref = `/office/dashboard?tenantId=${ctx.tenantId || "ten_sst"}&officeId=${ctx.officeId || "off_ctg_port"}`;
    workspaceTitle = "Office Workspace";
  } else if (ws === "office-admin") {
    backHref = `/office-admin/overview?tenantId=${ctx.tenantId || "ten_sst"}&officeId=${ctx.officeId || "off_ctg_port"}`;
    workspaceTitle = "Office Admin";
  } else if (ws === "office-config") {
    backHref = `/office-config/invoice-templates?tenantId=${ctx.tenantId || "ten_sst"}&officeId=${ctx.officeId || "off_ctg_port"}`;
    workspaceTitle = "Office Config";
  } else if (ws === "ui-components") {
    backHref = "/ui-components/overview";
    workspaceTitle = "UI Components";
  } else if (ws === "department") {
    backHref = `/department/overview?deptId=${ctx.deptId || "dept_ctg_ops"}`;
    workspaceTitle = "Department";
  } else if (ws === "member") {
    backHref = `/member/overview?userId=${ctx.userId || "usr_nusrat"}`;
    workspaceTitle = "Member Workspace";
  }

  const switchProfileTab = (tab: "profile" | "appearance" | "security") => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("tab", tab);
    router.push(`/profile?${sp.toString()}`);
  };

  return (
    <div className="settings-container">
      <div className="page-header settings-header">
        <div className="page-title-group">
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Manage personal profile details, appearance preferences, and account security.</p>
        </div>
        <div className="page-actions">
          <Link href={backHref} className="btn btn-secondary btn-sm" id="btn-back-to-ws">
            <QrewIcon name="chevronLeft" /> Back to {workspaceTitle}
          </Link>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-sidebar" aria-label="Settings Sub Navigation">
          <div className="settings-user-pill-top">
            <div className="avatar-sm" style={{ backgroundColor: avatarBg }}>
              {user.avatar || user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name}
              </div>
              <div style={{ fontSize: "11px", color: "var(--color-text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.role}
              </div>
            </div>
          </div>

          <div className="nav-divider" style={{ margin: "8px 4px 10px" }} />

          <button type="button" className={`settings-tab-btn${currentTab === "profile" ? " active" : ""}`} onClick={() => switchProfileTab("profile")}>
            <span className="tab-icon">
              <QrewIcon name="users" />
            </span>
            <span>Profile</span>
          </button>
          <button type="button" className={`settings-tab-btn${currentTab === "appearance" ? " active" : ""}`} onClick={() => switchProfileTab("appearance")}>
            <span className="tab-icon">
              <QrewIcon name="layers" />
            </span>
            <span>Appearance</span>
          </button>
          <button type="button" className={`settings-tab-btn${currentTab === "security" ? " active" : ""}`} onClick={() => switchProfileTab("security")}>
            <span className="tab-icon">
              <QrewIcon name="shield" />
            </span>
            <span>Security</span>
          </button>
        </nav>

        <div className="settings-content-card" id="settings-tab-content">
          {currentTab === "appearance" ? (
            <>
              <div className="settings-card-header">
                <h2 className="settings-card-title">Appearance &amp; Display</h2>
              </div>
              <div className="settings-card-body">
                <div>
                  <label className="form-label" style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px", display: "block" }}>
                    Theme
                  </label>
                  <div className="appearance-theme-grid">
                    {(["light", "dark", "system"] as const).map((t) => (
                      <div
                        key={t}
                        className={`appearance-theme-card${theme === t ? " active" : ""}`}
                        onClick={() => {
                          setTheme(t);
                          showToast(`Theme switched to ${t.charAt(0).toUpperCase() + t.slice(1)}.`, "info");
                        }}
                      >
                        {t === "system" ? (
                          <div className="theme-preview-box preview-system">
                            <div className="mock-half mock-light-half">
                              <div className="mock-topbar" />
                              <div className="mock-body">
                                <div className="mock-sidebar" />
                                <div className="mock-content">
                                  <div className="mock-line" style={{ width: "70%" }} />
                                </div>
                              </div>
                            </div>
                            <div className="mock-half mock-dark-half">
                              <div className="mock-topbar" />
                              <div className="mock-body">
                                <div className="mock-sidebar" />
                                <div className="mock-content">
                                  <div className="mock-line" style={{ width: "70%" }} />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className={`theme-preview-box ${t === "dark" ? "preview-dark" : "preview-light"}`}>
                            <div className="mock-topbar" />
                            <div className="mock-body">
                              <div className="mock-sidebar" />
                              <div className="mock-content">
                                <div className="mock-line" style={{ width: "65%" }} />
                                <div className="mock-line" style={{ width: "90%" }} />
                                <div className="mock-line" style={{ width: "45%" }} />
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="theme-card-footer">
                          <span className="theme-name">{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                          <span className="theme-radio-dot" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="settings-section-divider" />

                <div>
                  <label className="form-label" style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px", display: "block" }}>
                    Accent Color
                  </label>
                  <div className="accent-swatch-row">
                    {ACCENT_SWATCHES.map((sw) => {
                      const activeAccent = accent || "#9E5334";
                      return (
                        <button
                          key={sw.color}
                          type="button"
                          className={`accent-swatch-item${activeAccent === sw.color ? " active" : ""}`}
                          title={sw.title}
                          onClick={() => {
                            setAccent(sw.color);
                            showToast(`Accent color updated to ${sw.label}.`, "info");
                          }}
                        >
                          <span className="swatch-circle" style={{ background: sw.color }} />
                          <span className="swatch-label">{sw.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="settings-section-divider" />

                <div>
                  <label className="form-label" style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px", display: "block" }}>
                    Interface Density
                  </label>
                  <div className="density-segmented-group">
                    <button
                      type="button"
                      className={`density-seg-btn${density === "comfortable" ? " active" : ""}`}
                      onClick={() => {
                        setDensity("comfortable");
                        showToast("Density set to Comfortable.", "info");
                      }}
                    >
                      <span className="density-icon">
                        <QrewIcon name="layers" />
                      </span>
                      <span>Comfortable</span>
                    </button>
                    <button
                      type="button"
                      className={`density-seg-btn${density === "compact" ? " active" : ""}`}
                      onClick={() => {
                        setDensity("compact");
                        showToast("Density set to Compact.", "info");
                      }}
                    >
                      <span className="density-icon">
                        <QrewIcon name="table" />
                      </span>
                      <span>Compact</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    id="btn-save-appearance"
                    onClick={() => showToast("Appearance preferences saved successfully!", "success")}
                  >
                    <QrewIcon name="check" /> Save Preferences
                  </button>
                </div>
              </div>
            </>
          ) : currentTab === "security" ? (
            <>
              <div className="settings-card-header">
                <h2 className="settings-card-title">Security &amp; Authentication</h2>
              </div>
              <div className="settings-card-body">
                <div>
                  <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "4px" }}>
                    Change Password
                  </h3>
                  <p style={{ fontSize: "12.5px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
                    Ensure your account uses a secure password with at least 8 characters.
                  </p>

                  <form
                    id="security-password-form"
                    style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "480px" }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!curPwd || !newPwd || !confirmPwd) {
                        alert("Please fill out all password fields.");
                        return;
                      }
                      if (newPwd !== confirmPwd) {
                        alert("New password and confirmation do not match.");
                        return;
                      }
                      if (newPwd.length < 8) {
                        alert("New password must be at least 8 characters long.");
                        return;
                      }
                      setCurPwd("");
                      setNewPwd("");
                      setConfirmPwd("");
                      showToast("Password updated successfully!", "success");
                    }}
                  >
                    <div className="form-group">
                      <label className="form-label">
                        Current Password <span className="required">*</span>
                      </label>
                      <input
                        type="password"
                        className="form-input"
                        id="sec-current-pwd"
                        placeholder="••••••••••••"
                        value={curPwd}
                        onChange={(e) => setCurPwd(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        New Password <span className="required">*</span>
                      </label>
                      <input
                        type="password"
                        className="form-input"
                        id="sec-new-pwd"
                        placeholder="Enter new password"
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        Confirm New Password <span className="required">*</span>
                      </label>
                      <input
                        type="password"
                        className="form-input"
                        id="sec-confirm-pwd"
                        placeholder="Confirm new password"
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <button type="submit" className="btn btn-primary" id="btn-update-password">
                        Update Password
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="settings-card-header">
                <h2 className="settings-card-title">Profile Settings</h2>
              </div>
              <div className="settings-card-body">
                <div className="avatar-preview-wrap">
                  <div className="avatar-large" id="profile-avatar-preview" style={{ backgroundColor: avatarBg }}>
                    {user.avatar || user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-text-primary)", margin: 0 }}>{user.name}</h3>
                    <div style={{ marginTop: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span
                        className="badge"
                        style={{
                          background: "var(--color-surface)",
                          color: "var(--panel-accent)",
                          border: "1px solid var(--color-border)",
                          fontSize: "11px",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "4px",
                        }}
                      >
                        {user.role}
                      </span>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{user.email}</span>
                    </div>
                    <div className="color-swatch-list">
                      <span style={{ fontSize: "11.5px", color: "var(--color-text-muted)", marginRight: "4px" }}>Avatar Color:</span>
                      {AVATAR_SWATCHES.map((sw) => (
                        <button
                          key={sw.color}
                          type="button"
                          className={`color-swatch-btn${avatarBg === sw.color ? " active" : ""}`}
                          style={{ backgroundColor: sw.color }}
                          title={sw.title}
                          onClick={() => setSelectedAvatarBg(sw.color)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <form
                  id="profile-details-form"
                  style={{ display: "flex", flexDirection: "column", gap: "18px" }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const n = nameInput.trim();
                    const em = emailInput.trim();
                    if (!n || !em) {
                      alert("Please provide your name and email address.");
                      return;
                    }
                    setPanelUserOverride(ws, {
                      name: n,
                      email: em,
                      phone: phoneInput.trim(),
                      role: titleInput.trim() || user.role,
                      bio: bioInput.trim(),
                      avatar: n.charAt(0).toUpperCase(),
                      avatarBg,
                    });
                    if (ws === "platform" || ws === "super-admin") {
                      try {
                        mutate((s) => s.updateCurrentUser({ name: n, email: em }));
                      } catch {}
                    }
                    showToast("Profile updated successfully!", "success");
                  }}
                >
                  <div className="settings-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div className="form-group">
                      <label className="form-label">
                        Full Name <span className="required">*</span>
                      </label>
                      <input type="text" className="form-input" id="profile-name-input" value={nameInput} onChange={(e) => setNameInput(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        Email Address <span className="required">*</span>
                      </label>
                      <input type="email" className="form-input" id="profile-email-input" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} required />
                    </div>
                  </div>

                  <div className="settings-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="tel" className="form-input" id="profile-phone-input" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="+880 1xxx-xxxxxx" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Designation / Role Title</label>
                      <input type="text" className="form-input" id="profile-title-input" value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="e.g. Lead Administrator" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Bio / Profile Description</label>
                    <textarea className="form-input" id="profile-bio-input" rows={3} style={{ resize: "vertical" }} value={bioInput} onChange={(e) => setBioInput(e.target.value)} />
                  </div>

                  <div className="settings-section-divider" />

                  <div className="settings-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <div className="form-group">
                      <label className="form-label">Active Panel Authority</label>
                      <input type="text" className="form-input" value={user.role} disabled style={{ background: "var(--color-surface)", color: "var(--color-text-muted)", cursor: "not-allowed" }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Account Operational Status</label>
                      <input type="text" className="form-input" value="Active • Operational" disabled style={{ background: "var(--color-surface)", color: "var(--color-success)", fontWeight: 600, cursor: "not-allowed" }} />
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "8px" }}>
                    <button type="submit" className="btn btn-primary" id="btn-save-profile">
                      <QrewIcon name="check" /> Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
