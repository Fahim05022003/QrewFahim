"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { EmptyState, RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { QrewIcon } from "@/components/ui/Icons";
import type { DataStore } from "@/lib/data-store";

function CreateDeptTaskForm({
  members,
  onSubmit,
  onCancel,
}: {
  members: ReturnType<DataStore["getDepartmentMembers"]>;
  onSubmit: (vals: {
    title: string;
    category: string;
    priority: "High" | "Normal" | "Low";
    dueTime: string;
    userId: string;
  }) => void;
  onCancel: () => void;
}) {
  const titleRef = useRef<HTMLInputElement>(null);
  const catRef = useRef<HTMLSelectElement>(null);
  const prioRef = useRef<HTMLSelectElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);
  const assigneeRef = useRef<HTMLSelectElement>(null);

  return (
    <form
      id="create-dept-task-form"
      onSubmit={(e) => {
        e.preventDefault();
        const title = titleRef.current?.value.trim() || "";
        if (!title) return;
        onSubmit({
          title,
          category: catRef.current?.value || "Inspection",
          priority: (prioRef.current?.value as "High" | "Normal" | "Low") || "Normal",
          dueTime: dueRef.current?.value.trim() || "03:00 PM",
          userId: assigneeRef.current?.value || "usr_nusrat",
        });
      }}
    >
      <div className="form-group">
        <label className="form-label" htmlFor="task-title">
          Task Description / Duty *
        </label>
        <input
          ref={titleRef}
          type="text"
          id="task-title"
          className="form-input"
          placeholder="e.g. Inspect dock container crane safety seal"
          required
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="task-category">
            Category *
          </label>
          <select ref={catRef} id="task-category" className="form-input" defaultValue="Inspection">
            <option value="Inspection">Inspection</option>
            <option value="Compliance">Compliance</option>
            <option value="Dispatch">Dispatch</option>
            <option value="Security">Security</option>
            <option value="Reporting">Reporting</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="task-priority">
            Priority *
          </label>
          <select ref={prioRef} id="task-priority" className="form-input" defaultValue="Normal">
            <option value="High">High</option>
            <option value="Normal">Normal</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="task-due">
            Due Time
          </label>
          <input ref={dueRef} type="text" id="task-due" className="form-input" defaultValue="03:00 PM" />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="task-assignee">
            Assign To Member
          </label>
          <select ref={assigneeRef} id="task-assignee" className="form-input">
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.user.name} ({m.deptRole})
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "16px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-submit-dept-task">
          Queue Task
        </button>
      </div>
    </form>
  );
}

function AssignDeptMemberForm({
  officeStaff,
  onSubmit,
  onCancel,
}: {
  officeStaff: ReturnType<DataStore["getOfficeStaff"]>;
  onSubmit: (vals: { userId: string; role: string; shift: string }) => void;
  onCancel: () => void;
}) {
  const userRef = useRef<HTMLSelectElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);
  const shiftRef = useRef<HTMLSelectElement>(null);

  return (
    <form
      id="assign-dept-member-form"
      onSubmit={(e) => {
        e.preventDefault();
        const userId = userRef.current?.value || "";
        if (!userId) return;
        onSubmit({
          userId,
          role: roleRef.current?.value || "Operations Specialist",
          shift: shiftRef.current?.value || "Morning (08:00 - 16:00)",
        });
      }}
    >
      <div className="form-group">
        <label className="form-label" htmlFor="dm-user">
          Select Office Staff Member *
        </label>
        <select ref={userRef} id="dm-user" className="form-input" required>
          {officeStaff.length === 0 ? (
            <option disabled value="">
              No staff assigned to office branch
            </option>
          ) : (
            officeStaff.map((s) => (
              <option key={s.userId} value={s.userId}>
                {s.user.name} ({s.officeRole})
              </option>
            ))
          )}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="dm-role">
            Department Role *
          </label>
          <select ref={roleRef} id="dm-role" className="form-input" defaultValue="Operations Specialist">
            <option value="Department Lead">Department Lead</option>
            <option value="Senior Specialist">Senior Specialist</option>
            <option value="Operations Specialist">Operations Specialist</option>
            <option value="Field Operator">Field Operator</option>
            <option value="Support Technician">Support Technician</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="dm-shift">
            Shift Rotation
          </label>
          <select ref={shiftRef} id="dm-shift" className="form-input" defaultValue="Morning (08:00 - 16:00)">
            <option value="Morning (08:00 - 16:00)">Morning (08:00 - 16:00)</option>
            <option value="Evening (14:00 - 22:00)">Evening (14:00 - 22:00)</option>
            <option value="Night (22:00 - 06:00)">Night (22:00 - 06:00)</option>
          </select>
        </div>
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "16px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-submit-dm">
          Assign to Department
        </button>
      </div>
    </form>
  );
}

