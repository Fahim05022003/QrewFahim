import type { DataStore } from "./data-store";
import type { Department, Office, PanelUserInfo, Tenant, WorkspaceId } from "./types";

export interface PanelThemeSpec {
  name: string;
  primaryAccent: string;
  lightAccent: string;
  hoverAccent: string;
}

// Exact PANEL_THEMES from QrewFahim/core/app.js & styles/tokens.css
export const PANEL_THEMES: Record<string, PanelThemeSpec> = {
  platform: {
    name: "Platform Admin Panel",
    primaryAccent: "#9E5334",
    lightAccent: "#F5EAE4",
    hoverAccent: "#EBD8CD",
  },
  "super-admin": {
    name: "Super Admin",
    primaryAccent: "#713B2B",
    lightAccent: "#F2E7E1",
    hoverAccent: "#E3CEBF",
  },
  tenant: {
    name: "Tenant Workspace",
    primaryAccent: "#B77942",
    lightAccent: "#F8EFE3",
    hoverAccent: "#EEDCC8",
  },
  office: {
    name: "Office Workspace",
    primaryAccent: "#65734B",
    lightAccent: "#EEF0E5",
    hoverAccent: "#D8DDC7",
  },
  "office-admin": {
    name: "Office Admin Panel",
    primaryAccent: "#A34F43",
    lightAccent: "#F6E9E6",
    hoverAccent: "#EBCBCA",
  },
  "office-config": {
    name: "Office Config",
    primaryAccent: "#78618A",
    lightAccent: "#F0EBF4",
    hoverAccent: "#DFD3EB",
  },
  "ui-components": {
    name: "UI Components",
    primaryAccent: "#9E5334",
    lightAccent: "#F5EAE4",
    hoverAccent: "#EBD8CD",
  },
};

export interface SidebarNavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  active: boolean;
  dividerBefore?: boolean;
}

export interface SidebarPickerOption {
  value: string;
  label: string;
}

export interface SidebarConfig {
  brandHome: "platform" | "tenant";
  logoText: string;
  logoBg: string;
  brandName: string;
  brandBadge: string;
  brandTitle: string;
  picker: {
    label: string;
    value: string;
    options: SidebarPickerOption[];
    buildHref: (value: string) => string;
  } | null;
  navItems: SidebarNavItem[];
  footerLink: {
    href: string;
    label: string;
    icon: string;
    tooltip: string;
  } | null;
}

export interface WorkspaceContext {
  workspace: WorkspaceId;
  view: string;
  tenantId: string;
  officeId: string;
  deptId: string;
  userId: string;
  tenant: (Tenant & { offices: (Office & { staffCount: number })[]; members: ReturnType<DataStore["getTenantMembers"]>; officeCount: number; memberCount: number }) | null;
  office: ReturnType<DataStore["getOfficeById"]>;
  dept: Department | null;
}

export function getTenantDomain(store: DataStore, tenantId?: string): string {
  const targetId = !tenantId || tenantId === "ten_ctg" ? "ten_sst" : tenantId;
  const tenant = store.getTenantById(targetId) || store.getTenants()[0];
  if (tenant && tenant.domain) return tenant.domain;
  return "sst.com";
}

export function getOfficeDomain(office?: { id?: string; name?: string } | null): string {
  const isMongla =
    office && (office.id === "off_mgl_port" || (office.name && office.name.toLowerCase().includes("mongla")));
  return isMongla ? "sst.mgl.com" : "sst.ctg.com";
}

