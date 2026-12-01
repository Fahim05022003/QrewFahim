export type EntityStatus = "Active" | "Suspended";

export type WorkspaceId =
  | "landing"
  | "tenant-landing"
  | "platform"
  | "super-admin"
  | "tenant"
  | "office"
  | "office-admin"
  | "office-config"
  | "ui-components"
  | "department"
  | "member";

export type RoleLevel = "platform" | "tenant" | "office";

export type ThemeMode = "light" | "dark" | "system";
export type DensityMode = "comfortable" | "compact";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  platformRole: string;
  avatar: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  platformRole: string;
  status: EntityStatus;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  status: EntityStatus;
  createdAt: string;
  domain?: string;
  plan?: string;
}

export interface Office {
  id: string;
  tenantId: string;
  name: string;
  location: string;
  status: EntityStatus;
  createdAt: string;
}

export interface TenantMember {
  id: string;
  tenantId: string;
  userId: string;
  tenantRole: string;
  status: EntityStatus;
  joinedAt: string;
}

export interface OfficeStaff {
  id: string;
  officeId: string;
  tenantId: string;
  userId: string;
  officeRole: string;
  status: EntityStatus;
  assignedAt: string;
}

export interface Department {
  id: string;
  officeId: string;
  name: string;
  code: string;
  leadName: string;
  capacity: number;
  status: EntityStatus;
  description: string;
  createdAt?: string;
}

export interface DepartmentMember {
  id: string;
  deptId: string;
  userId: string;
  deptRole: string;
  shift: string;
  status: string;
}

export interface OfficeConfigSpec {
  code: string;
  tier: string;
  floorArea: string;
  maxOccupancy: number;
  operatingHours: string;
  primaryContact: string;
  emergencyContact: string;
  shifts: string[];
  checkInGrace: string;
  accessControlMode: string;
}

export interface MemberTask {
  id: string;
  userId: string;
  deptId: string;
  title: string;
  status: "Completed" | "In Progress" | "Pending";
  priority: "High" | "Normal" | "Low";
  dueTime: string;
  category: string;
}

export interface MemberActivity {
  id: string;
  userId: string;
  title: string;
  description: string;
  timestamp: string;
  type: string;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  resourceType: string;
  resourceId: string;
  description: string;
  timestamp: string;
}

export interface QrewDatabase {
  currentUser: CurrentUser;
  users: User[];
  tenants: Tenant[];
  offices: Office[];
  tenantMembers: TenantMember[];
  officeStaff: OfficeStaff[];
  departments: Department[];
  departmentMembers: DepartmentMember[];
  officeConfigs: Record<string, OfficeConfigSpec>;
  memberTasks: MemberTask[];
  memberActivity: MemberActivity[];
  roles: Record<RoleLevel, RoleDefinition[]>;
  auditLogs: AuditLog[];
}

export interface PanelUserInfo {
  name: string;
  role: string;
  email: string;
  avatar: string;
  avatarBg: string;
  phone?: string;
  bio?: string;
}

export interface ExpenseRecord {
  id: string;
  recordId: string;
  spentBy: string;
  category: string;
  amount: string;
  numericAmount: number;
  date: string;
  file: string;
  description: string;
  archived: boolean;
}

export interface DetailsModalEntry {
  title: string;
  status: string;
  entityType: string;
  createdAt: string;
  sectionTitle: string;
  subtable: Array<{
    fileName: string;
    status: string;
    arrivalDate: string;
    expenses: string;
  }>;
}
