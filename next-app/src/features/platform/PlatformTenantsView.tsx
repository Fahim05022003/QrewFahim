"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { StatusBadge } from "@/components/ui/Badges";
import { QrewIcon } from "@/components/ui/Icons";
import { useOrganizationActions } from "./TenantModals";

export function PlatformTenantsView() {
  const { store } = useQrewStore();
  const actions = useOrganizationActions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [expandedTenants, setExpandedTenants] = useState<Set<string>>(() => new Set(["ten_sst"]));
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const allTenants = store.getTenants();
  const totalOfficesCount = allTenants.reduce((sum, t) => sum + (store.getOfficesByTenant(t.id) || []).length, 0);

  useEffect(() => {
    const closeMenus = () => setOpenMenuId(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("click", closeMenus);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", closeMenus);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const filter = searchTerm.toLowerCase().trim();
  const filteredTenants = allTenants.filter((t) => {
    const tenantOffices = store.getOfficesByTenant(t.id) || [];
    const matchesSearch =
      !filter ||
      t.name.toLowerCase().includes(filter) ||
      t.id.toLowerCase().includes(filter) ||
      (t.ownerName && t.ownerName.toLowerCase().includes(filter)) ||
      tenantOffices.some(
        (o) =>
          o.name.toLowerCase().includes(filter) ||
          o.id.toLowerCase().includes(filter) ||
          (o.location && o.location.toLowerCase().includes(filter))
      );
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const toggleTenantExpand = (tid: string) => {
    setExpandedTenants((prev) => {
      const next = new Set(prev);
      if (next.has(tid)) next.delete(tid);
      else next.add(tid);
      return next;
    });
  };

  return (
    <>
      <div className="page-header" style={{ marginBottom: "20px" }}>
        <div className="page-title-group">
          <h1 className="page-title">Tenant Management</h1>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" id="btn-create-tenant" onClick={actions.openCreateTenantModal}>
            <QrewIcon name="plus" /> Create Tenant
          </button>
        </div>
      </div>

      <div className="tree-view-wrapper">
        <div className="tree-toolbar">
          <div className="tree-toolbar-left" style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, maxWidth: "540px" }}>
            <div className="tree-search-wrap" style={{ flex: 1 }}>
              <span className="tree-search-icon">
                <QrewIcon name="search" />
              </span>
              <input
                type="text"
                className="tree-search-input"
                id="tenant-tree-search"
                placeholder="Search offices, IDs, or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="select-filter"
              id="tenant-tree-status-filter"
              style={{ minWidth: "130px", height: "34px", padding: "4px 10px", fontSize: "12.5px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="tree-toolbar-actions">
            <span
              className="tree-meta-badge"
              id="tenants-stats-badge"
              style={{
                background: "var(--color-surface)",
                color: "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
                fontSize: "12px",
                padding: "5px 10px",
              }}
            >
              {filteredTenants.length} Tenant{filteredTenants.length === 1 ? "" : "s"} • {totalOfficesCount} Offices
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              id="btn-toolbar-create-tenant"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              onClick={actions.openCreateTenantModal}
            >
              <QrewIcon name="plus" /> New Tenant
            </button>
          </div>
        </div>

        <div className="tree-root-list" id="tenants-tree-list">
          {filteredTenants.length === 0 ? (
            <div
              style={{
                padding: "32px 24px",
                background: "var(--color-surface-white)",
                border: "1px dashed var(--color-border)",
                borderRadius: "var(--radius-md)",
                textAlign: "center",
              }}
            >
              <span style={{ color: "var(--color-text-muted)", fontSize: "13.5px" }}>
                {filter ? `No organizations match "${filter}"` : "No tenant organizations found."}
              </span>
            </div>
          ) : (
            filteredTenants.map((t) => {
              const tenantOffices = store.getOfficesByTenant(t.id) || [];
              const tenantMembers = store.getTenantMembers(t.id) || [];
              const isTenantExpanded = filter ? true : expandedTenants.has(t.id);

              const filteredOffices = filter
                ? tenantOffices.filter(
                    (o) =>
                      o.name.toLowerCase().includes(filter) ||
                      o.id.toLowerCase().includes(filter) ||
                      (o.location && o.location.toLowerCase().includes(filter))
                  )
                : tenantOffices;

              const tenantMenuId = `platform-tenant-menu-${t.id}`;

              return (
                <div key={t.id} className="tree-tenant-card" data-tenant-id={t.id}>
                  <div
                    className={`tree-tenant-row ${isTenantExpanded ? "expanded" : ""}`}
                    data-tenant-id={t.id}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isTenantExpanded}
                    aria-label={`Tenant Organization ${t.name}`}
                    onClick={() => toggleTenantExpand(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleTenantExpand(t.id);
                      }
                    }}
                  >
                    <div className="tree-col-identity">
                      <span className="tree-chevron" aria-hidden="true">
                        <QrewIcon name="chevronRight" />
                      </span>
                      <span className="tree-folder-icon" aria-hidden="true">
                        <QrewIcon name={isTenantExpanded ? "folderOpen" : "folderClosed"} />
                      </span>
                      <div className="tree-title-group">
                        <span className="tree-entity-name">{t.name}</span>
                        <span className="tree-id-badge" title="Tenant Organization Identifier">
                          {t.id}
                        </span>
                      </div>
                    </div>

                    <div className="tree-col-detail">
                      <span className="tree-meta-icon">
                        <QrewIcon name="users" />
                      </span>
                      <span className="tree-meta-label">Owner:</span>
                      <strong className="tree-meta-value">{t.ownerName || "Rafiqul Islam"}</strong>
                    </div>

                    <div className="tree-col-stats">
                      <span className="tree-meta-pill" title="Total Offices">
                        <span className="tree-meta-icon">
                          <QrewIcon name="building" />
                        </span>
                        <span>
                          {tenantOffices.length} office{tenantOffices.length === 1 ? "" : "s"}
                        </span>
                      </span>
                      <span className="tree-meta-pill" title="Total Members">
                        <span className="tree-meta-icon">
                          <QrewIcon name="users" />
                        </span>
                        <span>
                          {tenantMembers.length} member{tenantMembers.length === 1 ? "" : "s"}
                        </span>
                      </span>
                    </div>

                    <div className="tree-col-status">
                      <StatusBadge status={t.status} />
                    </div>

                    <div className="tree-col-date" title="Organization Created Date">
                      <span>Est. {t.createdAt || "2026-09-12"}</span>
                    </div>

                    <div className="tree-col-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="action-icon-btn edit-tenant-btn"
                        title="Edit Organization Details"
                        aria-label="Edit Tenant Organization"
                        onClick={() => actions.openEditTenantModal(t.id)}
                      >
                        <QrewIcon name="edit" />
                      </button>
                      <div className="tree-action-dropdown-wrap">
                        <button
                          type="button"
                          className="action-icon-btn tree-dropdown-trigger"
                          title="More Actions"
                          aria-label="More Organization Actions"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) => (prev === tenantMenuId ? null : tenantMenuId));
                          }}
                        >
                          <QrewIcon name="moreHorizontal" />
                        </button>
                        <div className={`tree-action-menu${openMenuId === tenantMenuId ? " show" : ""}`} id={tenantMenuId}>
                          <Link href={`/tenant/overview?id=${t.id}`} className="tree-action-item" onClick={() => setOpenMenuId(null)}>
                            <QrewIcon name="overview" /> <span>Open Tenant Workspace</span>
                          </Link>
                          <button
                            type="button"
                            className="tree-action-item edit-tenant-btn"
                            onClick={() => {
                              setOpenMenuId(null);
                              actions.openEditTenantModal(t.id);
                            }}
                          >
                            <QrewIcon name="edit" /> <span>Edit Organization</span>
                          </button>
                          <button
                            type="button"
                            className="tree-action-item toggle-tenant-btn"
                            onClick={() => {
                              setOpenMenuId(null);
                              actions.handleToggleTenantStatus(t.id, t.status);
                            }}
                          >
                            <QrewIcon name="power" />{" "}
                            <span>{t.status === "Active" ? "Suspend Organization" : "Activate Organization"}</span>
                          </button>
                          <div className="tree-action-divider" />
                          <button
                            type="button"
                            className="tree-action-item danger delete-tenant-btn"
                            onClick={() => {
                              setOpenMenuId(null);
                              actions.handleDeleteTenant(t.id, t.name);
                            }}
                          >
                            <QrewIcon name="trash" /> <span>Delete Organization</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isTenantExpanded ? (
                    <div className="tree-branch-container nested-offices-branch">
                      {filteredOffices.length === 0 ? (
                        <div
                          style={{
                            padding: "14px 18px",
                            background: "var(--color-surface-white)",
                            border: "1px dashed var(--color-border)",
                            borderRadius: "var(--radius-sm)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <span style={{ color: "var(--color-text-muted)", fontSize: "12.5px" }}>
                            {filter ? `No offices match "${filter}"` : "No offices created yet under this organization."}
                          </span>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm create-office-tenant-btn"
                            onClick={() => actions.openCreateOfficeModal(t.id)}
                          >
                            <QrewIcon name="plus" /> Add Office
                          </button>
                        </div>
                      ) : (
                        filteredOffices.map((off) => {
                          const officeMenuId = `platform-office-menu-${off.id}`;
                          return (
                            <div key={off.id} className="tree-office-item" data-id={off.id}>
                              <div className="tree-col-identity">
                                <span className="tree-branch-connector" aria-hidden="true" />
                                <div className="tree-office-icon-wrap" aria-hidden="true" title="Facility Branch">
                                  <QrewIcon name="building2" />
                                </div>
                                <div className="tree-title-group">
                                  <Link
                                    href={`/office/dashboard?tenantId=${t.id}&officeId=${off.id}`}
                                    className="tree-entity-name tree-office-link"
                                    title="Open Branch Facility Workspace"
                                  >
                                    {off.name}
                                  </Link>
                                  <span className="tree-id-badge" title="Branch Office Identifier">
                                    {off.id}
                                  </span>
                                </div>
                              </div>

                              <div className="tree-col-detail">
                                <span className="tree-meta-icon">
                                  <QrewIcon name="mapPin" />
                                </span>
                                <span className="tree-meta-value" title={off.location || "Location Not Specified"}>
                                  {off.location || "Location Not Specified"}
                                </span>
                              </div>

                              <div className="tree-col-stats">
                                <span className="tree-meta-pill" title="Deployed Staff Members">
                                  <span className="tree-meta-icon">
                                    <QrewIcon name="users" />
                                  </span>
                                  <span>
                                    {off.staffCount} staff member{off.staffCount === 1 ? "" : "s"}
                                  </span>
                                </span>
                              </div>

                              <div className="tree-col-status">
                                <StatusBadge status={off.status} />
                              </div>

                              <div className="tree-col-date" />

                              <div className="tree-col-actions" onClick={(e) => e.stopPropagation()}>
                                <div className="tree-action-dropdown-wrap">
                                  <button
                                    type="button"
                                    className="action-icon-btn tree-dropdown-trigger"
                                    title="More Office Actions"
                                    aria-label="More Office Actions"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenMenuId((prev) => (prev === officeMenuId ? null : officeMenuId));
                                    }}
                                  >
                                    <QrewIcon name="moreHorizontal" />
                                  </button>
                                  <div className={`tree-action-menu${openMenuId === officeMenuId ? " show" : ""}`} id={officeMenuId}>
                                    <Link
                                      href={`/office/dashboard?tenantId=${t.id}&officeId=${off.id}`}
                                      className="tree-action-item"
                                      title="Open Branch Hub"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <QrewIcon name="building" /> <span>Open Branch Hub</span>
                                    </Link>
                                    <Link
                                      href={`/office-admin/overview?tenantId=${t.id}&officeId=${off.id}`}
                                      className="tree-action-item"
                                      title="Open Office Administration"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <QrewIcon name="shield" /> <span>Office Admin</span>
                                    </Link>
                                    <Link
                                      href={`/office-config/invoice-templates?tenantId=${t.id}&officeId=${off.id}`}
                                      className="tree-action-item"
                                      title="Configure Facility Specs, Shift Templates & Custom Fields"
                                      onClick={() => setOpenMenuId(null)}
                                    >
                                      <QrewIcon name="settings" /> <span>Configure Facility Specs</span>
                                    </Link>
                                    <button
                                      type="button"
                                      className="tree-action-item edit-office-btn"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        actions.openEditOfficeModal(off.id);
                                      }}
                                    >
                                      <QrewIcon name="edit" /> <span>Edit Office Details</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="tree-action-item toggle-office-btn"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        actions.handleToggleOfficeStatus(off.id, off.status);
                                      }}
                                    >
                                      <QrewIcon name="power" />{" "}
                                      <span>{off.status === "Active" ? "Suspend Office" : "Activate Office"}</span>
                                    </button>
                                    <div className="tree-action-divider" />
                                    <button
                                      type="button"
                                      className="tree-action-item danger delete-office-btn"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        actions.handleDeleteOffice(off.id, off.name, t.id);
                                      }}
                                    >
                                      <QrewIcon name="trash" /> <span>Delete Office Branch</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