export function DepartmentView({ deptId }: { deptId?: string }) {
  const { store, mutate } = useQrewStore();
  const { openModal, closeModal, showToast } = useUiFeedback();

  const dept = store.getDepartmentById(deptId) || store.getDepartments()[0];
  if (!dept) {
    return (
      <div className="empty-state">
        <div className="empty-title">Department Not Found</div>
        <div className="empty-desc">Provision a department in the Office Configuration Centre first.</div>
      </div>
    );
  }

  const office = store.getOfficeById(dept.officeId) || { name: "Office Branch", id: dept.officeId, tenantId: "ten_sst" };
  const tenant = store.getTenantById(office.tenantId) || { name: "Tenant Organization", id: office.tenantId };
  const deptMembers = store.getDepartmentMembers(dept.id);
  const tasks = store.getTasksByDepartment(dept.id);
  const onDutyCount = deptMembers.filter((m) => m.status === "On Duty").length;
  const pendingTasksCount = tasks.filter((t) => t.status !== "Completed").length;

  const openCreateTaskModal = () => {
    openModal({
      title: `Add Operational Task to ${dept.name}`,
      body: (
        <CreateDeptTaskForm
          members={deptMembers}
          onCancel={closeModal}
          onSubmit={({ title, category, priority, dueTime, userId }) => {
            mutate((s) => s.createMemberTask(userId, dept.id, title, priority, dueTime, category));
            closeModal();
            showToast("Task added to department operational queue.", "success");
          }}
        />
      ),
    });
  };

  const openAssignMemberModal = () => {
    const officeObj = store.getOfficeById(dept.officeId);
    const officeStaff = officeObj ? store.getOfficeStaff(officeObj.id) : [];
    openModal({
      title: `Assign Staff to ${dept.name}`,
      body: (
        <AssignDeptMemberForm
          officeStaff={officeStaff}
          onCancel={closeModal}
          onSubmit={({ userId, role, shift }) => {
            mutate((s) => s.addDepartmentMember(dept.id, userId, role, shift));
            closeModal();
            showToast("Staff member assigned to department roster.", "success");
          }}
        />
      ),
    });
  };

  return (
    <>
      {/* Department Header */}
      <div className="dept-header-card">
        <div className="dept-header-left">
          <div className="dept-badge-icon">{dept.code}</div>
          <div className="dept-title-group">
            <div className="dept-breadcrumb">
              <Link href={`/tenant-landing/${tenant.id}`} style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>
                {tenant.name}
              </Link>
              <span>/</span>
              <Link
                href={`/office/dashboard?tenantId=${tenant.id}&officeId=${office.id}`}
                style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
              >
                {office.name}
              </Link>
              <span>/</span>
              <span style={{ color: "var(--color-text-primary)", fontWeight: 600 }}>Department Hub</span>
            </div>
            <h2>{dept.name}</h2>
            <div style={{ fontSize: "12.5px", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "12px", marginTop: "2px" }}>
              <span>
                Supervisor: <strong style={{ color: "var(--color-text-primary)" }}>{dept.leadName}</strong>
              </span>
              <span>
                Status: <StatusBadge status={dept.status} />
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href={`/tenant-landing/${tenant.id}`} className="btn btn-secondary btn-sm">
            ← {tenant.name} Landing
          </Link>
          <button type="button" className="btn btn-secondary btn-sm" id="btn-add-dept-task" onClick={openCreateTaskModal}>
            <QrewIcon name="plus" /> Add Task to Queue
          </button>
          <button type="button" className="btn btn-primary btn-sm" id="btn-assign-dept-member" onClick={openAssignMemberModal}>
            <QrewIcon name="users" /> Assign Staff
          </button>
        </div>
      </div>

      {/* Department KPIs */}
      <div className="dept-kpi-row" style={{ margin: "20px 0" }}>
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Assigned Personnel</span>
            <div className="metric-icon-wrap">
              <QrewIcon name="users" />
            </div>
          </div>
          <div className="metric-value-row">
            <div className="metric-value">{deptMembers.length}</div>
            <div className="metric-subtext">Capacity: {dept.capacity} staff</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Active On Duty</span>
            <div className="metric-icon-wrap" style={{ color: "var(--color-success)" }}>
              <QrewIcon name="check" />
            </div>
          </div>
          <div className="metric-value-row">
            <div className="metric-value">{onDutyCount}</div>
            <div className="metric-subtext">Currently on shift</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Queue Backlog</span>
            <div className="metric-icon-wrap" style={{ color: "var(--color-accent)" }}>
              <QrewIcon name="audit" />
            </div>
          </div>
          <div className="metric-value-row">
            <div className="metric-value">{pendingTasksCount}</div>
            <div className="metric-subtext">Tasks pending execution</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Shift Coverage</span>
            <div className="metric-icon-wrap">
              <QrewIcon name="overview" />
            </div>
          </div>
          <div className="metric-value-row">
            <div className="metric-value">100%</div>
            <div className="metric-subtext">Rotations active</div>
          </div>
        </div>
      </div>

      {/* Staff Roster */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 className="card-title">Department Personnel Roster</h2>
            <p className="card-subtitle">Staff assigned to this department with specialized operational roles</p>
          </div>
          <span className="badge" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", fontSize: "11.5px" }}>
            {deptMembers.length} Active Staff
          </span>
        </div>
        <div className="table-wrapper" style={{ border: "none" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Personnel Name</th>
                <th>Email</th>
                <th>Department Role</th>
                <th>Assigned Shift</th>
                <th>Duty Status</th>
                <th style={{ textAlign: "right" }}>Member Workspace</th>
              </tr>
            </thead>
            <tbody>
              {deptMembers.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title="No Personnel Assigned"
                      description="Assign staff members to this department to build the operational team."
                    />
                  </td>
                </tr>
              ) : (
                deptMembers.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div className="user-avatar" style={{ width: "28px", height: "28px", fontSize: "11px" }}>
                          {m.user.name.charAt(0)}
                        </div>
                        <strong>{m.user.name}</strong>
                      </div>
                    </td>
                    <td>{m.user.email}</td>
                    <td>
                      <RoleBadge roleName={m.deptRole} level="office" />
                    </td>
                    <td>{m.shift}</td>
                    <td>
                      <StatusBadge status={m.status === "On Duty" ? "Active" : "Suspended"} />
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        href={`/member/overview?userId=${m.userId}`}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: "11.5px", padding: "3px 8px", gap: "5px", display: "inline-flex", alignItems: "center" }}
                        title={`Launch Personal Workspace for ${m.user.name}`}
                      >
                        <span>Personal Workspace</span>
                        <span style={{ fontSize: "10px" }}>→</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operational Queue */}
      <div className="card">
        <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 className="card-title">Daily Operational Task Queue</h2>
            <p className="card-subtitle">Assigned tasks and field duties running across the current operational window</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" id="btn-quick-add-task" onClick={openCreateTaskModal}>
            <QrewIcon name="plus" /> New Task
          </button>
        </div>
        <div className="card-body">
          <div className="dept-queue-grid">
            {tasks.length === 0 ? (
              <div style={{ padding: "24px", textAlign: "center", color: "var(--color-text-muted)", fontSize: "13px" }}>
                No operational tasks currently in queue. Add the first task above.
              </div>
            ) : (
              tasks.map((t) => (
                <div key={t.id} className="dept-task-card">
                  <div className="dept-task-left">
                    <button
                      type="button"
                      className="member-checklist-checkbox toggle-task-btn"
                      title="Toggle status"
                      style={
                        t.status === "Completed"
                          ? { background: "var(--color-accent)", borderColor: "var(--color-accent)", color: "#fff" }
                          : undefined
                      }
                      onClick={() => {
                        const updated = mutate((s) => s.toggleTaskStatus(t.id));
                        if (updated) showToast(`Task status updated to ${updated.status}.`, "success");
                      }}
                    >
                      {t.status === "Completed" ? <QrewIcon name="check" /> : null}
                    </button>
                    <div>
                      <div
                        className="dept-task-title"
                        style={t.status === "Completed" ? { textDecoration: "line-through", opacity: 0.7 } : undefined}
                      >
                        {t.title}
                      </div>
                      <div className="dept-task-meta">
                        <span>
                          Category: <strong>{t.category}</strong>
                        </span>
                        <span style={{ margin: "0 6px" }}>•</span>
                        <span>
                          Due: <strong>{t.dueTime}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="dept-task-actions">
                    <span
                      className={`badge ${t.priority === "High" ? "badge-role platform" : "badge-role tenant"}`}
                      style={{ fontSize: "10.5px" }}
                    >
                      {t.priority}
                    </span>
                    <StatusBadge status={t.status === "Completed" ? "Active" : "Suspended"} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
