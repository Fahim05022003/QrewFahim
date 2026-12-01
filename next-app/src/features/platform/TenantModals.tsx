"use client";

import React, { useRef } from "react";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { QrewIcon } from "@/components/ui/Icons";
import type { EntityStatus } from "@/lib/types";

function CreateTenantForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (values: { name: string; ownerName: string; ownerEmail: string }) => void;
  onCancel: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const ownerRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <div className="notice-box" style={{ marginBottom: "12px" }}>
        <QrewIcon name="info" />
        <div>
          <strong>Separation of Duties:</strong> The tenant owner is automatically provisioned as Tenant Admin. A Platform Owner (such as Sakib) cannot be assigned as a Tenant Owner or Tenant Admin.
        </div>
      </div>
      <form
        id="create-tenant-form"
        onSubmit={(e) => {
          e.preventDefault();
          const name = nameRef.current?.value.trim() || "";
          const ownerName = ownerRef.current?.value.trim() || "";
          const ownerEmail = emailRef.current?.value.trim() || "";
          if (!name || !ownerName || !ownerEmail) {
            alert("Please fill out all required fields.");
            return;
          }
          onSubmit({ name, ownerName, ownerEmail });
        }}
      >
        <div className="form-group">
          <label className="form-label">
            Tenant / Organization Name <span className="required">*</span>
          </label>
          <input ref={nameRef} type="text" className="form-input" id="new-tenant-name" placeholder="e.g. Acme Corporation" required />
          <span className="form-hint">A unique namespace will be established for this tenant.</span>
        </div>
        <div className="form-group" style={{ marginTop: "14px" }}>
          <label className="form-label">
            Owner Full Name <span className="required">*</span>
          </label>
          <input ref={ownerRef} type="text" className="form-input" id="new-tenant-owner" placeholder="e.g. Sarah Jenkins" required />
        </div>
        <div className="form-group" style={{ marginTop: "14px" }}>
          <label className="form-label">
            Owner Email Address <span className="required">*</span>
          </label>
          <input ref={emailRef} type="email" className="form-input" id="new-tenant-email" placeholder="e.g. sarah@acme.com" required />
          <span className="form-hint">Owner will automatically be assigned as Tenant Admin. Must not be a Platform Owner.</span>
        </div>
        <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" id="btn-submit-create-tenant">
            Create Tenant
          </button>
        </div>
      </form>
    </>
  );
}

function EditTenantForm({
  initialName,
  initialStatus,
  onSubmit,
  onCancel,
}: {
  initialName: string;
  initialStatus: EntityStatus;
  onSubmit: (values: { name: string; status: EntityStatus }) => void;
  onCancel: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLSelectElement>(null);

  return (
    <form
      id="edit-tenant-form"
      onSubmit={(e) => {
        e.preventDefault();
        const name = nameRef.current?.value.trim() || "";
        const status = (statusRef.current?.value as EntityStatus) || initialStatus;
        if (!name) return;
        onSubmit({ name, status });
      }}
    >
      <div className="form-group">
        <label className="form-label">
          Tenant Name <span className="required">*</span>
        </label>
        <input ref={nameRef} type="text" className="form-input" id="edit-tenant-name" defaultValue={initialName} required />
      </div>
      <div className="form-group" style={{ marginTop: "14px" }}>
        <label className="form-label">Tenant Status</label>
        <select ref={statusRef} className="form-select" id="edit-tenant-status" defaultValue={initialStatus}>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-submit-edit-tenant">
          Save Changes
        </button>
      </div>
    </form>
  );
}

function CreateOfficeForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (values: { name: string; location: string }) => void;
  onCancel: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const locRef = useRef<HTMLInputElement>(null);

  return (
    <form
      id="create-office-form"
      onSubmit={(e) => {
        e.preventDefault();
        const name = nameRef.current?.value.trim() || "";
        const location = locRef.current?.value.trim() || "";
        if (!name) return;
        onSubmit({ name, location });
      }}
    >
      <div className="form-group">
        <label className="form-label">
          Office / Branch Name <span className="required">*</span>
        </label>
        <input ref={nameRef} type="text" className="form-input" id="new-office-name" placeholder="e.g. Downtown Regional Office" required />
      </div>
      <div className="form-group" style={{ marginTop: "14px" }}>
        <label className="form-label">Location / Address</label>
        <input ref={locRef} type="text" className="form-input" id="new-office-location" placeholder="e.g. 450 Market Street, Suite 800" />
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-submit-create-office">
          Create Office
        </button>
      </div>
    </form>
  );
}

