import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { sanitizeId } from '../lib/validation';
import {
  BranchItem,
  BreakdownCause,
  BreakdownRecord,
  DashboardFilters,
  DashboardLayoutConfig,
  EquipmentCategoryStat,
  GroupConditionStat,
  InspectionEntry,
  MessageItem,
  MonthlyKpiTarget,
  NotificationItem,
  WorkOrderRecord,
} from '../types/erp';

export const EQUIPMENT_CATEGORIES = [
  'Bunker',
  'Forklift',
  'Stacker',
  'Crane',
  'Container',
  'RTG Crane',
  'Reach Stacker',
  'Truck Prime',
  'Van',
  'LCV',
  'Loader',
  'Truck',
  'Mobile Crane',
] as const;

export const BRANCHES: BranchItem[] = [
  { id: 'banten', code: 'BTN', name: 'Banten', region: 'West Java', equipmentCount: 162, readinessPct: 91.4 },
  { id: 'priok', code: 'TPK', name: 'Tanjung Priok', region: 'DKI Jakarta', equipmentCount: 284, readinessPct: 94.2 },
  { id: 'panjang', code: 'PJG', name: 'Panjang', region: 'Lampung', equipmentCount: 138, readinessPct: 89.7 },
  { id: 'pontianak', code: 'PNK', name: 'Pontianak', region: 'West Kalimantan', equipmentCount: 112, readinessPct: 92.8 },
  { id: 'palembang', code: 'PLB', name: 'Palembang', region: 'South Sumatra', equipmentCount: 104, readinessPct: 88.5 },
  { id: 'teluk-bayur', code: 'TBY', name: 'Teluk Bayur', region: 'West Sumatra', equipmentCount: 100, readinessPct: 93.1 },
];

export const BREAKDOWN_CAUSES: BreakdownCause[] = [
  'Human System',
  'Electrical',
  'Design',
  'Hydraulic',
  'Structure',
  'None',
];

export const DEFAULT_LAYOUT: DashboardLayoutConfig = {
  layoutPreset: 'reference',
  widgetOrder: [
    'status-inspeksi',
    'penyebab-kerusakan',
    'kondisi-percabang',
    'list-breakdown',
    'kondisi-grup',
    'kpi-target',
  ],
  hiddenWidgets: [],
  minimizedWidgets: [],
  chartTypes: {
    'status-inspeksi': 'doughnut',
    'penyebab-kerusakan': 'doughnut',
    'kondisi-percabang': 'bar',
    'list-breakdown': 'table',
    'kondisi-grup': 'bar',
    'kpi-target': 'horizontal',
  },
};

export const BASE_INSPECTION_STATUS = [
  { name: 'Production', count: 108, pct: 12, color: '#EF4444' },
  { name: 'Operation', count: 549, pct: 61, color: '#00C26B' },
  { name: 'Structure', count: 189, pct: 21, color: '#C6D0E3' },
  { name: 'Sanitary', count: 54, pct: 6, color: '#1877F2' },
];

export const BASE_BREAKDOWN_CAUSES = [
  { name: 'Human System', count: 27, pct: 3, color: '#00A8E8' },
  { name: 'Electrical', count: 27, pct: 3, color: '#4F46E5' },
  { name: 'Design', count: 9, pct: 1, color: '#F97316' },
  { name: 'Hydraulic', count: 9, pct: 1, color: '#F59E0B' },
  { name: 'Structure', count: 18, pct: 2, color: '#EC4899' },
  { name: 'None', count: 810, pct: 90, color: '#CBD5E1' },
];

