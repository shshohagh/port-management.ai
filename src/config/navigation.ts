import { NavItemConfig, RolePermissionMatrix, UserRole } from '../types/erp';

export const ALL_ROLES: UserRole[] = ['Admin', 'Manager', 'Supervisor', 'Operator'];

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissionMatrix> = {
  Admin: {
    role: 'Admin',
    description: 'Full access across all ERP modules, security settings, user management, and equipment data.',
    canViewDashboard: true,
    canCreateInspection: true,
    canManageBreakdowns: true,
    canManageWorkOrders: true,
    canExportReports: true,
    canManageUsers: true,
    canEditConfig: true,
  },
  Manager: {
    role: 'Manager',
    description: 'Full operational oversight, reports, approvals, and work order assignment across branches.',
    canViewDashboard: true,
    canCreateInspection: true,
    canManageBreakdowns: true,
    canManageWorkOrders: true,
    canExportReports: true,
    canManageUsers: false,
    canEditConfig: false,
  },
  Supervisor: {
    role: 'Supervisor',
    description: 'Manage daily inspections, breakdown triage, preventive maintenance, and branch readiness.',
    canViewDashboard: true,
    canCreateInspection: true,
    canManageBreakdowns: true,
    canManageWorkOrders: true,
    canExportReports: true,
    canManageUsers: false,
    canEditConfig: false,
  },
  Operator: {
    role: 'Operator',
    description: 'Submit daily equipment inspections, view assigned tasks, and report fast-response breakdowns.',
    canViewDashboard: true,
    canCreateInspection: true,
    canManageBreakdowns: false,
    canManageWorkOrders: false,
    canExportReports: false,
    canManageUsers: false,
    canEditConfig: false,
  },
};

