import React from "react";
import type { RoleLevel } from "@/lib/types";
import { QrewIcon } from "./Icons";

export function StatusBadge({ status }: { status: string }) {
  const cls = status === "Active" ? "badge-active" : "badge-suspended";
  return (
    <span className={`badge ${cls}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}

export function RoleBadge({ roleName, level = "tenant" }: { roleName: string; level?: RoleLevel | string }) {
  return <span className={`badge-role ${level}`}>{roleName}</span>;
}

export function ActionBadge({ action }: { action: string }) {
  let cls = "action-update";
  if (action.includes("CREATE") || action.includes("ADD")) cls = "action-create";
  if (action.includes("DELETE") || action.includes("REMOVE")) cls = "action-delete";
  if (action.includes("STATUS")) cls = "action-status";
  return <span className={`badge-action ${cls}`}>{action}</span>;
}

export function EmptyState({
  title = "No records found",
  description = "There are no items matching this criteria.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <QrewIcon name="info" />
      </div>
      <div className="empty-title">{title}</div>
      <div className="empty-desc">{description}</div>
      {action ? <div style={{ marginTop: "6px" }}>{action}</div> : null}
    </div>
  );
}
