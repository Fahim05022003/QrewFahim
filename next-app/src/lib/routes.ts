import type { WorkspaceId } from "./types";

export interface ProfileRouteContext {
  tenantId?: string;
  officeId?: string;
  deptId?: string;
  userId?: string;
}

export interface ParsedRoute {
  workspace: WorkspaceId;
  view: string;
  isLanding: boolean;
  isProfile: boolean;
  profileTab: "profile" | "appearance" | "security";
  tenantId?: string;
  officeId?: string;
  deptId?: string;
  userId?: string;
}

const KNOWN_WORKSPACES = new Set<string>([
  "platform",
  "super-admin",
  "tenant",
  "office",
  "office-admin",
  "office-config",
  "ui-components",
  "department",
  "member",
]);

function normalizeProfileTab(tab: string | null): "profile" | "appearance" | "security" {
  if (tab === "appearance" || tab === "security") return tab;
  return "profile";
}

export function parseRouteFromPathname(
  pathname: string,
  searchParams?: URLSearchParams | null,
  fallbackWs: WorkspaceId = "platform"
): ParsedRoute {
  const cleanPath = (pathname || "/").split("?")[0].replace(/\/+$/, "") || "/";
  const segments = cleanPath === "/" ? [] : cleanPath.slice(1).split("/").map((s) => decodeURIComponent(s));

  const tenantParam = searchParams?.get("tenantId") || searchParams?.get("id") || undefined;
  const officeParam = searchParams?.get("officeId") || undefined;
  const deptParam = searchParams?.get("deptId") || undefined;
  const userParam = searchParams?.get("userId") || searchParams?.get("memberId") || undefined;

  if (segments.length === 0 || segments[0] === "landing") {
    return {
      workspace: "landing",
      view: "landing",
      isLanding: true,
      isProfile: false,
      profileTab: "profile",
    };
  }

  if (segments[0] === "tenant-landing") {
    return {
      workspace: "tenant-landing",
      view: "landing",
      isLanding: true,
      isProfile: false,
      profileTab: "profile",
      tenantId: segments[1] || tenantParam,
    };
  }

  if (segments[0] === "profile") {
    const wsParam = searchParams?.get("ws") || searchParams?.get("workspace") || searchParams?.get("from");
    const ws: WorkspaceId =
      wsParam && KNOWN_WORKSPACES.has(wsParam) ? (wsParam as WorkspaceId) : fallbackWs || "platform";
    return {
      workspace: ws,
      view: "profile",
      isLanding: false,
      isProfile: true,
      profileTab: normalizeProfileTab(searchParams?.get("tab") || null),
      tenantId: tenantParam,
      officeId: officeParam,
      deptId: deptParam,
      userId: userParam,
    };
  }

  const head = segments[0];

  if (head === "platform") {
    return {
      workspace: "platform",
      view: segments[1] || "overview",
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
    };
  }

  if (head === "super-admin") {
    return {
      workspace: "super-admin",
      view: segments[1] || "permission-catalog",
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
    };
  }

  if (head === "ui-components" || head === "ui-component") {
    return {
      workspace: "ui-components",
      view: segments[1] || "overview",
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
    };
  }

  if (head === "tenant") {
    // Support both /tenant/overview?id=ten_sst and /tenant/ten_sst/overview
    const tenantViews = new Set(["overview", "offices", "members", "roles", "settings"]);
    let tenantId = tenantParam;
    let view = "overview";
    if (segments[1]) {
      if (tenantViews.has(segments[1])) {
        view = segments[1];
      } else {
        tenantId = segments[1];
        view = segments[2] || "overview";
      }
    }
    return {
      workspace: "tenant",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      tenantId,
    };
  }

  if (head === "office") {
    const officeViews = new Set(["dashboard", "overview", "clients", "files", "financials", "staffs", "staff"]);
    let tenantId = tenantParam;
    let officeId = officeParam;
    let view = "dashboard";
    if (segments[1]) {
      if (officeViews.has(segments[1])) {
        view = segments[1];
      } else if (segments.length >= 3) {
        tenantId = segments[1];
        officeId = segments[2];
        view = segments[3] || "dashboard";
      }
    }
    return {
      workspace: "office",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      tenantId,
      officeId,
    };
  }

  if (head === "office-admin") {
    const adminViews = new Set(["overview", "invoice", "staffs-management", "staff"]);
    let tenantId = tenantParam;
    let officeId = officeParam;
    let view = "overview";
    if (segments[1]) {
      if (adminViews.has(segments[1])) {
        view = segments[1];
      } else if (segments.length >= 3) {
        tenantId = segments[1];
        officeId = segments[2];
        view = segments[3] || "overview";
      }
    }
    return {
      workspace: "office-admin",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      tenantId,
      officeId,
    };
  }

  if (head === "office-config") {
    const configViews = new Set(["invoice-templates", "roles-permissions", "roles", "customize-fields", "plans-entitlements", "plans"]);
    let tenantId = tenantParam;
    let officeId = officeParam;
    let view = "invoice-templates";
    if (segments[1]) {
      if (configViews.has(segments[1])) {
        view = segments[1];
      } else if (segments.length >= 3) {
        tenantId = segments[1];
        officeId = segments[2];
        view = segments[3] || "invoice-templates";
      }
    }
    return {
      workspace: "office-config",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      tenantId,
      officeId,
    };
  }

  if (head === "department") {
    const deptViews = new Set(["overview", "members", "queue"]);
    let deptId = deptParam;
    let view = "overview";
    if (segments[1]) {
      if (deptViews.has(segments[1])) {
        view = segments[1];
      } else {
        deptId = segments[1];
        view = segments[2] || "overview";
      }
    }
    return {
      workspace: "department",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      deptId,
    };
  }

  if (head === "member") {
    const memberViews = new Set(["overview"]);
    let userId = userParam;
    let view = "overview";
    if (segments[1]) {
      if (memberViews.has(segments[1])) {
        view = segments[1];
      } else {
        userId = segments[1];
        view = segments[2] || "overview";
      }
    }
    return {
      workspace: "member",
      view,
      isLanding: false,
      isProfile: false,
      profileTab: "profile",
      userId,
    };
  }

  return {
    workspace: "platform",
    view: "overview",
    isLanding: false,
    isProfile: false,
    profileTab: "profile",
  };
}