export const SIDEBAR_NAVIGATION: NavItemConfig[] = [
  // Utama
  {
    id: 'home-dashboard',
    label: 'Dashboard',
    section: 'Utama',
    iconKey: 'LayoutGrid',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },

  // Modul (JPP)
  {
    id: 'inspection',
    label: 'Inspection',
    section: 'Modul (JPP)',
    iconKey: 'Wrench',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
    children: [
      {
        id: 'inspection-dashboard',
        label: 'Dashboard',
        section: 'Modul (JPP)',
        iconKey: 'BarChart3',
        minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
      },
      {
        id: 'inspection-daily',
        label: 'Daily Inspection',
        section: 'Modul (JPP)',
        iconKey: 'ClipboardCheck',
        minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
        children: [
          {
            id: 'inspection-daily-list',
            label: 'Inspection Log',
            section: 'Modul (JPP)',
            iconKey: 'ClipboardList',
            minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
          },
          {
            id: 'inspection-daily-form',
            label: 'New Inspection',
            section: 'Modul (JPP)',
            iconKey: 'PlusCircle',
            minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
          },
        ],
      },
      {
        id: 'inspection-pm',
        label: 'PM',
        section: 'Modul (JPP)',
        iconKey: 'CalendarCheck2',
        minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
        children: [
          {
            id: 'inspection-pm-schedule',
            label: 'PM Schedule',
            section: 'Modul (JPP)',
            iconKey: 'Calendar',
            minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
          },
          {
            id: 'inspection-pm-checklist',
            label: 'PM Checklist',
            section: 'Modul (JPP)',
            iconKey: 'CheckSquare',
            minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
          },
        ],
      },
      {
        id: 'inspection-fast-response',
        label: 'Fast Response Breakdown',
        section: 'Modul (JPP)',
        iconKey: 'Zap',
        minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
      },
      {
        id: 'inspection-monitoring-pm',
        label: 'Monitoring PM',
        section: 'Modul (JPP)',
        iconKey: 'Activity',
        minRoles: ['Admin', 'Manager', 'Supervisor'],
      },
      {
        id: 'inspection-reporting',
        label: 'Reporting',
        section: 'Modul (JPP)',
        iconKey: 'FileBarChart',
        minRoles: ['Admin', 'Manager', 'Supervisor'],
        children: [
          {
            id: 'report-daily',
            label: 'Daily Inspection Report',
            section: 'Modul (JPP)',
            iconKey: 'FileText',
            minRoles: ['Admin', 'Manager', 'Supervisor'],
          },
          {
            id: 'report-breakdown',
            label: 'Breakdown Report',
            section: 'Modul (JPP)',
            iconKey: 'AlertTriangle',
            minRoles: ['Admin', 'Manager', 'Supervisor'],
          },
          {
            id: 'report-monthly',
            label: 'Monthly Performance',
            section: 'Modul (JPP)',
            iconKey: 'TrendingUp',
            minRoles: ['Admin', 'Manager', 'Supervisor'],
          },
        ],
      },
      {
        id: 'inspection-readiness',
        label: 'Laporan Kesiapan Alat',
        section: 'Modul (JPP)',
        iconKey: 'ShieldCheck',
        minRoles: ['Admin', 'Manager', 'Supervisor'],
      },
      {
        id: 'inspection-work-order',
        label: 'Work Order',
        section: 'Modul (JPP)',
        iconKey: 'ClipboardList',
        minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
      },
      {
        id: 'inspection-config',
        label: 'Config',
        section: 'Modul (JPP)',
        iconKey: 'Sliders',
        minRoles: ['Admin', 'Manager'],
        children: [
          {
            id: 'config-branches',
            label: 'Branches',
            section: 'Modul (JPP)',
            iconKey: 'MapPin',
            minRoles: ['Admin', 'Manager'],
          },
          {
            id: 'config-causes',
            label: 'Breakdown Causes',
            section: 'Modul (JPP)',
            iconKey: 'Tag',
            minRoles: ['Admin', 'Manager'],
          },
        ],
      },
    ],
  },
  {
    id: 'project-costing',
    label: 'Project Costing',
    section: 'Modul (JPP)',
    iconKey: 'Briefcase',
    minRoles: ['Admin', 'Manager'],
  },
  {
    id: 'car-request',
    label: 'Car Request',
    section: 'Modul (JPP)',
    iconKey: 'Car',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'e-office',
    label: 'E-Office',
    section: 'Modul (JPP)',
    iconKey: 'Mail',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'regulasi',
    label: 'Regulasi',
    section: 'Modul (JPP)',
    iconKey: 'BookOpen',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'project-charter',
    label: 'Project Charter',
    section: 'Modul (JPP)',
    iconKey: 'FileSignature',
    minRoles: ['Admin', 'Manager'],
  },
  {
    id: 'project-controller',
    label: 'Project Controller',
    section: 'Modul (JPP)',
    iconKey: 'LineChart',
    minRoles: ['Admin', 'Manager'],
  },
  {
    id: 'payroll',
    label: 'Payroll',
    section: 'Modul (JPP)',
    iconKey: 'Wallet',
    minRoles: ['Admin', 'Manager'],
  },
  {
    id: 'kpi',
    label: 'KPI',
    section: 'Modul (JPP)',
    iconKey: 'Target',
    minRoles: ['Admin', 'Manager', 'Supervisor'],
  },

  // Aplikasi
  {
    id: 'discuss',
    label: 'Discuss',
    section: 'Aplikasi',
    iconKey: 'MessageSquare',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    section: 'Aplikasi',
    iconKey: 'Calendar',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'employees',
    label: 'Employees',
    section: 'Aplikasi',
    iconKey: 'Users',
    minRoles: ['Admin', 'Manager', 'Supervisor'],
  },
  {
    id: 'attendances',
    label: 'Attendances',
    section: 'Aplikasi',
    iconKey: 'Clock',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'recruitment',
    label: 'Recruitment',
    section: 'Aplikasi',
    iconKey: 'UserPlus',
    minRoles: ['Admin', 'Manager'],
  },

  // Sistem
  {
    id: 'apps',
    label: 'Apps',
    section: 'Sistem',
    iconKey: 'Boxes',
    minRoles: ['Admin', 'Manager'],
  },
  {
    id: 'settings',
    label: 'Settings',
    section: 'Sistem',
    iconKey: 'Settings',
    minRoles: ['Admin', 'Manager', 'Supervisor', 'Operator'],
  },
  {
    id: 'user-management',
    label: 'User Management',
    section: 'Sistem',
    iconKey: 'UserCog',
    minRoles: ['Admin'],
  },
  {
    id: 'role-permission',
    label: 'Role & Permission',
    section: 'Sistem',
    iconKey: 'KeyRound',
    minRoles: ['Admin'],
  },
];

export function flattenNavigation(items: NavItemConfig[] = SIDEBAR_NAVIGATION): NavItemConfig[] {
  const flat: NavItemConfig[] = [];
  for (const item of items) {
    flat.push(item);
    if (item.children) {
      flat.push(...flattenNavigation(item.children));
    }
  }
  return flat;
}

export function findNavItemById(id: string): NavItemConfig | undefined {
  return flattenNavigation().find((item) => item.id === id);
}
