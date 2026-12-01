"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQrewStore } from "@/components/providers/StoreProvider";
import { useUiFeedback } from "@/components/providers/UiFeedbackProvider";
import { QrewIcon } from "@/components/ui/Icons";

function CreateMemberTaskForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (vals: { title: string; category: string; priority: "High" | "Normal" | "Low"; dueTime: string }) => void;
  onCancel: () => void;
}) {
  const titleRef = useRef<HTMLInputElement>(null);
  const catRef = useRef<HTMLSelectElement>(null);
  const prioRef = useRef<HTMLSelectElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);

  return (
    <form
      id="create-my-task-form"
      onSubmit={(e) => {
        e.preventDefault();
        const title = titleRef.current?.value.trim() || "";
        if (!title) return;
        onSubmit({
          title,
          category: catRef.current?.value || "Operations",
          priority: (prioRef.current?.value as "High" | "Normal" | "Low") || "Normal",
          dueTime: dueRef.current?.value.trim() || "Today, 04:30 PM",
        });
      }}
    >
      <div className="form-group">
        <label className="form-label" htmlFor="my-task-title">
          Duty Description *
        </label>
        <input
          ref={titleRef}
          type="text"
          id="my-task-title"
          className="form-input"
          placeholder="e.g. Conduct daily dock equipment audit"
          required
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="my-task-category">
            Category
          </label>
          <select ref={catRef} id="my-task-category" className="form-input" defaultValue="Operations">
            <option value="Operations">Operations</option>
            <option value="Inspection">Inspection</option>
            <option value="Compliance">Compliance</option>
            <option value="Safety">Safety</option>
            <option value="Reporting">Reporting</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="my-task-priority">
            Priority
          </label>
          <select ref={prioRef} id="my-task-priority" className="form-input" defaultValue="Normal">
            <option value="High">High</option>
            <option value="Normal">Normal</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="my-task-due">
          Due Time
        </label>
        <input ref={dueRef} type="text" id="my-task-due" className="form-input" defaultValue="Today, 04:30 PM" />
      </div>
      <div className="modal-footer" style={{ padding: "16px 0 0", marginTop: "16px" }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="btn-save-my-task">
          Add Duty
        </button>
      </div>
    </form>
  );
}