export const INITIAL_EQUIPMENT_CONDITIONS: EquipmentCategoryStat[] = [
  { category: 'Bunker', branch: 'Banten', production: 16, operation: 80, sanitary: 18, structure: 4, breakdown: 8, standby: 12 },
  { category: 'Forklift', branch: 'Tanjung Priok', production: 16, operation: 56, sanitary: 14, structure: 2, breakdown: 6, standby: 10 },
  { category: 'Stacker', branch: 'Banten', production: 12, operation: 44, sanitary: 4, structure: 2, breakdown: 5, standby: 9 },
  { category: 'Crane', branch: 'Tanjung Priok', production: 8, operation: 40, sanitary: 10, structure: 4, breakdown: 4, standby: 8 },
  { category: 'Container', branch: 'Panjang', production: 16, operation: 34, sanitary: 10, structure: 2, breakdown: 5, standby: 10 },
  { category: 'RTG Crane', branch: 'Banten', production: 10, operation: 40, sanitary: 10, structure: 2, breakdown: 7, standby: 11 },
  { category: 'Reach Stacker', branch: 'Pontianak', production: 6, operation: 68, sanitary: 14, structure: 2, breakdown: 4, standby: 14 },
  { category: 'Truck Prime', branch: 'Tanjung Priok', production: 10, operation: 38, sanitary: 10, structure: 2, breakdown: 3, standby: 9 },
  { category: 'Van', branch: 'Palembang', production: 8, operation: 44, sanitary: 8, structure: 2, breakdown: 2, standby: 6 },
  { category: 'LCV', branch: 'Teluk Bayur', production: 10, operation: 42, sanitary: 8, structure: 2, breakdown: 2, standby: 7 },
  { category: 'Loader', branch: 'Panjang', production: 10, operation: 38, sanitary: 10, structure: 2, breakdown: 4, standby: 8 },
  { category: 'Truck', branch: 'Banten', production: 18, operation: 52, sanitary: 16, structure: 2, breakdown: 6, standby: 12 },
  { category: 'Mobile Crane', branch: 'Pontianak', production: 6, operation: 22, sanitary: 4, structure: 1, breakdown: 2, standby: 5 },
];

export const INITIAL_GROUP_CONDITIONS: GroupConditionStat[] = [
  { group: 'Breakdown', branch: 'Banten', sbuPeralatan: 6, masaAnalisa: 0, colongProduction: 4 },
  { group: 'Close', branch: 'Tanjung Priok', sbuPeralatan: 35, masaAnalisa: 9, colongProduction: 18 },
  { group: 'Station', branch: 'Panjang', sbuPeralatan: 1, masaAnalisa: 0, colongProduction: 1 },
  { group: 'Standby', branch: 'Banten', sbuPeralatan: 10, masaAnalisa: 1, colongProduction: 5 },
];