export function mapHashToPath(rawHash: string): string {
  const hash = (rawHash || "").replace(/^#/, "");
  if (!hash || hash === "landing") return "/";

  const [pathPart, queryString] = hash.split("?");
  const suffix = queryString ? `?${queryString}` : "";

  if (pathPart === "tenant-landing" || pathPart.startsWith("tenant-landing/")) {
    return `/${pathPart}${suffix}`;
  }
  if (pathPart === "profile" || pathPart.startsWith("profile/")) {
    return `/profile${suffix}`;
  }
  if (pathPart === "ui-components" || pathPart === "ui-component") {
    return `/ui-components/overview${suffix}`;
  }
  if (pathPart.startsWith("ui-components/")) {
    return `/${pathPart}${suffix}`;
  }
  if (pathPart.startsWith("ui-component/")) {
    return `/${pathPart.replace("ui-component/", "ui-components/")}${suffix}`;
  }
  if (pathPart === "super-admin") return `/super-admin/permission-catalog${suffix}`;
  if (pathPart === "permission-catalog") return `/super-admin/permission-catalog${suffix}`;
  if (pathPart === "platform-settings") return `/super-admin/platform-settings${suffix}`;
  if (pathPart.startsWith("super-admin/")) return `/${pathPart}${suffix}`;

  if (pathPart === "office-config") return `/office-config/invoice-templates${suffix}`;
  if (pathPart.startsWith("office-config/")) return `/${pathPart}${suffix}`;

  if (pathPart === "department") return `/department/overview${suffix}`;
  if (pathPart.startsWith("department/")) return `/${pathPart}${suffix}`;

  if (pathPart === "member") return `/member/overview${suffix}`;
  if (pathPart.startsWith("member/")) return `/${pathPart}${suffix}`;

  if (pathPart === "tenant" || pathPart === "tenant-details" || pathPart === "tenant-overview") {
    return `/tenant/overview${suffix}`;
  }
  if (pathPart === "tenant-offices") return `/tenant/offices${suffix}`;
  if (pathPart === "tenant-members") return `/tenant/members${suffix}`;
  if (pathPart === "tenant-roles") return `/tenant/roles${suffix}`;
  if (pathPart === "tenant-settings") return `/tenant/settings${suffix}`;
  if (pathPart.startsWith("tenant/")) return `/${pathPart}${suffix}`;

  if (pathPart === "office-admin" || pathPart === "office-admin-overview") return `/office-admin/overview${suffix}`;
  if (pathPart === "office-admin-invoice") return `/office-admin/invoice${suffix}`;
  if (pathPart === "office-admin-staff" || pathPart === "office-admin-staffs-management") {
    return `/office-admin/staffs-management${suffix}`;
  }
  if (pathPart.startsWith("office-admin/")) return `/${pathPart}${suffix}`;

  if (pathPart === "office" || pathPart === "office-details" || pathPart === "office-overview" || pathPart === "office-dashboard") {
    return `/office/dashboard${suffix}`;
  }
  if (pathPart === "office-clients") return `/office/clients${suffix}`;
  if (pathPart === "office-files") return `/office/files${suffix}`;
  if (pathPart === "office-financials") return `/office/financials${suffix}`;
  if (pathPart === "office-staffs" || pathPart === "office-staff") return `/office/staffs${suffix}`;
  if (pathPart.startsWith("office/")) return `/${pathPart}${suffix}`;

  if (pathPart === "tenants") return `/platform/tenants${suffix}`;
  if (pathPart === "platform") return `/platform/overview${suffix}`;
  if (pathPart.startsWith("platform/")) return `/${pathPart}${suffix}`;

  return `/platform/${pathPart}${suffix}`;
}
