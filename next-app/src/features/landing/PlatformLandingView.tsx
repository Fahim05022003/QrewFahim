"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/components/providers/ThemeProvider";
import { HashRedirectShim } from "@/components/shell/HashRedirectShim";
import { usePersonaModal } from "@/components/shell/PersonaModal";
import { QrewIcon } from "@/components/ui/Icons";

export function PlatformLandingView() {
  const { setShellFlags } = useTheme();
  const openPersonasModal = usePersonaModal();

  useEffect(() => {
    setShellFlags({ workspace: "landing", isLandingMode: true, isProfileMode: false });
  }, [setShellFlags]);

  return (
    <div className="landing-page">
      <HashRedirectShim />

      {/* Sticky Header */}
      <header className="landing-navbar">
        <div className="landing-container landing-navbar-inner">
          <Link href="/" className="landing-brand">
            <div className="landing-brand-logo">Q</div>
            <span className="landing-brand-title">Qrew</span>
          </Link>

          <div className="landing-domain-badge">
            <span className="landing-domain-dot" />
            <span>qrew.com</span>
          </div>

          <div className="workspace-tabs" role="tablist" aria-label="Workspaces">
            <Link href="/platform/overview" className="workspace-tab" role="tab" title="Platform Admin">
              <span className="ws-tab-indicator platform" />
              <span className="ws-tab-text">Platform Admin</span>
            </Link>
            <Link href="/tenant/overview?id=ten_sst" className="workspace-tab" role="tab" title="Tenant Admin Panel">
              <span className="ws-tab-indicator tenant" />
              <span className="ws-tab-text">Tenant</span>
            </Link>
            <Link
              href="/office/dashboard?tenantId=ten_sst&officeId=off_ctg_port"
              className="workspace-tab"
              role="tab"
              title="Office Workspace"
            >
              <span className="ws-tab-indicator office" />
              <span className="ws-tab-text">Office</span>
            </Link>
            <Link
              href="/office-config/invoice-templates?tenantId=ten_sst&officeId=off_ctg_port"
              className="workspace-tab"
              role="tab"
              title="Office Configuration Centre"
            >
              <span className="ws-tab-indicator config" />
              <span className="ws-tab-text">Office Config</span>
            </Link>
            <Link href="/ui-components/overview" className="workspace-tab" role="tab" title="UI Component">
              <span className="ws-tab-indicator ui-components" />
              <span className="ws-tab-text">UI Component</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container">
          <h1 className="landing-hero-title">
            Hierarchical Multi-Tenant Access Control &amp; Operations Mesh
          </h1>

          <div className="landing-cta-group">
            <Link
              href="/platform/overview"
              className="btn btn-primary landing-btn-lg"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <span>Launch Demo Platform</span>
              <QrewIcon name="arrowRight" />
            </Link>
            <button type="button" className="btn btn-secondary landing-btn-lg" onClick={openPersonasModal}>
              Explore Personas
            </button>
          </div>

          <div className="hero-ribbon">
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">4 Isolated Tiers</div>
              <div className="hero-ribbon-label">Platform → Tenant → Office → Dept</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">Zero Frameworks</div>
              <div className="hero-ribbon-label">Semantic HTML5, CSS3 &amp; Vanilla JS</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">Tamper-Evident</div>
              <div className="hero-ribbon-label">Chronological audit activity trail</div>
            </div>
            <div className="hero-ribbon-item">
              <div className="hero-ribbon-val">Contextual RBAC</div>
              <div className="hero-ribbon-label">Strict tier permission isolation</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