function EditOfficeForm({
  initialName,
  initialLocation,
  initialStatus,
  onSubmit,
  onCancel,
}: {
  initialName: string;
  initialLocation: string;
  initialStatus: EntityStatus;
  onSubmit: (values: { name: string; location: string; status: EntityStatus }) => void;
  onCancel: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const locRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLSelectElement>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const name = nameRef.current?.value.trim() || "";
        const location = locRef.current?.value.trim() || "";
        const status = (statusRef.current?.value as EntityStatus) || initialStatus;
        if (!name) return;
        onSubmit({ name, location, status });
      }}
    >
      <div className="form-group">
        <label className="form-label">
          Office Name <span className="required">*</span>
        </label>
        <input ref={nameRef} type="text" className="form-input" id="edit-office-name" defaultValue={initialName} required />
      </div>
      <div className="form-group" style={{ marginTop: "14px" }}>
        <label className="form-label">Location / Address</label>
        <input ref={locRef} type="text" className="form-input" id="edit-office-loc" defaultValue={initialLocation} />
      </div>
      <div className="form-group" style={{ marginTop: "14px" }}>
        <label className="form-label">Office Status</label>
        <select ref={statusRef} className="form-select" id="edit-office-status" defaultValue={initialStatus}>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-submit-edit-office">
          Save Changes
        </button>
      </div>
    </form>
  );
}

