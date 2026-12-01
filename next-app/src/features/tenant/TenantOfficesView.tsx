"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { StatusBadge } from "@/components/ui/Badges";
import { QrewIcon } from "@/components/ui/Icons";
import { useOrganizationActions } from "@/features/platform/TenantModals";
import { TenantNotFoundCard } from "./TenantNotFoundCard";

export function TenantOfficesView({ tenantId }: { tenantId?: string }) {
  const { store } = useQrewStore();
  const actions = useOrganizationActions();
  const [searchTerm, setSearchTerm] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const tenant = store.getTenantById(tenantId) || store.getTenants()[0];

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

  if (!tenant) {
    return <TenantNotFoundCard tenantId={tenantId} />;
  }

  const tenantOffices = store.getOfficesByTenant(tenant.id) || [];
  const filter = searchTerm.toLowerCase().trim();
  const filteredOffices = filter
    ? tenantOffices.filter(
        (o) =>
          o.name.toLowerCase().includes(filter) ||
          o.id.toLowerCase().includes(filter) ||
          (o.location && o.location.toLowerCase().includes(filter))
      )
    : tenantOffices;

  return (
    <>
      <div className="page-header" style={{ marginBottom: "20px" }}>
        <div className="page-title-group">
          <h1 className="page-title">Branch &amp; Facility Offices</h1>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            id="btn-create-office"
            onClick={() => actions.openCreateOfficeModal(tenant.id)}
          >
            <QrewIcon name="plus" /> Create Office
          </button>
        </div>
      </div>

      <div className="tree-view-wrapper">
        <div className="tree-toolbar">
          <div className="tree-search-wrap">
            <span className="tree-search-icon">
              <QrewIcon name="search" />
            </span>
            <input
              type="text"
              className="tree-search-input"
              id="tree-search-input"
              placeholder="Search offices, IDs, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="tree-toolbar-actions">
            <span
              className="tree-meta-badge"
              id="offices-count-badge"
              style={{
                background: "var(--color-surface)",
                color: "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
                fontSize: "12px",
                padding: "5px 10px",
              }}
            >
              {tenantOffices.length} Office{tenantOffices.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="tree-root-list" id="tree-root-list">
          {filteredOffices.length === 0 ? (
            <div
              style={{
                padding: "40px 24px",
                textAlign: "center",
                background: "var(--color-surface-white)",
                border: "1px dashed var(--color-border)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <p style={{ color: "var(--color-text-muted)", fontSize: "13.5px", margin: "0 0 14px" }}>
                {filter ? `No offices match "${filter}"` : "No offices created yet under this organization."}
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="btn-empty-add-office"
                onClick={() => actions.openCreateOfficeModal(tenant.id)}
              >
                <QrewIcon name="plus" /> Create Office
              </button>
            </div>
          ) : (
            <>
              <div className="offices-list-header">
                <div className="offices-th-identity">Office</div>
                <div className="offices-th-location">Location</div>
                <div className="offices-th-staff">Staff</div>
                <div className="offices-th-status">Status</div>
                <div className="offices-th-actions">Actions</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredOffices.map((off) => {
                  const menuId = `office-menu-${off.id}`;
                  return (
                    <div key={off.id} className="tree-office-item" data-id={off.id}>
                      <div className="office-col-identity">
                        <div className="tree-office-icon-wrap" aria-hidden="true" title="Facility Branch">
                          <QrewIcon name="building2" />
                        </div>
                        <div className="office-title-wrap">
                          <Link
                            href={`/office/dashboard?tenantId=${tenant.id}&officeId=${off.id}`}
                            className="office-name-link"
                            title="Open Branch Facility Workspace"
                          >
                            {off.name}
                          </Link>
                          <span className="tree-id-badge" title="Branch Office Identifier">
                            {off.id}
                          </span>
                        </div>
                      </div>

                      <div className="office-col-location">
                        <span className="office-meta-icon">
                          <QrewIcon name="mapPin" />
                        </span>
                        <span className="office-meta-text" title={off.location || "Location Not Specified"}>
                          {off.location || "Location Not Specified"}
                        </span>
                      </div>

                      <div className="office-col-staff">
                        <span className="office-meta-icon">
                          <QrewIcon name="users" />
                        </span>
                        <span>
                          {off.staffCount} staff member{off.staffCount === 1 ? "" : "s"}
                        </span>
                      </div>

                      <div className="office-col-status">
                        <StatusBadge status={off.status} />
                      </div>

                      <div className="office-col-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="action-icon-btn edit-office-btn"
                          title="Edit Office Details"
                          aria-label="Edit Office"
                          onClick={() => actions.openEditOfficeModal(off.id)}
                        >
                          <QrewIcon name="edit" />
                        </button>
                        <div className="tree-action-dropdown-wrap">
                          <button
                            type="button"
                            className="action-icon-btn tree-dropdown-trigger"
                            title="More Office Actions"
                            aria-label="More Office Actions"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId((prev) => (prev === menuId ? null : menuId));
                            }}
                          >
                            <QrewIcon name="moreHorizontal" />
                          </button>
                          <div className={`tree-action-menu${openMenuId === menuId ? " show" : ""}`} id={menuId}>
                            <Link
                              href={`/office/dashboard?tenantId=${tenant.id}&officeId=${off.id}`}
                              className="tree-action-item"
                              title="Open Branch Hub"
                              onClick={() => setOpenMenuId(null)}
                            >
                              <QrewIcon name="building" /> <span>Open Branch Hub</span>
                            </Link>
                            <Link
                              href={`/office-admin/overview?tenantId=${tenant.id}&officeId=${off.id}`}
                              className="tree-action-item"
                              title="Open Office Administration"
                              onClick={() => setOpenMenuId(null)}
                            >
                              <QrewIcon name="shield" /> <span>Office Admin</span>
                            </Link>
                            <Link
                              href={`/office-config/invoice-templates?tenantId=${tenant.id}&officeId=${off.id}`}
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
                                actions.handleDeleteOffice(off.id, off.name, tenant.id);
                              }}
                            >
                              <QrewIcon name="trash" /> <span>Delete Office Branch</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
