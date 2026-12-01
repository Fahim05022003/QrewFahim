"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { QrewIcon } from "@/components/ui/Icons";
import { getTenantDomain } from "@/lib/workspace-config";

export function TenantLandingView({ tenantId }: { tenantId?: string }) {
  const { store } = useQrewStore();
  const { setShellFlags } = useTheme();

  useEffect(() => {
    setShellFlags({ workspace: "tenant-landing", isLandingMode: true, isProfileMode: false });
  }, [setShellFlags]);

  const tenant = store.getTenantById(tenantId) || store.getTenants()[0];
  if (!tenant) return null;

  const domain = getTenantDomain(store, tenant.id);
  const offices = store.getOfficesByTenant(tenant.id);
  const members = store.getTenantMembers(tenant.id);

  return (
    <div className="landing-page">
      <header className="landing-navbar">
        <div className="landing-container landing-navbar-inner">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link href={`/tenant-landing/${tenant.id}`} className="landing-brand">
              <div className="landing-brand-logo" style={{ backgroundColor: "var(--color-warning)" }}>
                {tenant.name.charAt(0)}
              </div>
              <span className="landing-brand-title">{tenant.name}</span>
            </Link>
            <span className="tenant-domain-pill">{domain}</span>
          </div>

          <div className="tenant-nav-actions" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Link href="/" className="tenant-nav-btn tenant-nav-btn-platform" title="Return to Qrew Global SaaS Landing">
              ← Qrew Platform
            </Link>
            <Link href={`/tenant/overview?id=${tenant.id}`} className="tenant-nav-btn tenant-nav-btn-admin">
              Tenant Admin Panel →
            </Link>
          </div>
        </div>
      </header>

      <section className="tenant-landing-hero">
        <div className="landing-container">
          <h1 className="landing-hero-title">{tenant.name} Operations Portal</h1>

          <div className="landing-cta-group">
            <Link
              href={`/tenant/overview?id=${tenant.id}`}
              className="btn btn-primary landing-btn-lg"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <span>Open Tenant Admin Panel</span>
              <QrewIcon name="arrowRight" />
            </Link>
            <Link href={`/tenant/offices?id=${tenant.id}`} className="btn btn-secondary landing-btn-lg">
              Manage Offices Directory
            </Link>
            <Link href="/member/overview?userId=usr_nusrat" className="btn btn-secondary landing-btn-lg">
              Staff Workspace
            </Link>
          </div>

          <div className="hero-ribbon">
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">{offices.length} Branches</div>
              <div className="hero-ribbon-label">Physical Office Facilities</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">{members.length} Members</div>
              <div className="hero-ribbon-label">Verified Personnel Pool</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">{tenant.status}</div>
              <div className="hero-ribbon-label">Organization Lifecycle</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">Tier-3 Scoping</div>
              <div className="hero-ribbon-label">Strict Multi-Tenant Isolation</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