export function useOrganizationActions() {
  const { store, mutate } = useQrewStore();
  const { openModal, closeModal, confirmDialog, showToast } = useUiFeedback();

  const openCreateTenantModal = () => {
    openModal({
      title: "Create New Tenant Organization",
      body: (
        <CreateTenantForm
          onCancel={closeModal}
          onSubmit={({ name, ownerName, ownerEmail }) => {
            try {
              const newTenant = mutate((s) => s.createTenant({ name, ownerName, ownerEmail }));
              closeModal();
              showToast(`Tenant "${newTenant.name}" successfully created!`, "success");
            } catch (err) {
              alert(err instanceof Error ? err.message : String(err));
            }
          }}
        />
      ),
    });
  };

  const openEditTenantModal = (tenantId: string) => {
    const tenant = store.getTenantById(tenantId);
    if (!tenant) return;
    openModal({
      title: `Edit Tenant: ${tenant.name}`,
      body: (
        <EditTenantForm
          initialName={tenant.name}
          initialStatus={tenant.status}
          onCancel={closeModal}
          onSubmit={({ name, status }) => {
            mutate((s) => s.updateTenant(tenantId, { name, status }));
            closeModal();
            showToast(`Tenant "${name}" updated.`, "success");
          }}
        />
      ),
    });
  };

  const handleToggleTenantStatus = (tenantId: string, currentStatus: string) => {
    const newStatus: EntityStatus = currentStatus === "Active" ? "Suspended" : "Active";
    const actionVerb = newStatus === "Active" ? "activate" : "suspend";
    confirmDialog({
      title: `${newStatus === "Active" ? "Activate" : "Suspend"} Tenant`,
      message: `Are you sure you want to ${actionVerb} this tenant? Suspended tenants and their offices cannot access operational endpoints.`,
      confirmText: newStatus === "Active" ? "Activate" : "Suspend",
      confirmClass: newStatus === "Active" ? "btn-primary" : "btn-danger",
      onConfirm: () => {
        mutate((s) => s.updateTenant(tenantId, { status: newStatus }));
        showToast(`Tenant status updated to ${newStatus}.`, "success");
      },
    });
  };

  const handleDeleteTenant = (tenantId: string, tenantName: string) => {
    confirmDialog({
      title: "Delete Tenant Organization",
      message: `Permanently delete organization "${tenantName}"? This will delete all branch offices, memberships, and staff assignments.`,
      confirmText: "Delete Tenant",
      confirmClass: "btn-danger",
      onConfirm: () => {
        try {
          mutate((s) => s.deleteTenant(tenantId));
          showToast(`Tenant "${tenantName}" deleted.`, "success");
        } catch (err) {
          showToast(err instanceof Error ? err.message : String(err), "danger");
        }
      },
    });
  };

  const openCreateOfficeModal = (tenantId: string) => {
    const tenant = store.getTenantById(tenantId);
    if (!tenant) return;
    openModal({
      title: `Create Office for ${tenant.name}`,
      body: (
        <CreateOfficeForm
          onCancel={closeModal}
          onSubmit={({ name, location }) => {
            try {
              const office = mutate((s) => s.createOffice(tenantId, { name, location }));
              closeModal();
              showToast(`Office "${office.name}" created under ${tenant.name}!`, "success");
            } catch (err) {
              alert(err instanceof Error ? err.message : String(err));
            }
          }}
        />
      ),
    });
  };

  const openEditOfficeModal = (officeId: string) => {
    const office = store.getOfficeById(officeId);
    if (!office) return;
    openModal({
      title: `Edit Office: ${office.name}`,
      body: (
        <EditOfficeForm
          initialName={office.name}
          initialLocation={office.location || ""}
          initialStatus={office.status}
          onCancel={closeModal}
          onSubmit={({ name, location, status }) => {
            mutate((s) => s.updateOffice(officeId, { name, location, status }, office.tenantId));
            closeModal();
            showToast(`Office "${name}" updated.`, "success");
          }}
        />
      ),
    });
  };

  const handleToggleOfficeStatus = (officeId: string, currentStatus: string) => {
    const newStatus: EntityStatus = currentStatus === "Active" ? "Suspended" : "Active";
    const office = store.getOfficeById(officeId);
    const scopeTenantId = office ? office.tenantId : undefined;
    confirmDialog({
      title: `${newStatus === "Active" ? "Activate" : "Suspend"} Office`,
      message: `Change office status to "${newStatus}"?`,
      confirmText: newStatus === "Active" ? "Activate" : "Suspend",
      confirmClass: newStatus === "Active" ? "btn-primary" : "btn-danger",
      onConfirm: () => {
        mutate((s) => s.updateOffice(officeId, { status: newStatus }, scopeTenantId));
        showToast(`Office marked as ${newStatus}.`, "success");
      },
    });
  };

  const handleDeleteOffice = (officeId: string, officeName: string, tenantId: string) => {
    confirmDialog({
      title: "Delete Office Branch",
      message: `Permanently delete branch office "${officeName}"? All staff assignments for this office will be revoked.`,
      confirmText: "Delete Office",
      confirmClass: "btn-danger",
      onConfirm: () => {
        try {
          mutate((s) => s.deleteOffice(officeId, tenantId));
          showToast(`Office "${officeName}" deleted.`, "success");
        } catch (err) {
          showToast(err instanceof Error ? err.message : String(err), "danger");
        }
      },
    });
  };

  return {
    openCreateTenantModal,
    openEditTenantModal,
    handleToggleTenantStatus,
    handleDeleteTenant,
    openCreateOfficeModal,
    openEditOfficeModal,
    handleToggleOfficeStatus,
    handleDeleteOffice,
  };
}