export function buildWorkspaceContext(
  store: DataStore,
  workspace: WorkspaceId,
  view: string,
  ids: { tenantId?: string; officeId?: string; deptId?: string; userId?: string } = {}
): WorkspaceContext {
  const tenants = store.getTenants();
  let tenantId = ids.tenantId || (tenants[0]?.id ?? "ten_sst");
  let officeId = ids.officeId || "off_ctg_port";
  let deptId = ids.deptId || "dept_ctg_ops";
  let userId = ids.userId || "usr_nusrat";

  if (ids.deptId) {
    const linkedDept = store.getDepartmentById(ids.deptId);
    const linkedOffice = linkedDept ? store.getOfficeById(linkedDept.officeId) : null;
    if (linkedOffice) {
      officeId = linkedOffice.id;
      tenantId = linkedOffice.tenantId;
    }
  }

  if (ids.userId && !ids.officeId) {
    const staffEntry = (store.data.officeStaff || []).find((os) => os.userId === ids.userId);
    if (staffEntry) {
      officeId = staffEntry.officeId;
      if (!ids.tenantId) tenantId = staffEntry.tenantId;
    }
  }

  if (tenants.length > 0 && !tenants.some((t) => t.id === tenantId) && tenantId !== "ten_ctg") {
    // Keep explicit invalid tenantId if route targets /tenant?id=... so RenderNotFound displays cleanly when intended
    if (workspace !== "tenant") {
      tenantId = tenants[0].id;
    }
  }

  const tenant = store.getTenantById(tenantId);
  const officesForTenant = tenant ? store.getOfficesByTenant(tenant.id) : [];
  if (officesForTenant.length > 0 && !officesForTenant.some((o) => o.id === officeId)) {
    officeId = officesForTenant[0].id;
  }

  const office = store.getOfficeById(officeId) || (tenant && officesForTenant[0] ? store.getOfficeById(officesForTenant[0].id) : null);
  const depts = office ? store.getDepartments(office.id) : [];
  if (depts.length > 0 && !depts.some((d) => d.id === deptId)) {
    deptId = depts[0].id;
  }
  const dept = store.getDepartmentById(deptId) || depts[0] || null;
  if (!userId) userId = "usr_nusrat";

  return {
    workspace,
    view,
    tenantId: tenant?.id || tenantId,
    officeId: office?.id || officeId,
    deptId: dept?.id || deptId,
    userId,
    tenant,
    office,
    dept,
  };
}

