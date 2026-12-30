export type UserRole = 'Admin' | 'Manager' | 'Supervisor' | 'Operator';

export type EquipmentDivision = 'Production' | 'Operation' | 'Structure' | 'Sanitary';

export type BreakdownStatus = 'Opened' | 'Breakdown' | 'Standby' | 'Closed';

export type BreakdownCause =
  | 'Human System'
  | 'Electrical'
  | 'Design'
  | 'Hydraulic'
  | 'Structure'
  | 'None'
  | '';

export type WorkOrderStatus = 'Open' | 'In Progress' | 'Waiting Parts' | 'Completed';

export type WorkOrderPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type ChartViewMode = 'doughnut' | 'pie' | 'bar' | 'line' | 'horizontal' | 'table';

export type WidgetId =
  | 'status-inspeksi'
  | 'penyebab-kerusakan'
  | 'kondisi-percabang'
  | 'list-breakdown'
  | 'kondisi-grup'
  | 'kpi-target';

export type LayoutPreset = 'reference' | 'wide-table' | 'balanced-grid';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  role: UserRole;
  branch: string;
  department: string;
  photoURL?: string;
}

export interface BranchItem {
  id: string;
  code: string;
  name: string;
  region: string;
  equipmentCount: number;
  readinessPct: number;
}

export interface EquipmentCategoryStat {
  category: string;
  branch: string;
  production: number;
  operation: number;
  sanitary: number;
  structure: number;
  breakdown: number;
  standby: number;
}

export interface GroupConditionStat {
  group: 'Breakdown' | 'Close' | 'Station' | 'Standby';
  branch: string;
  sbuPeralatan: number;
  masaAnalisa: number;
  colongProduction: number;
}

export interface MonthlyKpiTarget {
  id: string;
  label: string;
  completed: number;
  target: number;
  completionPct: number;
  targetPct: number;
  status: 'Achieved' | 'On Track' | 'Watch';
}

export interface BreakdownRecord {
  id: string;
  ownerId: string;
  unit: string;
  branch: string;
  category: string;
  division: EquipmentDivision;
  status: BreakdownStatus;
  cause: BreakdownCause;
  inspectionDate: string; // e.g., 12/19/2024
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  notes?: string;
}

export interface WorkOrderRecord {
  id: string;
  ownerId: string;
  code: string;
  unit: string;
  branch: string;
  title: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  assignedTo: string;
  dueDate: string;
}

export interface InspectionEntry {
  id: string;
  ownerId: string;
  unit: string;
  category: string;
  branch: string;
  division: EquipmentDivision;
  result: 'Pass' | 'Warning' | 'Fail';
  cause: BreakdownCause;
  inspectorName: string;
  inspectionDate: string;
  score: number;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  ownerId: string;
  title: string;
  message: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  read: boolean;
  timeLabel: string;
}

export interface MessageItem {
  id: string;
  sender: string;
  role: string;
  preview: string;
  timeLabel: string;
  unread: boolean;
}

export interface DashboardFilters {
  dateRange: 'today' | '7d' | '30d' | 'all';
  branch: string; // 'All' or branch name
  equipment: string; // 'All' or category
  status: string; // 'All' or status
}

export interface DashboardLayoutConfig {
  layoutPreset: LayoutPreset;
  widgetOrder: WidgetId[];
  hiddenWidgets: WidgetId[];
  minimizedWidgets: WidgetId[];
  chartTypes: Record<WidgetId, ChartViewMode>;
}

export interface NavItemConfig {
  id: string;
  label: string;
  section: 'Utama' | 'Modul (JPP)' | 'Aplikasi' | 'Sistem';
  iconKey: string;
  minRoles: UserRole[];
  children?: NavItemConfig[];
}

export interface RolePermissionMatrix {
  role: UserRole;
  description: string;
  canViewDashboard: boolean;
  canCreateInspection: boolean;
  canManageBreakdowns: boolean;
  canManageWorkOrders: boolean;
  canExportReports: boolean;
  canManageUsers: boolean;
  canEditConfig: boolean;
}