export const INITIAL_BREAKDOWNS: BreakdownRecord[] = [
  {
    id: 'brk-101',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/19/2024',
    severity: 'Low',
    notes: 'Scheduled morning hoist brake check completed; awaiting final sign-off.',
  },
  {
    id: 'brk-102',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/20/2024',
    severity: 'Low',
    notes: 'Spreader cable tension measured within nominal tolerance.',
  },
  {
    id: 'brk-103',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Production',
    status: 'Breakdown',
    cause: 'Hydraulic',
    inspectionDate: '12/21/2024',
    severity: 'Critical',
    notes: 'Pressure drop detected on main steering hydraulic cylinder seal.',
  },
  {
    id: 'brk-104',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Production',
    status: 'Breakdown',
    cause: 'Hydraulic',
    inspectionDate: '12/22/2024',
    severity: 'High',
    notes: 'Replacement valve kit staged at Banten Workshop Bay 2.',
  },
  {
    id: 'brk-105',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/23/2024',
    severity: 'Low',
    notes: 'Post-repair pressure hold test scheduled for shift B.',
  },
  {
    id: 'brk-106',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/24/2024',
    severity: 'Low',
    notes: 'Routine electrical panel thermal scan recorded zero hot spots.',
  },
  {
    id: 'brk-107',
    ownerId: 'workspace',
    unit: 'RTG 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Structure',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/25/2024',
    severity: 'Low',
    notes: 'Gantry rail alignment verified across Yard Block C.',
  },
  {
    id: 'brk-108',
    ownerId: 'workspace',
    unit: 'RGT 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Opened',
    cause: '',
    inspectionDate: '12/19/2024',
    severity: 'Low',
    notes: 'Auxiliary power unit battery voltage confirmed healthy.',
  },
  {
    id: 'brk-109',
    ownerId: 'workspace',
    unit: 'RGT 01',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation',
    status: 'Standby',
    cause: '',
    inspectionDate: '12/20/2024',
    severity: 'Low',
    notes: 'Standing by at Berth 3 awaiting vessel arrival window.',
  },
  {
    id: 'brk-110',
    ownerId: 'workspace',
    unit: 'CC 04',
    branch: 'Tanjung Priok',
    category: 'Crane',
    division: 'Production',
    status: 'Breakdown',
    cause: 'Electrical',
    inspectionDate: '12/21/2024',
    severity: 'High',
    notes: 'Intermittent inverter fault on trolley drive motor B.',
  },
  {
    id: 'brk-111',
    ownerId: 'workspace',
    unit: 'RS 07',
    branch: 'Pontianak',
    category: 'Reach Stacker',
    division: 'Structure',
    status: 'Standby',
    cause: 'Structure',
    inspectionDate: '12/22/2024',
    severity: 'Medium',
    notes: 'Boom pin bushing wear scheduled for weekend overhaul.',
  },
  {
    id: 'brk-112',
    ownerId: 'workspace',
    unit: 'FL 12',
    branch: 'Panjang',
    category: 'Forklift',
    division: 'Sanitary',
    status: 'Opened',
    cause: 'Human System',
    inspectionDate: '12/23/2024',
    severity: 'Low',
    notes: 'Operator cab checklist incomplete; re-inspection requested.',
  },
  {
    id: 'brk-113',
    ownerId: 'workspace',
    unit: 'TP 22',
    branch: 'Palembang',
    category: 'Truck Prime',
    division: 'Operation',
    status: 'Breakdown',
    cause: 'Design',
    inspectionDate: '12/24/2024',
    severity: 'Medium',
    notes: 'Fifth-wheel coupling sensor bracket redesigned by engineering.',
  },
  {
    id: 'brk-114',
    ownerId: 'workspace',
    unit: 'MC 03',
    branch: 'Teluk Bayur',
    category: 'Mobile Crane',
    division: 'Operation',
    status: 'Standby',
    cause: '',
    inspectionDate: '12/25/2024',
    severity: 'Low',
    notes: 'Passed load-moment indicator verification and parked in Bay 1.',
  },
  {
    id: 'brk-115',
    ownerId: 'workspace',
    unit: 'BK 05',
    branch: 'Banten',
    category: 'Bunker',
    division: 'Sanitary',
    status: 'Opened',
    cause: 'Electrical',
    inspectionDate: '12/26/2024',
    severity: 'Medium',
    notes: 'Fuel flow meter transmitter showing intermittent drift.',
  },
];

export const INITIAL_WORK_ORDERS: WorkOrderRecord[] = [
  {
    id: 'wo-201',
    ownerId: 'workspace',
    code: 'WO-2024-0891',
    unit: 'RTG 01',
    branch: 'Banten',
    title: 'Replace steering hydraulic cylinder seal kit',
    priority: 'Urgent',
    status: 'In Progress',
    assignedTo: 'Budi Santoso',
    dueDate: '12/28/2024',
  },
  {
    id: 'wo-202',
    ownerId: 'workspace',
    code: 'WO-2024-0892',
    unit: 'CC 04',
    branch: 'Tanjung Priok',
    title: 'Diagnose trolley drive inverter fault code E14',
    priority: 'High',
    status: 'Open',
    assignedTo: 'Raka Pratama',
    dueDate: '12/29/2024',
  },
  {
    id: 'wo-203',
    ownerId: 'workspace',
    code: 'WO-2024-0893',
    unit: 'RS 07',
    branch: 'Pontianak',
    title: 'Preventive boom pin lubrication and wear check',
    priority: 'Medium',
    status: 'Waiting Parts',
    assignedTo: 'Hendra Wijaya',
    dueDate: '01/03/2025',
  },
  {
    id: 'wo-204',
    ownerId: 'workspace',
    code: 'WO-2024-0894',
    unit: 'TP 22',
    branch: 'Palembang',
    title: 'Install updated coupling sensor mounting bracket',
    priority: 'Medium',
    status: 'Completed',
    assignedTo: 'Dian Kurniawan',
    dueDate: '12/24/2024',
  },
  {
    id: 'wo-205',
    ownerId: 'workspace',
    code: 'WO-2024-0895',
    unit: 'MC 03',
    branch: 'Teluk Bayur',
    title: 'Quarterly LMI sensor calibration and certification',
    priority: 'Low',
    status: 'Open',
    assignedTo: 'Arif Nugroho',
    dueDate: '01/05/2025',
  },
  {
    id: 'wo-206',
    ownerId: 'workspace',
    code: 'WO-2024-0896',
    unit: 'FL 12',
    branch: 'Panjang',
    title: 'Inspect hydraulic mast chain and fork heel wear',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'Taufik Hidayat',
    dueDate: '12/30/2024',
  },
];