export function getDomainBadge(
  store: DataStore,
  ctx: WorkspaceContext,
  isProfile = false,
  profileTab = "profile"
): { text: string; dotColor: string } {
  const ws = ctx.workspace;
  const view = ctx.view;

  if (isProfile) {
    let text = `app.qrew.com/admin/setting/${profileTab}`;
    if (ws === "super-admin") text = `app.qrew.com/super-admin/setting/${profileTab}`;
    else if (ws === "tenant") {
      const tenantName = ctx.tenant?.name ? ctx.tenant.name.toLowerCase() : "sst";
      text = `app.${tenantName}.com/tenants/setting/${profileTab}`;
    } else if (ws === "office") {
      text = `${getOfficeDomain(ctx.office)}/office/setting/${profileTab}`;
    } else if (ws === "office-admin") {
      text = `${getOfficeDomain(ctx.office)}/office-admin/setting/${profileTab}`;
    } else if (ws === "office-config") {
      text = `app.qrew.com/office-config/setting/${profileTab}`;
    } else if (ws === "ui-components") {
      text = `app.qrew.com/ui-components/setting/${profileTab}`;
    } else if (ws === "department") {
      text = `${getOfficeDomain(ctx.office)}/department/setting/${profileTab}`;
    } else if (ws === "member") {
      text = `${getOfficeDomain(ctx.office)}/member/setting/${profileTab}`;
    }
    return { text, dotColor: "var(--panel-accent, #9E5334)" };
  }

  if (ws === "super-admin") {
    return { text: `app.qrew.com/super-admin/${view || "permission-catalog"}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "tenant") {
    const tenantName = ctx.tenant?.name ? ctx.tenant.name.toLowerCase() : "sst";
    const subPath = view && view !== "overview" ? `/${view}` : "";
    return { text: `app.${tenantName}.com${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "office") {
    const subPath = view && view !== "dashboard" && view !== "overview" ? `/${view}` : "";
    return { text: `${getOfficeDomain(ctx.office)}${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "office-admin") {
    const subPath = view && view !== "overview" ? `/${view}` : "";
    return { text: `${getOfficeDomain(ctx.office)}/admin${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "office-config") {
    const subPath = view ? `/${view}` : "";
    return { text: `app.qrew.com/office-config${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "ui-components") {
    const subPath = view ? `/${view}` : "";
    return { text: `app.qrew.com/ui-components${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "department") {
    const subPath = view && view !== "overview" ? `/${view}` : "";
    return { text: `${getOfficeDomain(ctx.office)}/department${subPath}`, dotColor: "var(--panel-accent)" };
  }
  if (ws === "member") {
    const subPath = view && view !== "overview" ? `/${view}` : "";
    return { text: `${getOfficeDomain(ctx.office)}/member${subPath}`, dotColor: "var(--panel-accent)" };
  }

  const subPath = view && view !== "overview" ? `/${view}` : "";
  return { text: `app.qrew.com/admin${subPath}`, dotColor: "var(--panel-accent)" };
}

export function getPanelUserInfo(
  store: DataStore,
  workspace: WorkspaceId,
  ctx: Pick<WorkspaceContext, "tenant" | "dept" | "userId">,
  overrides: Record<string, Partial<PanelUserInfo>> = {}
): PanelUserInfo {
  let defaultInfo: PanelUserInfo;

  if (workspace === "platform") {
    defaultInfo = { name: "Sakib", role: "Platform Admin", email: "sakib@qrew.io", avatar: "S", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "super-admin") {
    defaultInfo = { name: "Sakib", role: "Super Admin", email: "sakib@qrew.io", avatar: "S", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "tenant") {
    const ownerName = ctx.tenant?.ownerName || "Rafiqul Islam";
    const ownerEmail = ctx.tenant?.ownerEmail || "rafiq@sst.com";
    defaultInfo = {
      name: ownerName,
      role: "Tenant Admin",
      email: ownerEmail,
      avatar: ownerName.charAt(0).toUpperCase(),
      avatarBg: "var(--panel-accent)",
    };
  } else if (workspace === "office-admin") {
    defaultInfo = { name: "Jack Rahman", role: "Office Admin", email: "jack@sst.com", avatar: "J", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "office") {
    defaultInfo = { name: "Jack Rahman", role: "Office Manager", email: "jack@sst.com", avatar: "J", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "office-config") {
    defaultInfo = { name: "Jack Rahman", role: "Office Admin", email: "jack@sst.com", avatar: "J", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "ui-components") {
    defaultInfo = { name: "Sakib", role: "UI Designer", email: "sakib@qrew.io", avatar: "S", avatarBg: "var(--panel-accent)" };
  } else if (workspace === "department") {
    const leadName = ctx.dept?.leadName || "Jack Rahman";
    defaultInfo = {
      name: leadName,
      role: "Department Lead",
      email: "lead@sst.com",
      avatar: leadName.charAt(0).toUpperCase(),
      avatarBg: "var(--color-accent)",
    };
  } else if (workspace === "member") {
    const member = store.getUserById(ctx.userId);
    const memName = member?.name || "Nusrat Jahan";
    const memEmail = member?.email || "nusrat@sst.com";
    defaultInfo = {
      name: memName,
      role: "Office Staff",
      email: memEmail,
      avatar: memName.charAt(0).toUpperCase(),
      avatarBg: "var(--color-text-muted)",
    };
  } else {
    defaultInfo = { name: "Sakib", role: "Platform Admin", email: "sakib@qrew.io", avatar: "S", avatarBg: "var(--color-dark)" };
  }

  if (overrides && overrides[workspace]) {
    return { ...defaultInfo, ...overrides[workspace] };
  }
  return defaultInfo;
}

export function getSidebarConfig(store: DataStore, ctx: WorkspaceContext): SidebarConfig {
  const { workspace, view, tenant, office, dept, tenantId, officeId, deptId } = ctx;

  if (workspace === "ui-components") {
    const activeView = view === "table" ? "table" : "overview";
    return {
      brandHome: "platform",
      logoText: "Q",
      logoBg: "var(--panel-accent, var(--color-accent))",
      brandName: "Qrew",
      brandBadge: "UI Components",
      brandTitle: "Go to Platform Landing Page (qrew.com)",
      picker: null,
      navItems: [
        { id: "overview", label: "Overview", href: "/ui-components/overview", icon: "overview", active: activeView === "overview" },
        { id: "table", label: "Table", href: "/ui-components/table", icon: "table", active: activeView === "table" },
      ],
      footerLink: null,
    };
  }

  if (workspace === "super-admin") {
    return {
      brandHome: "platform",
      logoText: "Q",
      logoBg: "var(--panel-accent, var(--color-accent))",
      brandName: "Qrew",
      brandBadge: "Super Admin",
      brandTitle: "Go to Platform Landing Page (qrew.com)",
      picker: null,
      navItems: [
        {
          id: "permission-catalog",
          label: "Permission Catalog",
          href: "/super-admin/permission-catalog",
          icon: "shield",
          active: view === "permission-catalog",
        },
        {
          id: "platform-settings",
          label: "Platform settings",
          href: "/super-admin/platform-settings",
          icon: "settings",
          active: view === "platform-settings" || view === "platform-setting",
        },
      ],
      footerLink: {
        href: "/platform/overview",
        label: "← Platform Admin",
        icon: "chevronLeft",
        tooltip: "Platform Admin",
      },
    };
  }

  if (workspace === "tenant") {
    const initial = tenant ? tenant.name.charAt(0).toUpperCase() : "T";
    return {
      brandHome: "tenant",
      logoText: initial,
      logoBg: "var(--panel-accent, var(--color-warning))",
      brandName: tenant ? tenant.name : "Tenant",
      brandBadge: "Tenant Workspace",
      brandTitle: `Go to ${tenant ? tenant.name : "Tenant"} Landing Page (${getTenantDomain(store, tenantId)})`,
      picker: null,
      navItems: [
        { id: "overview", label: "Overview", href: `/tenant/overview?id=${tenantId}`, icon: "overview", active: view === "overview" },
        { id: "offices", label: "Offices", href: `/tenant/offices?id=${tenantId}`, icon: "offices", active: view === "offices" },
        { id: "members", label: "Members", href: `/tenant/members?id=${tenantId}`, icon: "users", active: view === "members", dividerBefore: true },
        { id: "roles", label: "Tenant Roles", href: `/tenant/roles?id=${tenantId}`, icon: "roles", active: view === "roles" },
        { id: "settings", label: "Settings", href: `/tenant/settings?id=${tenantId}`, icon: "settings", active: view === "settings", dividerBefore: true },
      ],
      footerLink: null,
    };
  }

  if (workspace === "office") {
    const initial = tenant ? tenant.name.charAt(0).toUpperCase() : "S";
    const officesInTenant = tenant ? store.getOfficesByTenant(tenant.id) : [];
    return {
      brandHome: "tenant",
      logoText: initial,
      logoBg: "var(--panel-accent, var(--color-info))",
      brandName: tenant ? tenant.name : "SST",
      brandBadge: office ? office.name : "Chittagong Port Office",
      brandTitle: `Go to ${tenant ? tenant.name : "Tenant"} Landing Page (${getTenantDomain(store, tenantId)})`,
      picker: {
        label: "",
        value: office?.id || officeId,
        options: officesInTenant.map((o) => ({ value: o.id, label: o.name })),
        buildHref: (nextOfficeId) => `/office/dashboard?tenantId=${tenantId}&officeId=${nextOfficeId}`,
      },
      navItems: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: `/office/dashboard?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "overview",
          active: view === "dashboard" || view === "overview",
        },
        { id: "clients", label: "Clients", href: `/office/clients?tenantId=${tenantId}&officeId=${officeId}`, icon: "users", active: view === "clients", dividerBefore: true },
        { id: "files", label: "Files", href: `/office/files?tenantId=${tenantId}&officeId=${officeId}`, icon: "file", active: view === "files" },
        { id: "financials", label: "Financials", href: `/office/financials?tenantId=${tenantId}&officeId=${officeId}`, icon: "dollar", active: view === "financials" },
        { id: "staffs", label: "Staffs", href: `/office/staffs?tenantId=${tenantId}&officeId=${officeId}`, icon: "users", active: view === "staffs" || view === "staff", dividerBefore: true },
      ],
      footerLink: {
        href: `/office-admin/overview?tenantId=${tenantId}&officeId=${officeId}`,
        label: "Office Admin Panel →",
        icon: "settings",
        tooltip: "Office Admin",
      },
    };
  }

  if (workspace === "office-admin") {
    const initial = tenant ? tenant.name.charAt(0).toUpperCase() : "S";
    const officesInTenant = tenant ? store.getOfficesByTenant(tenant.id) : [];
    const officeName = office ? office.name : "Chittagong Port Office";
    return {
      brandHome: "tenant",
      logoText: initial,
      logoBg: "var(--panel-accent, var(--color-accent))",
      brandName: tenant ? tenant.name : "SST",
      brandBadge: `${officeName} Admin`,
      brandTitle: `Go to ${tenant ? tenant.name : "Tenant"} Landing Page (${getTenantDomain(store, tenantId)})`,
      picker: {
        label: "",
        value: office?.id || officeId,
        options: officesInTenant.map((o) => ({ value: o.id, label: o.name })),
        buildHref: (nextOfficeId) => `/office-admin/${view || "overview"}?tenantId=${tenantId}&officeId=${nextOfficeId}`,
      },
      navItems: [
        { id: "overview", label: "Overview", href: `/office-admin/overview?tenantId=${tenantId}&officeId=${officeId}`, icon: "overview", active: view === "overview" },
        { id: "invoice", label: "Invoice", href: `/office-admin/invoice?tenantId=${tenantId}&officeId=${officeId}`, icon: "invoice", active: view === "invoice" },
        {
          id: "staffs-management",
          label: "Staffs Management",
          href: `/office-admin/staffs-management?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "users",
          active: view === "staffs-management" || view === "staff",
          dividerBefore: true,
        },
      ],
      footerLink: null,
    };
  }

  if (workspace === "office-config") {
    const allOffices: Array<{ id: string; tenantId: string; name: string }> = [];
    store.getTenants().forEach((t) => {
      store.getOfficesByTenant(t.id).forEach((o) => {
        allOffices.push({ id: o.id, tenantId: t.id, name: o.name });
      });
    });
    return {
      brandHome: "platform",
      logoText: "⚙",
      logoBg: "var(--panel-accent, var(--color-accent))",
      brandName: office ? office.name : "Office Config",
      brandBadge: "Configuration Centre",
      brandTitle: "Go to Platform Landing Page (qrew.com)",
      picker: {
        label: "",
        value: office?.id || officeId,
        options: allOffices.map((o) => ({ value: o.id, label: o.name })),
        buildHref: (nextOfficeId) => {
          const matched = store.getOfficeById(nextOfficeId);
          const tid = matched?.tenantId || tenantId;
          return `/office-config/invoice-templates?tenantId=${tid}&officeId=${nextOfficeId}`;
        },
      },
      navItems: [
        {
          id: "invoice-templates",
          label: "Invoice Templates",
          href: `/office-config/invoice-templates?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "invoice",
          active: view === "invoice-templates",
        },
        {
          id: "roles-permissions",
          label: "Roles and Permissions",
          href: `/office-config/roles-permissions?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "shield",
          active: view === "roles-permissions" || view === "roles",
        },
        {
          id: "customize-fields",
          label: "Customize fields",
          href: `/office-config/customize-fields?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "settings",
          active: view === "customize-fields",
          dividerBefore: true,
        },
        {
          id: "plans-entitlements",
          label: "Plans and Entitlement",
          href: `/office-config/plans-entitlements?tenantId=${tenantId}&officeId=${officeId}`,
          icon: "layers",
          active: view === "plans-entitlements" || view === "plans",
        },
      ],
      footerLink: null,
    };
  }

  if (workspace === "department") {
    const activeDept = dept || { name: "Department", code: "DEP", id: deptId };
    const deptsInOffice = office ? store.getDepartments(office.id) : [];
    return {
      brandHome: "tenant",
      logoText: activeDept.code || "D",
      logoBg: "var(--color-accent)",
      brandName: activeDept.name,
      brandBadge: "Department Workspace",
      brandTitle: `Go to ${tenant ? tenant.name : "Tenant"} Landing Page (${getTenantDomain(store, tenantId)})`,
      picker: {
        label: `Departments (${office ? office.name : ""})`,
        value: activeDept.id,
        options: deptsInOffice.map((d) => ({ value: d.id, label: `${d.name} [${d.code}]` })),
        buildHref: (nextDeptId) => `/department/overview?deptId=${nextDeptId}`,
      },
      navItems: [
        { id: "overview", label: "Overview & KPIs", href: `/department/overview?deptId=${deptId}`, icon: "overview", active: view === "overview" },
        { id: "members", label: "Staff Roster", href: `/department/members?deptId=${deptId}`, icon: "users", active: view === "members", dividerBefore: true },
        { id: "queue", label: "Operational Queue", href: `/department/queue?deptId=${deptId}`, icon: "audit", active: view === "queue" },
      ],
      footerLink: null,
    };
  }

  if (workspace === "member") {
    const memberUser = store.getUserById(ctx.userId) || { id: "usr_nusrat", name: "Staff Member" };
    return {
      brandHome: "tenant",
      logoText: memberUser.name ? memberUser.name.charAt(0).toUpperCase() : "M",
      logoBg: "var(--color-accent)",
      brandName: memberUser.name,
      brandBadge: "Member Workspace",
      brandTitle: `Go to ${tenant ? tenant.name : "Tenant"} Landing Page (${getTenantDomain(store, tenantId)})`,
      picker: null,
      navItems: [
        { id: "overview", label: "Schedule & Tasks", href: `/member/overview?userId=${memberUser.id}`, icon: "users", active: true },
      ],
      footerLink: null,
    };
  }

  // Default: platform
  return {
    brandHome: "platform",
    logoText: "Q",
    logoBg: "var(--panel-accent, var(--color-accent))",
    brandName: "Qrew",
    brandBadge: "Platform Admin",
    brandTitle: "Go to Platform Landing Page (qrew.com)",
    picker: null,
    navItems: [
      { id: "overview", label: "Overview", href: "/platform/overview", icon: "overview", active: view === "overview" },
      { id: "tenants", label: "Tenants", href: "/platform/tenants", icon: "tenants", active: view === "tenants" },
      { id: "platform-access", label: "Platform Access", href: "/platform/platform-access", icon: "users", active: view === "platform-access", dividerBefore: true },
      { id: "permission-access", label: "Permission Access", href: "/platform/permission-access", icon: "shield", active: view === "permission-access" },
      { id: "template-defaults", label: "Template & Defaults", href: "/platform/template-defaults", icon: "layers", active: view === "template-defaults", dividerBefore: true },
      { id: "plans-entitlements", label: "Plans and Entitlements", href: "/platform/plans-entitlements", icon: "dollar", active: view === "plans-entitlements" },
      { id: "usage-analytics", label: "Usage & Analytics", href: "/platform/usage-analytics", icon: "activity", active: view === "usage-analytics", dividerBefore: true },
      { id: "audit-log", label: "Audit log", href: "/platform/audit-log", icon: "audit", active: view === "audit-log" || view === "audit-logs" },
      { id: "support-access", label: "Support Access", href: "/platform/support-access", icon: "users", active: view === "support-access", dividerBefore: true },
      { id: "system-health", label: "System Health and Incidents", href: "/platform/system-health", icon: "activity", active: view === "system-health" },
    ],
    footerLink: {
      href: "/super-admin/permission-catalog",
      label: "Super Admin →",
      icon: "shield",
      tooltip: "Super Admin",
    },
  };
}
