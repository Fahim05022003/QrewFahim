"use client";

import React, { useState } from "react";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { EmptyState, RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { QrewIcon } from "@/components/ui/Icons";
import type { User } from "@/lib/types";
import { TenantNotFoundCard } from "./TenantNotFoundCard";

function AddTenantMemberForm({
  nonMemberUsers,
  onSubmit,
  onCancel,
}: {
  nonMemberUsers: User[];
  onSubmit: (values: { userId: string; name: string; email: string; tenantRole: string }) => void;
  onCancel: () => void;
}) {
  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [tenantRole, setTenantRole] = useState("Tenant Member");

  const selectedUser = nonMemberUsers.find((u) => u.id === userId);
  const isPlatformOwner = selectedUser?.platformRole === "Platform Owner";

  const handleUserChange = (nextUserId: string) => {
    setUserId(nextUserId);
    const u = nonMemberUsers.find((item) => item.id === nextUserId);
    if (u?.platformRole === "Platform Owner" && tenantRole === "Tenant Admin") {
      setTenantRole("Tenant Member");
    }
  };

  return (
    <>
      <div className="notice-box" style={{ marginBottom: "12px" }}>
        <QrewIcon name="info" />
        <div>
          <strong>Access Rule:</strong> A Platform Owner cannot be assigned as a Tenant Admin. Platform governance remains decoupled from tenant administration.
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Select Existing Platform User</label>
        <select
          className="form-select"
          id="new-member-user-id"
          value={userId}
          onChange={(e) => handleUserChange(e.target.value)}
        >
          <option value="">-- Choose User (or type email below) --</option>
          {nonMemberUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email}) [{u.platformRole}]
            </option>
          ))}
        </select>
      </div>

      <div style={{ textAlign: "center", fontSize: "11px", color: "var(--color-text-muted)", margin: "4px 0" }}>
        — OR INVITE NEW USER —
      </div>

      <div className="form-group">
        <label className="form-label">New User Name</label>
        <input
          type="text"
          className="form-input"
          id="new-member-custom-name"
          placeholder="e.g. Asif Mahmud"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group" style={{ marginTop: "10px" }}>
        <label className="form-label">New User Email</label>
        <input
          type="email"
          className="form-input"
          id="new-member-custom-email"
          placeholder="e.g. asif@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-group" style={{ marginTop: "14px" }}>
        <label className="form-label">
          Tenant Role <span className="required">*</span>
        </label>
        <select
          className="form-select"
          id="new-member-role"
          value={tenantRole}
          onChange={(e) => setTenantRole(e.target.value)}
        >
          <option value="Tenant Member">Tenant Member</option>
          <option value="Tenant Manager">Tenant Manager</option>
          <option value="Tenant Admin" disabled={isPlatformOwner}>
            Tenant Admin
          </option>
        </select>
        {isPlatformOwner ? (
          <span className="form-hint" id="role-restriction-hint" style={{ color: "var(--color-warning)" }}>
            Platform Owners cannot be assigned the Tenant Admin role.
          </span>
        ) : null}
      </div>

      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          id="btn-submit-add-tenant-member"
          onClick={() => {
            if (!userId && !email.trim()) {
              alert("Please select an existing user or enter a valid email.");
              return;
            }
            onSubmit({ userId, name: name.trim(), email: email.trim(), tenantRole });
          }}
        >
          Add Member
        </button>
      </div>
    </>
  );
}

function ChangeTenantRoleForm({
  user,
  currentRole,
  onSubmit,
  onCancel,
}: {
  user?: User;
  currentRole: string;
  onSubmit: (newRole: string) => void;
  onCancel: () => void;
}) {
  const [newRole, setNewRole] = useState(currentRole);
  const isPlatformOwner = user?.platformRole === "Platform Owner";

  return (
    <>
      {isPlatformOwner ? (
        <div className="notice-box" style={{ marginBottom: "12px" }}>
          <QrewIcon name="alert" />
          <div>
            <strong>Role Restriction:</strong> &quot;{user?.name}&quot; is a Platform Owner. A Platform Owner cannot be assigned the Tenant Admin role.
          </div>
        </div>
      ) : null}
      <div className="form-group">
        <label className="form-label">Select New Tenant Role</label>
        <select
          className="form-select"
          id="change-tenant-role-select"
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
        >
          <option value="Tenant Member">Tenant Member</option>
          <option value="Tenant Manager">Tenant Manager</option>
          <option value="Tenant Admin" disabled={isPlatformOwner}>
            Tenant Admin {isPlatformOwner ? "(Restricted for Platform Owner)" : ""}
          </option>
        </select>
        <span className="form-hint">Applies scoped access control inside this tenant.</span>
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "18px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          id="btn-submit-change-tenant-role"
          onClick={() => onSubmit(newRole)}
        >
          Update Role
        </button>
      </div>
    </>
  );
}