export const INITIAL_INSPECTIONS: InspectionEntry[] = [
  {
    id: 'insp-301',
    ownerId: 'workspace',
    unit: 'RTG 01',
    category: 'RTG Crane',
    branch: 'Banten',
    division: 'Operation',
    result: 'Warning',
    cause: 'Hydraulic',
    inspectorName: 'Agus Setiawan',
    inspectionDate: '12/21/2024',
    score: 78,
    notes: 'Minor weeping observed on steering line fitting.',
  },
  {
    id: 'insp-302',
    ownerId: 'workspace',
    unit: 'CC 04',
    category: 'Crane',
    branch: 'Tanjung Priok',
    division: 'Production',
    result: 'Fail',
    cause: 'Electrical',
    inspectorName: 'Dewi Lestari',
    inspectionDate: '12/21/2024',
    score: 62,
    notes: 'Drive cabinet fault triggered automatic stop.',
  },
  {
    id: 'insp-303',
    ownerId: 'workspace',
    unit: 'RS 07',
    category: 'Reach Stacker',
    branch: 'Pontianak',
    division: 'Structure',
    result: 'Pass',
    cause: 'None',
    inspectorName: 'Rizal Mahendra',
    inspectionDate: '12/22/2024',
    score: 94,
    notes: 'All structural weld inspections cleared.',
  },
  {
    id: 'insp-304',
    ownerId: 'workspace',
    unit: 'BK 05',
    category: 'Bunker',
    branch: 'Banten',
    division: 'Sanitary',
    result: 'Pass',
    cause: 'None',
    inspectorName: 'Siti Aminah',
    inspectionDate: '12/23/2024',
    score: 91,
    notes: 'Spill containment trays clean and compliant.',
  },
  {
    id: 'insp-305',
    ownerId: 'workspace',
    unit: 'FL 12',
    category: 'Forklift',
    branch: 'Panjang',
    division: 'Operation',
    result: 'Pass',
    cause: 'None',
    inspectorName: 'Eko Prasetyo',
    inspectionDate: '12/24/2024',
    score: 88,
    notes: 'Braking distance and horn check passed.',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n-1', ownerId: 'workspace', title: 'Critical Breakdown', message: 'RTG 01 at Banten reported hydraulic pressure drop.', type: 'alert', read: false, timeLabel: '8m ago' },
  { id: 'n-2', ownerId: 'workspace', title: 'Work Order Assigned', message: 'WO-2024-0891 assigned to Budi Santoso.', type: 'info', read: false, timeLabel: '24m ago' },
  { id: 'n-3', ownerId: 'workspace', title: 'Electrical Fault', message: 'CC 04 inverter fault code E14 logged at Priok.', type: 'alert', read: false, timeLabel: '1h ago' },
  { id: 'n-4', ownerId: 'workspace', title: 'Daily Inspection Complete', message: 'Banten Shift A logged 42 equipment checks.', type: 'success', read: false, timeLabel: '2h ago' },
  { id: 'n-5', ownerId: 'workspace', title: 'PM Schedule Due', message: 'RS 07 boom pin inspection due in 3 days.', type: 'warning', read: false, timeLabel: '3h ago' },
  { id: 'n-6', ownerId: 'workspace', title: 'Readiness Target Met', message: 'Tanjung Priok reached 94.2% fleet readiness.', type: 'success', read: false, timeLabel: '5h ago' },
  { id: 'n-7', ownerId: 'workspace', title: 'Report Ready', message: 'Weekly Equipment Readiness Report generated.', type: 'info', read: false, timeLabel: 'Yesterday' },
];

export const INITIAL_MESSAGES: MessageItem[] = [
  { id: 'm-1', sender: 'Budi Santoso', role: 'Lead Mechanic', preview: 'Hydraulic seal kit arrived at Bay 2, starting swap.', timeLabel: '5m ago', unread: true },
  { id: 'm-2', sender: 'Dewi Lestari', role: 'QA Supervisor', preview: 'Please approve revised inspection sheet for CC 04.', timeLabel: '18m ago', unread: true },
  { id: 'm-3', sender: 'Raka Pratama', role: 'Electrical Eng.', preview: 'Ordering spare IGBT module from Jakarta depot.', timeLabel: '42m ago', unread: true },
  { id: 'm-4', sender: 'Hendra Wijaya', role: 'Branch Manager', preview: 'Pontianak readiness briefing moved to 14:00.', timeLabel: '1h ago', unread: true },
  { id: 'm-5', sender: 'Agus Setiawan', role: 'Inspector', preview: 'Uploaded thermal camera photos for RTG 01.', timeLabel: '2h ago', unread: true },
  { id: 'm-6', sender: 'Siti Aminah', role: 'HSE Officer', preview: 'Sanitary audit passed across Banten yard.', timeLabel: '3h ago', unread: true },
  { id: 'm-7', sender: 'Dian Kurniawan', role: 'Technician', preview: 'TP 22 bracket installation completed and tested.', timeLabel: '4h ago', unread: true },
  { id: 'm-8', sender: 'Arif Nugroho', role: 'Operator', preview: 'MC 03 ready for afternoon berth shift.', timeLabel: '6h ago', unread: true },
  { id: 'm-9', sender: 'Taufik Hidayat', role: 'PM Planner', preview: 'Updated January PM calendar draft for Panjang.', timeLabel: 'Yesterday', unread: true },
  { id: 'm-10', sender: 'Eko Prasetyo', role: 'Field Lead', preview: 'All forklift operators briefed on checklist v3.', timeLabel: 'Yesterday', unread: true },
];

// Dynamic multiplier based on active dashboard filters so every chart updates meaningfully
export function getFilterScaleFactor(filters: DashboardFilters): number {
  let factor = 1;
  if (filters.branch !== 'All') {
    const branch = BRANCHES.find((b) => b.name === filters.branch);
    factor *= branch ? branch.equipmentCount / 900 : 0.25;
  }
  if (filters.equipment !== 'All') {
    factor *= 0.14;
  }
  if (filters.status !== 'All') {
    factor *= 0.35;
  }
  if (filters.dateRange === 'today') {
    factor *= 1;
  } else if (filters.dateRange === '7d') {
    factor *= 2.4;
  } else if (filters.dateRange === '30d') {
    factor *= 5.6;
  }
  return factor;
}

export function computeInspectionStatusData(filters: DashboardFilters) {
  // Exact screenshot defaults when unfiltered
  const isUnfiltered =
    filters.branch === 'All' &&
    filters.equipment === 'All' &&
    filters.status === 'All' &&
    (filters.dateRange === 'all' || filters.dateRange === 'today');

  if (isUnfiltered) {
    return {
      total: 900,
      items: BASE_INSPECTION_STATUS,
    };
  }

  const scale = getFilterScaleFactor(filters);
  const items = BASE_INSPECTION_STATUS.map((item) => {
    const adjusted = Math.max(1, Math.round(item.count * scale));
    return { ...item, count: adjusted };
  });
  const total = items.reduce((sum, i) => sum + i.count, 0);
  return {
    total,
    items: items.map((i) => ({ ...i, pct: Math.round((i.count / total) * 100) })),
  };
}

export function computeBreakdownCauseData(filters: DashboardFilters) {
  const isUnfiltered =
    filters.branch === 'All' &&
    filters.equipment === 'All' &&
    filters.status === 'All' &&
    (filters.dateRange === 'all' || filters.dateRange === 'today');

  if (isUnfiltered) {
    return {
      total: 900,
      items: BASE_BREAKDOWN_CAUSES,
    };
  }

  const scale = getFilterScaleFactor(filters);
  const items = BASE_BREAKDOWN_CAUSES.map((item) => {
    const adjusted = Math.max(1, Math.round(item.count * scale));
    return { ...item, count: adjusted };
  });
  const total = items.reduce((sum, i) => sum + i.count, 0);
  return {
    total,
    items: items.map((i) => ({ ...i, pct: Math.round((i.count / total) * 100) })),
  };
}

export function computeBranchEquipmentData(filters: DashboardFilters): EquipmentCategoryStat[] {
  const scale =
    filters.dateRange === '7d' ? 1.3 : filters.dateRange === '30d' ? 1.8 : 1;

  return INITIAL_EQUIPMENT_CONDITIONS.filter((row) => {
    if (filters.branch !== 'All' && row.branch !== filters.branch) return false;
    if (filters.equipment !== 'All' && row.category !== filters.equipment) return false;
    return true;
  }).map((row) => ({
    ...row,
    production: Math.round(row.production * scale),
    operation: Math.round(row.operation * scale),
    sanitary: Math.round(row.sanitary * scale),
    structure: Math.round(row.structure * scale),
    breakdown: Math.round(row.breakdown * scale),
    standby: Math.round(row.standby * scale),
  }));
}

export function computeGroupConditionData(filters: DashboardFilters): GroupConditionStat[] {
  const branchFactor = filters.branch === 'All' ? 1 : 0.45;
  const rangeFactor =
    filters.dateRange === '7d' ? 1.25 : filters.dateRange === '30d' ? 1.7 : 1;
  const factor = branchFactor * rangeFactor;

  return INITIAL_GROUP_CONDITIONS.map((row) => ({
    ...row,
    sbuPeralatan: Math.round(row.sbuPeralatan * factor),
    masaAnalisa: Math.round(row.masaAnalisa * factor),
    colongProduction: Math.round(row.colongProduction * factor),
  }));
}

export const INITIAL_MONTHLY_KPI_TARGETS: Omit<MonthlyKpiTarget, 'completionPct' | 'status'>[] = [
  { id: 'jul', label: 'July 2026', completed: 810, target: 900, targetPct: 92 },
  { id: 'aug', label: 'August 2026', completed: 845, target: 900, targetPct: 92 },
  { id: 'sep', label: 'September 2026', completed: 862, target: 900, targetPct: 95 },
  { id: 'oct', label: 'October 2026', completed: 884, target: 900, targetPct: 95 },
  { id: 'nov', label: 'November 2026', completed: 892, target: 920, targetPct: 95 },
  { id: 'dec', label: 'December 2026', completed: 900, target: 920, targetPct: 95 },
];

export function computeMonthlyKpiTargets(
  filters: DashboardFilters,
  mode: 'monthly' | 'branch' = 'monthly'
): MonthlyKpiTarget[] {
  if (mode === 'branch') {
    const branches =
      filters.branch === 'All'
        ? BRANCHES
        : BRANCHES.filter((b) => b.name === filters.branch);

    return branches.map((b) => {
      const target = b.equipmentCount * 5;
      const completed = Math.round((target * b.readinessPct) / 100);
      const completionPct = Number(b.readinessPct.toFixed(1));
      const targetPct = 92;
      const status: MonthlyKpiTarget['status'] =
        completionPct >= targetPct ? 'Achieved' : completionPct >= 89 ? 'On Track' : 'Watch';
      return {
        id: b.id,
        label: b.name,
        completed,
        target,
        completionPct,
        targetPct,
        status,
      };
    });
  }

  const branchRatio =
    filters.branch === 'All'
      ? 1
      : (BRANCHES.find((b) => b.name === filters.branch)?.equipmentCount || 150) / 900;
  const equipRatio = filters.equipment === 'All' ? 1 : 0.14;
  const readinessDelta =
    filters.branch === 'All'
      ? 0
      : ((BRANCHES.find((b) => b.name === filters.branch)?.readinessPct || 92) - 91.6) * 0.6;
  const statusDelta = filters.status === 'Breakdown' ? -4.5 : filters.status === 'Opened' ? 1.2 : 0;

  return INITIAL_MONTHLY_KPI_TARGETS.map((m) => {
    const scaledTarget = Math.max(10, Math.round(m.target * branchRatio * equipRatio));
    const basePct = (m.completed / m.target) * 100;
    const adjustedPct = Math.min(100, Math.max(60, Number((basePct + readinessDelta + statusDelta).toFixed(1))));
    const completed = Math.round((scaledTarget * adjustedPct) / 100);
    const status: MonthlyKpiTarget['status'] =
      adjustedPct >= m.targetPct ? 'Achieved' : adjustedPct >= m.targetPct - 4 ? 'On Track' : 'Watch';
    return {
      ...m,
      completed,
      target: scaledTarget,
      completionPct: adjustedPct,
      status,
    };
  });
}

function normalizeLayout(raw: DashboardLayoutConfig): DashboardLayoutConfig {
  const order = Array.isArray(raw.widgetOrder) ? [...raw.widgetOrder] : [...DEFAULT_LAYOUT.widgetOrder];
  for (const id of DEFAULT_LAYOUT.widgetOrder) {
    if (!order.includes(id)) {
      order.push(id);
    }
  }
  return {
    layoutPreset: raw.layoutPreset || 'reference',
    widgetOrder: order,
    hiddenWidgets: Array.isArray(raw.hiddenWidgets) ? raw.hiddenWidgets : [],
    minimizedWidgets: Array.isArray(raw.minimizedWidgets) ? raw.minimizedWidgets : [],
    chartTypes: {
      ...DEFAULT_LAYOUT.chartTypes,
      ...(raw.chartTypes || {}),
    },
  };
}

// ------------------------------------------------------------------
// Local Storage Helpers (used for unauthenticated preview mode)
// ------------------------------------------------------------------
const STORAGE_KEYS = {
  LAYOUT: 'ipc_erp_layout_v1',
  BREAKDOWNS: 'ipc_erp_breakdowns_v1',
  WORK_ORDERS: 'ipc_erp_work_orders_v1',
  INSPECTIONS: 'ipc_erp_inspections_v1',
  NOTIFICATIONS: 'ipc_erp_notifications_v1',
};

export function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const localStore = {
  getLayout: () => normalizeLayout(loadLocal<DashboardLayoutConfig>(STORAGE_KEYS.LAYOUT, DEFAULT_LAYOUT)),
  setLayout: (layout: DashboardLayoutConfig) => saveLocal(STORAGE_KEYS.LAYOUT, layout),
  getBreakdowns: () => loadLocal<BreakdownRecord[]>(STORAGE_KEYS.BREAKDOWNS, INITIAL_BREAKDOWNS),
  setBreakdowns: (rows: BreakdownRecord[]) => saveLocal(STORAGE_KEYS.BREAKDOWNS, rows),
  getWorkOrders: () => loadLocal<WorkOrderRecord[]>(STORAGE_KEYS.WORK_ORDERS, INITIAL_WORK_ORDERS),
  setWorkOrders: (rows: WorkOrderRecord[]) => saveLocal(STORAGE_KEYS.WORK_ORDERS, rows),
  getInspections: () => loadLocal<InspectionEntry[]>(STORAGE_KEYS.INSPECTIONS, INITIAL_INSPECTIONS),
  setInspections: (rows: InspectionEntry[]) => saveLocal(STORAGE_KEYS.INSPECTIONS, rows),
  getNotifications: () => loadLocal<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS),
  setNotifications: (rows: NotificationItem[]) => saveLocal(STORAGE_KEYS.NOTIFICATIONS, rows),
};