export function MemberView({ userId }: { userId?: string }) {
  const router = useRouter();
  const { store, mutate } = useQrewStore();
  const { openModal, closeModal, showToast } = useUiFeedback();

  const user = (userId ? store.getUserById(userId) : null) || store.getUserById("usr_nusrat") || store.getUsers()[0];
  if (!user) return null;

  const officeStaffEntry = (store.data.officeStaff || []).find((os) => os.userId === user.id) || {
    officeId: "off_ctg_port",
    tenantId: "ten_sst",
    officeRole: "Office Staff",
  };
  const office = store.getOfficeById(officeStaffEntry.officeId) || { name: "Chittagong Port Office", id: "off_ctg_port" };
  const tenant = store.getTenantById(officeStaffEntry.tenantId) || { name: "SST", id: "ten_sst" };

  const deptMemberEntry = (store.data.departmentMembers || []).find((dm) => dm.userId === user.id);
  const dept = deptMemberEntry
    ? store.getDepartmentById(deptMemberEntry.deptId) || store.getDepartments(office.id)[0]
    : store.getDepartments(office.id)[0] || { name: "Port Operations", code: "OPS", id: "dept_ctg_ops", leadName: "Rafiqul Islam" };

  const tasks = store.getMemberTasks(user.id);
  const activities = store.getMemberActivities(user.id);
  const completedTasksCount = tasks.filter((t) => t.status === "Completed").length;

  const openAddTaskModal = () => {
    openModal({
      title: "Add Duty to My Daily Checklist",
      body: (
        <CreateMemberTaskForm
          onCancel={closeModal}
          onSubmit={({ title, category, priority, dueTime }) => {
            mutate((s) => s.createMemberTask(user.id, dept.id, title, priority, dueTime, category));
            closeModal();
            showToast("Duty added to your checklist.", "success");
          }}
        />
      ),
    });
  };

  return (
    <div className="member-workspace-layout">
      {/* Hero Profile & Status Card */}
      <div className="member-hero-card">
        <div className="member-identity">
          <div className="member-large-avatar">{user.name.charAt(0)}</div>
          <div className="member-identity-info">
            <div style={{ fontSize: "12px", color: "var(--color-text-muted)", marginBottom: "3px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Link href={`/tenant-landing/${tenant.id}`} style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>
                {tenant.name}
              </Link>
              <span>/</span>
              <Link href={`/office/dashboard?tenantId=${tenant.id}&officeId=${office.id}`} style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>
                {office.name}
              </Link>
              <span>/</span>
              <Link href={`/department/overview?deptId=${dept.id}`} style={{ color: "var(--color-text-muted)", textDecoration: "none" }}>
                {dept.name}
              </Link>
            </div>
            <h2>{user.name}</h2>
            <div className="member-identity-tags">
              <span className="badge badge-role office">{deptMemberEntry ? deptMemberEntry.deptRole : officeStaffEntry.officeRole}</span>
              <span
                className="badge"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                  fontSize: "11.5px",
                  color: "var(--color-text-primary)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {dept.code} Division
              </span>
              <span style={{ fontSize: "12.5px", color: "var(--color-text-muted)" }}>{user.email}</span>
            </div>
          </div>
        </div>

        <div className="member-shift-indicator">
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--color-text-muted)", fontWeight: 600 }}>
              Today&apos;s Assigned Shift
            </span>
            <strong style={{ fontSize: "13.5px", color: "var(--color-text-primary)" }}>
              {deptMemberEntry ? deptMemberEntry.shift : "Morning (08:00 - 16:00)"}
            </strong>
          </div>
          <div style={{ borderLeft: "1px solid var(--color-border)", paddingLeft: "12px", marginLeft: "6px" }}>
            <span className="badge badge-active" style={{ fontSize: "11px" }}>
              <span className="badge-dot" />
              Checked In
            </span>
          </div>
        </div>
      </div>

      {/* Quick Switch Member Buttons */}
      <div className="config-banner-card" style={{ padding: "12px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: "11.5px",
              fontWeight: 700,
              color: "var(--color-text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              marginRight: "4px",
            }}
          >
            Switch Member:
          </span>
          {store.getUsers().slice(0, 5).map((u) => (
            <button
              key={u.id}
              type="button"
              className={`btn btn-sm ${u.id === user.id ? "btn-primary" : "btn-secondary"} switch-member-btn`}
              onClick={() => router.push(`/member/overview?userId=${u.id}`)}
            >
              {u.name}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Link href={`/tenant-landing/${tenant.id}`} className="btn btn-secondary btn-sm">
            ← {tenant.name} Landing
          </Link>
          <Link href={`/department/overview?deptId=${dept.id}`} className="btn btn-secondary btn-sm">
            ← Return to Department Hub
          </Link>
        </div>
      </div>

      <div className="member-workspace-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
        {/* Left: Tasks */}
        <div className="card">
          <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 className="card-title">My Today&apos;s Assigned Duties</h2>
              <p className="card-subtitle">
                {completedTasksCount} of {tasks.length} duties completed today
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" id="btn-add-member-task" onClick={openAddTaskModal}>
              <QrewIcon name="plus" /> Add Task
            </button>
          </div>
          <div className="card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {tasks.length === 0 ? (
                <div style={{ padding: "24px", textAlign: "center", color: "var(--color-text-muted)", fontSize: "13px" }}>
                  No duties currently assigned for this shift. Add one above.
                </div>
              ) : (
                tasks.map((t) => (
                  <div key={t.id} className={`member-checklist-item${t.status === "Completed" ? " completed" : ""}`}>
                    <button
                      type="button"
                      className="member-checklist-checkbox member-toggle-task"
                      title="Toggle completion"
                      onClick={() => {
                        const updated = mutate((s) => s.toggleTaskStatus(t.id));
                        if (updated) showToast(`Task "${updated.title}" marked as ${updated.status}.`, "success");
                      }}
                    >
                      {t.status === "Completed" ? <QrewIcon name="check" /> : null}
                    </button>
                    <div className="member-checklist-content">
                      <div className="member-checklist-title">{t.title}</div>
                      <div className="member-checklist-sub">
                        <span>
                          Category: <strong>{t.category}</strong>
                        </span>
                        <span style={{ margin: "0 5px" }}>•</span>
                        <span>
                          Due: <strong>{t.dueTime}</strong>
                        </span>
                      </div>
                    </div>
                    <span
                      className={`badge ${t.priority === "High" ? "badge-role platform" : "badge-role tenant"}`}
                      style={{ fontSize: "10px" }}
                    >
                      {t.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Contacts & Activity */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ fontSize: "14.5px" }}>
                My Department &amp; Team
              </h2>
              <p className="card-subtitle">{dept.name} Division</p>
            </div>
            <div className="card-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="member-contact-card">
                  <div className="member-contact-avatar">L</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-primary)" }}>{dept.leadName}</div>
                    <div style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>Department Supervisor</div>
                  </div>
                </div>
                <div className="member-contact-card">
                  <div className="member-contact-avatar">M</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-primary)" }}>{office.name}</div>
                    <div style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>
                      Dispatch Desk ({officeStaffEntry.officeRole})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ fontSize: "14.5px" }}>
                Activity &amp; Timeclock
              </h2>
              <p className="card-subtitle">Recent shift events</p>
            </div>
            <div className="card-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {activities.length === 0 ? (
                  <div style={{ fontSize: "12.5px", color: "var(--color-text-muted)", textAlign: "center", padding: "12px" }}>
                    No shift activity recorded yet.
                  </div>
                ) : (
                  activities.slice(0, 4).map((a) => (
                    <div key={a.id} style={{ display: "flex", gap: "10px", fontSize: "12.5px" }}>
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--color-accent)", marginTop: "6px", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{a.title}</div>
                        <div style={{ color: "var(--color-text-muted)", fontSize: "11.5px" }}>{a.description}</div>
                        <div style={{ fontSize: "10.5px", color: "var(--color-text-muted)", marginTop: "2px" }}>{a.timestamp}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