export function TenantMembersView({ tenantId }: { tenantId?: string }) {
  const { store, mutate } = useQrewStore();
  const { openModal, closeModal, confirmDialog, showToast } = useUiFeedback();
  const tenant = store.getTenantById(tenantId);

  if (!tenant) {
    return <TenantNotFoundCard tenantId={tenantId} />;
  }

  const members = store.getTenantMembers(tenant.id);

  const openAddMemberModal = () => {
    const allUsers = store.getPlatformUsers();
    const existingIds = new Set(tenant.members.map((m) => m.userId));
    const nonMemberUsers = allUsers.filter((u) => !existingIds.has(u.id));

    openModal({
      title: `Add Member to ${tenant.name}`,
      body: (
        <AddTenantMemberForm
          nonMemberUsers={nonMemberUsers}
          onCancel={closeModal}
          onSubmit={({ userId, name, email, tenantRole }) => {
            try {
              mutate((s) => s.addTenantMember(tenant.id, { userId, name, email, tenantRole }));
              closeModal();
              showToast(`Member added to ${tenant.name}!`, "success");
            } catch (err) {
              alert(err instanceof Error ? err.message : String(err));
            }
          }}
        />
      ),
    });
  };

  const openChangeRoleModal = (userId: string, currentRole: string) => {
    const user = store.data.users.find((u) => u.id === userId);
    openModal({
      title: `Change Tenant Role: ${user ? user.name : ""}`,
      body: (
        <ChangeTenantRoleForm
          user={user}
          currentRole={currentRole}
          onCancel={closeModal}
          onSubmit={(newRole) => {
            try {
              mutate((s) => s.updateTenantMemberRole(tenant.id, userId, newRole));
              closeModal();
              showToast(`Tenant role updated to ${newRole}.`, "success");
            } catch (err) {
              alert(err instanceof Error ? err.message : String(err));
            }
          }}
        />
      ),
    });
  };

  const handleRemoveMember = (userId: string, name: string) => {
    confirmDialog({
      title: "Remove Tenant Member",
      message: `Are you sure you want to remove "${name}" from this tenant? Business rule cascade: They will also be removed from any offices in this tenant!`,
      confirmText: "Remove Member",
      confirmClass: "btn-danger",
      onConfirm: () => {
        mutate((s) => s.removeTenantMember(tenant.id, userId));
        showToast(`Removed "${name}" from tenant and child offices.`, "success");
      },
    });
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Tenant Members</h1>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" id="btn-add-tenant-member" onClick={openAddMemberModal}>
            <QrewIcon name="plus" /> Add Member
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Member Name</th>
              <th>Email</th>
              <th>Tenant Role</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    title="No members in this tenant"
                    description="Add members to this organization to allow office assignments and access."
                  />
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.user.name}</strong>
                  </td>
                  <td>{m.user.email}</td>
                  <td>
                    <RoleBadge roleName={m.tenantRole} level="tenant" />
                  </td>
                  <td>
                    <StatusBadge status={m.status} />
                  </td>
                  <td>{m.joinedAt}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm change-tenant-role-btn"
                        onClick={() => openChangeRoleModal(m.userId, m.tenantRole)}
                      >
                        Change Role
                      </button>
                      <button
                        type="button"
                        className="action-icon-btn danger remove-tenant-member-btn"
                        title="Remove Member"
                        onClick={() => handleRemoveMember(m.userId, m.user.name)}
                      >
                        <QrewIcon name="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