// ------------------------------------------------------------------
// Firestore Persistent Sync Service (gated strictly on authenticated uid)
// ------------------------------------------------------------------
export async function fetchUserLayoutFromFirestore(uid: string): Promise<DashboardLayoutConfig | null> {
  const path = `user_layouts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'user_layouts', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return normalizeLayout({
      layoutPreset: data.layoutPreset || 'reference',
      widgetOrder: Array.isArray(data.widgetOrder) ? data.widgetOrder : DEFAULT_LAYOUT.widgetOrder,
      hiddenWidgets: Array.isArray(data.hiddenWidgets) ? data.hiddenWidgets : [],
      minimizedWidgets: Array.isArray(data.minimizedWidgets) ? data.minimizedWidgets : [],
      chartTypes: data.chartTypes || DEFAULT_LAYOUT.chartTypes,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserLayoutToFirestore(uid: string, layout: DashboardLayoutConfig): Promise<void> {
  const path = `user_layouts/${uid}`;
  try {
    const existingSnap = await getDoc(doc(db, 'user_layouts', uid));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'user_layouts', uid), {
        layoutPreset: layout.layoutPreset,
        widgetOrder: layout.widgetOrder.slice(0, 10),
        hiddenWidgets: layout.hiddenWidgets.slice(0, 10),
        minimizedWidgets: layout.minimizedWidgets.slice(0, 10),
        chartTypes: layout.chartTypes,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'user_layouts', uid), {
        ownerId: uid,
        layoutPreset: layout.layoutPreset,
        widgetOrder: layout.widgetOrder.slice(0, 10),
        hiddenWidgets: layout.hiddenWidgets.slice(0, 10),
        minimizedWidgets: layout.minimizedWidgets.slice(0, 10),
        chartTypes: layout.chartTypes,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchBreakdownsFromFirestore(uid: string): Promise<BreakdownRecord[]> {
  const path = 'breakdowns';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        ownerId: data.ownerId,
        unit: data.unit,
        branch: data.branch,
        category: data.category,
        division: data.division,
        status: data.status,
        cause: data.cause || '',
        inspectionDate: data.inspectionDate,
        severity: data.severity,
        notes: data.notes || '',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createBreakdownInFirestore(uid: string, record: Omit<BreakdownRecord, 'ownerId'>): Promise<void> {
  const cleanId = sanitizeId(record.id);
  const path = `breakdowns/${cleanId}`;
  try {
    await setDoc(doc(db, 'breakdowns', cleanId), {
      id: cleanId,
      ownerId: uid,
      unit: record.unit.trim().slice(0, 64),
      branch: record.branch.trim().slice(0, 64),
      category: record.category.trim().slice(0, 64),
      division: record.division,
      status: record.status,
      cause: (record.cause || '').slice(0, 64),
      inspectionDate: record.inspectionDate.trim().slice(0, 32),
      severity: record.severity,
      notes: (record.notes || '').trim().slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateBreakdownStatusInFirestore(
  id: string,
  status: BreakdownRecord['status']
): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `breakdowns/${cleanId}`;
  try {
    await updateDoc(doc(db, 'breakdowns', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteBreakdownInFirestore(id: string): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `breakdowns/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'breakdowns', cleanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchWorkOrdersFromFirestore(uid: string): Promise<WorkOrderRecord[]> {
  const path = 'work_orders';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        ownerId: data.ownerId,
        code: data.code,
        unit: data.unit,
        branch: data.branch,
        title: data.title,
        priority: data.priority,
        status: data.status,
        assignedTo: data.assignedTo,
        dueDate: data.dueDate,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createWorkOrderInFirestore(uid: string, record: Omit<WorkOrderRecord, 'ownerId'>): Promise<void> {
  const cleanId = sanitizeId(record.id);
  const path = `work_orders/${cleanId}`;
  try {
    await setDoc(doc(db, 'work_orders', cleanId), {
      id: cleanId,
      ownerId: uid,
      code: record.code.trim().slice(0, 40),
      unit: record.unit.trim().slice(0, 64),
      branch: record.branch.trim().slice(0, 64),
      title: record.title.trim().slice(0, 140),
      priority: record.priority,
      status: record.status,
      assignedTo: record.assignedTo.trim().slice(0, 100),
      dueDate: record.dueDate.trim().slice(0, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateWorkOrderStatusInFirestore(
  id: string,
  status: WorkOrderRecord['status']
): Promise<void> {
  const cleanId = sanitizeId(id);
  const path = `work_orders/${cleanId}`;
  try {
    await updateDoc(doc(db, 'work_orders', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchInspectionsFromFirestore(uid: string): Promise<InspectionEntry[]> {
  const path = 'inspections';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        ownerId: data.ownerId,
        unit: data.unit,
        category: data.category,
        branch: data.branch,
        division: data.division,
        result: data.result,
        cause: data.cause || '',
        inspectorName: data.inspectorName,
        inspectionDate: data.inspectionDate,
        score: data.score,
        notes: data.notes || '',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createInspectionInFirestore(uid: string, entry: Omit<InspectionEntry, 'ownerId'>): Promise<void> {
  const cleanId = sanitizeId(entry.id);
  const path = `inspections/${cleanId}`;
  try {
    await setDoc(doc(db, 'inspections', cleanId), {
      id: cleanId,
      ownerId: uid,
      unit: entry.unit.trim().slice(0, 64),
      category: entry.category.trim().slice(0, 64),
      branch: entry.branch.trim().slice(0, 64),
      division: entry.division,
      result: entry.result,
      cause: (entry.cause || '').slice(0, 64),
      inspectorName: entry.inspectorName.trim().slice(0, 100),
      inspectionDate: entry.inspectionDate.trim().slice(0, 32),
      score: Math.min(100, Math.max(0, Number(entry.score))),
      notes: (entry.notes || '').trim().slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
