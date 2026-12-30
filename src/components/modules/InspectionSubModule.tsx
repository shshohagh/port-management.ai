import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { exportToCsv, exportToExcel, exportToPdf } from '../../lib/exportService';
import { validateInspectionForm, validateWorkOrderForm } from '../../lib/validation';
import {
  BRANCHES,
  BREAKDOWN_CAUSES,
  EQUIPMENT_CATEGORIES,
  INITIAL_EQUIPMENT_CONDITIONS,
} from '../../services/erpDataService';
import {
  BreakdownCause,
  BreakdownRecord,
  BreakdownStatus,
  EquipmentDivision,
  InspectionEntry,
  WorkOrderPriority,
  WorkOrderRecord,
  WorkOrderStatus,
} from '../../types/erp';
import { ListBreakdownWidget } from '../widgets/DashboardWidgets';

interface InspectionSubModuleProps {
  pageId: string;
  breakdowns: BreakdownRecord[];
  workOrders: WorkOrderRecord[];
  inspections: InspectionEntry[];
  onAddBreakdown: (record: Omit<BreakdownRecord, 'ownerId'>) => Promise<void>;
  onUpdateBreakdownStatus: (id: string, status: BreakdownStatus) => Promise<void>;
  onDeleteBreakdown: (id: string) => Promise<void>;
  onAddWorkOrder: (wo: Omit<WorkOrderRecord, 'ownerId'>) => Promise<void>;
  onUpdateWorkOrderStatus: (id: string, status: WorkOrderStatus) => Promise<void>;
  onAddInspection: (entry: Omit<InspectionEntry, 'ownerId'>) => Promise<void>;
}

export const InspectionSubModule: React.FC<InspectionSubModuleProps> = ({
  pageId,
  breakdowns,
  workOrders,
  inspections,
  onAddWorkOrder,
  onUpdateWorkOrderStatus,
  onAddInspection,
}) => {
  const { permissions, profile } = useAuth();
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [showNewWoModal, setShowNewWoModal] = useState(false);

  // Inspection Form state
  const [inspForm, setInspForm] = useState({
    unit: '',
    category: 'RTG Crane',
    branch: 'Banten',
    division: 'Operation' as EquipmentDivision,
    result: 'Pass' as InspectionEntry['result'],
    cause: 'None' as BreakdownCause,
    inspectorName: profile.displayName,
    inspectionDate: '12/29/2026',
    score: '92',
    notes: '',
  });
  const [inspErrors, setInspErrors] = useState<Record<string, string>>({});

  // Work Order Form state
  const [woForm, setWoForm] = useState({
    code: `WO-2026-${Math.floor(1000 + Math.random() * 8999)}`,
    unit: '',
    branch: 'Banten',
    title: '',
    priority: 'High' as WorkOrderPriority,
    status: 'Open' as WorkOrderStatus,
    assignedTo: 'Budi Santoso',
    dueDate: '01/05/2027',
  });
  const [woErrors, setWoErrors] = useState<Record<string, string>>({});

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const handleSubmitInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateInspectionForm(inspForm);
    if (Object.keys(errs).length > 0) {
      setInspErrors(errs);
      return;
    }
    await onAddInspection({
      id: `insp-${Date.now()}`,
      unit: inspForm.unit.trim(),
      category: inspForm.category,
      branch: inspForm.branch,
      division: inspForm.division,
      result: inspForm.result,
      cause: inspForm.result === 'Pass' ? 'None' : inspForm.cause,
      inspectorName: inspForm.inspectorName.trim(),
      inspectionDate: inspForm.inspectionDate,
      score: Number(inspForm.score),
      notes: inspForm.notes.trim(),
    });
    setInspErrors({});
    setInspForm((prev) => ({ ...prev, unit: '', notes: '', score: '92' }));
    flash('Daily inspection entry saved');
  };

  const handleSubmitWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateWorkOrderForm(woForm);
    if (Object.keys(errs).length > 0) {
      setWoErrors(errs);
      return;
    }
    await onAddWorkOrder({
      id: `wo-${Date.now()}`,
      ...woForm,
      unit: woForm.unit.trim(),
      title: woForm.title.trim(),
      assignedTo: woForm.assignedTo.trim(),
    });
    setShowNewWoModal(false);
    setWoErrors({});
    setWoForm((prev) => ({
      ...prev,
      code: `WO-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      unit: '',
      title: '',
    }));
    flash('Work order created');
  };

  const monthlyPerf = useMemo(
    () => [
      { month: 'Jul', readiness: 88.2, inspections: 810 },
      { month: 'Aug', readiness: 89.6, inspections: 845 },
      { month: 'Sep', readiness: 90.4, inspections: 862 },
      { month: 'Oct', readiness: 91.1, inspections: 884 },
      { month: 'Nov', readiness: 91.8, inspections: 892 },
      { month: 'Dec', readiness: 92.4, inspections: 900 },
    ],
    []
  );

  // Daily Inspection Form or Log
  if (pageId === 'inspection-daily' || pageId === 'inspection-daily-list' || pageId === 'inspection-daily-form') {
    const filteredInsp = inspections.filter((i) =>
      `${i.unit} ${i.branch} ${i.category} ${i.inspectorName} ${i.result}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
    const cols = [
      { header: 'Unit', accessor: (r: InspectionEntry) => r.unit },
      { header: 'Category', accessor: (r: InspectionEntry) => r.category },
      { header: 'Branch', accessor: (r: InspectionEntry) => r.branch },
      { header: 'Division', accessor: (r: InspectionEntry) => r.division },
      { header: 'Result', accessor: (r: InspectionEntry) => r.result },
      { header: 'Score', accessor: (r: InspectionEntry) => r.score },
      { header: 'Inspector', accessor: (r: InspectionEntry) => r.inspectorName },
      { header: 'Date', accessor: (r: InspectionEntry) => r.inspectionDate },
    ];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Daily Inspection</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Log equipment readiness checklists and monitor inspection outcomes across branches.
            </p>
          </div>
          {toast && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {toast}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* New Inspection Form */}
          <form
            onSubmit={handleSubmitInspection}
            className="xl:col-span-4 bg-white rounded-[14px] border border-[#E6EBF2] p-5 space-y-3"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <ClipboardCheck className="w-4 h-4 text-[#3B5BDB]" />
              <h2 className="text-sm font-bold text-slate-900">Log Inspection Entry</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="col-span-2">
                <span className="font-semibold text-slate-700 block mb-1">Unit Code *</span>
                <input
                  type="text"
                  value={inspForm.unit}
                  onChange={(e) => setInspForm({ ...inspForm, unit: e.target.value })}
                  placeholder="e.g. RTG 03"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-[#3B5BDB]"
                />
                {inspErrors.unit && <span className="text-red-600 text-[11px]">{inspErrors.unit}</span>}
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Category</span>
                <select
                  value={inspForm.category}
                  onChange={(e) => setInspForm({ ...inspForm, category: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  {EQUIPMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Branch</span>
                <select
                  value={inspForm.branch}
                  onChange={(e) => setInspForm({ ...inspForm, branch: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Division</span>
                <select
                  value={inspForm.division}
                  onChange={(e) =>
                    setInspForm({ ...inspForm, division: e.target.value as EquipmentDivision })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Production">Production</option>
                  <option value="Operation">Operation</option>
                  <option value="Structure">Structure</option>
                  <option value="Sanitary">Sanitary</option>
                </select>
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Result</span>
                <select
                  value={inspForm.result}
                  onChange={(e) =>
                    setInspForm({ ...inspForm, result: e.target.value as InspectionEntry['result'] })
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Pass">Pass</option>
                  <option value="Warning">Warning</option>
                  <option value="Fail">Fail</option>
                </select>
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Score (0–100) *</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={inspForm.score}
                  onChange={(e) => setInspForm({ ...inspForm, score: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 tabular-nums"
                />
                {inspErrors.score && <span className="text-red-600 text-[11px]">{inspErrors.score}</span>}
              </label>

              <label>
                <span className="font-semibold text-slate-700 block mb-1">Date *</span>
                <input
                  type="text"
                  value={inspForm.inspectionDate}
                  onChange={(e) => setInspForm({ ...inspForm, inspectionDate: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </label>

              <label className="col-span-2">
                <span className="font-semibold text-slate-700 block mb-1">Inspector Name *</span>
                <input
                  type="text"
                  value={inspForm.inspectorName}
                  onChange={(e) => setInspForm({ ...inspForm, inspectorName: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
                {inspErrors.inspectorName && (
                  <span className="text-red-600 text-[11px]">{inspErrors.inspectorName}</span>
                )}
              </label>

              <label className="col-span-2">
                <span className="font-semibold text-slate-700 block mb-1">Notes</span>
                <textarea
                  rows={2}
                  value={inspForm.notes}
                  onChange={(e) => setInspForm({ ...inspForm, notes: e.target.value })}
                  placeholder="Observations or follow-up notes..."
                  className="w-full p-2.5 rounded-lg border border-slate-200"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full h-9 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Submit Inspection
            </button>
          </form>

          {/* Inspection Log Table */}
          <div className="xl:col-span-8 bg-white rounded-[14px] border border-[#E6EBF2] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search inspections..."
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#3B5BDB]"
                />
              </div>
              {permissions.canExportReports && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => exportToExcel(filteredInsp, cols, 'IPC_Daily_Inspections.xlsx', 'Inspections')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-emerald-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
                  </button>
                  <button
                    onClick={() => exportToCsv(filteredInsp, cols, 'IPC_Daily_Inspections.csv')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                  <button
                    onClick={() => exportToPdf(filteredInsp, cols, 'Daily Inspection Report', 'IPC_Daily_Inspections.pdf')}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> PDF
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Unit</th>
                    <th className="py-2.5 px-3 font-semibold">Branch</th>
                    <th className="py-2.5 px-3 font-semibold">Division</th>
                    <th className="py-2.5 px-3 font-semibold">Result</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Score</th>
                    <th className="py-2.5 px-3 font-semibold">Inspector</th>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInsp.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">{row.unit}</td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{row.branch}</td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{row.division}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            row.result === 'Pass'
                              ? 'bg-emerald-50 text-emerald-700'
                              : row.result === 'Warning'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-600'
                          }`}
                        >
                          {row.result}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-800">
                        {row.score}%
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{row.inspectorName}</td>
                      <td className="py-2.5 px-3 text-slate-500 font-mono tabular-nums whitespace-nowrap">
                        {row.inspectionDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fast Response Breakdown
  if (pageId === 'inspection-fast-response') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Fast Response Breakdown</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track urgent equipment breakdowns, assign root causes, and export audit sheets.
          </p>
        </div>
        <div className="bg-white rounded-[14px] border border-[#E6EBF2] p-5">
          <ListBreakdownWidget
            records={breakdowns}
            onInspectRecord={() => {}}
            canManage={permissions.canManageBreakdowns}
            pageSize={10}
          />
        </div>
      </div>
    );
  }

  // Work Order Management
  if (pageId === 'inspection-work-order') {
    const filteredWo = workOrders.filter((w) =>
      `${w.code} ${w.unit} ${w.branch} ${w.title} ${w.assignedTo}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
    const woCols = [
      { header: 'Code', accessor: (w: WorkOrderRecord) => w.code },
      { header: 'Unit', accessor: (w: WorkOrderRecord) => w.unit },
      { header: 'Branch', accessor: (w: WorkOrderRecord) => w.branch },
      { header: 'Title', accessor: (w: WorkOrderRecord) => w.title },
      { header: 'Priority', accessor: (w: WorkOrderRecord) => w.priority },
      { header: 'Status', accessor: (w: WorkOrderRecord) => w.status },
      { header: 'Assigned To', accessor: (w: WorkOrderRecord) => w.assignedTo },
      { header: 'Due Date', accessor: (w: WorkOrderRecord) => w.dueDate },
    ];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Work Order Management</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Coordinate corrective and preventive maintenance tasks across port terminals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {toast && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                {toast}
              </span>
            )}
            {permissions.canManageWorkOrders && (
              <button
                onClick={() => setShowNewWoModal(true)}
                className="h-9 px-3.5 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New Work Order
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search work orders..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#3B5BDB]"
              />
            </div>
            {permissions.canExportReports && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => exportToExcel(filteredWo, woCols, 'IPC_Work_Orders.xlsx', 'WorkOrders')}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-emerald-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
                </button>
                <button
                  onClick={() => exportToPdf(filteredWo, woCols, 'Maintenance Work Orders', 'IPC_Work_Orders.pdf')}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> PDF
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Code</th>
                  <th className="py-2.5 px-3 font-semibold">Unit</th>
                  <th className="py-2.5 px-3 font-semibold">Branch</th>
                  <th className="py-2.5 px-3 font-semibold">Task Title</th>
                  <th className="py-2.5 px-3 font-semibold">Priority</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Assigned To</th>
                  <th className="py-2.5 px-3 font-semibold">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredWo.map((wo) => (
                  <tr key={wo.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#3B5BDB] whitespace-nowrap">
                      {wo.code}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">{wo.unit}</td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{wo.branch}</td>
                    <td className="py-2.5 px-3 text-slate-700 max-w-xs truncate">{wo.title}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700 font-medium">{wo.priority}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {permissions.canManageWorkOrders ? (
                        <select
                          value={wo.status}
                          onChange={(e) => onUpdateWorkOrderStatus(wo.id, e.target.value as WorkOrderStatus)}
                          className="h-7 px-2 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-700 cursor-pointer"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Waiting Parts">Waiting Parts</option>
                          <option value="Completed">Completed</option>
                        </select>
                      ) : (
                        <span className="text-slate-700 font-medium">{wo.status}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{wo.assignedTo}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {wo.dueDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showNewWoModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/45 p-4 flex items-center justify-center">
            <form
              onSubmit={handleSubmitWorkOrder}
              className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Create Work Order</h3>
                <button
                  type="button"
                  onClick={() => setShowNewWoModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">WO Code *</span>
                  <input
                    value={woForm.code}
                    onChange={(e) => setWoForm({ ...woForm, code: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                  {woErrors.code && <span className="text-red-600 text-[11px]">{woErrors.code}</span>}
                </label>
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">Unit *</span>
                  <input
                    value={woForm.unit}
                    onChange={(e) => setWoForm({ ...woForm, unit: e.target.value })}
                    placeholder="e.g. RTG 01"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                  {woErrors.unit && <span className="text-red-600 text-[11px]">{woErrors.unit}</span>}
                </label>
                <label className="sm:col-span-2">
                  <span className="font-semibold text-slate-700 block mb-1">Task Title *</span>
                  <input
                    value={woForm.title}
                    onChange={(e) => setWoForm({ ...woForm, title: e.target.value })}
                    placeholder="Describe maintenance task..."
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                  {woErrors.title && <span className="text-red-600 text-[11px]">{woErrors.title}</span>}
                </label>
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">Branch</span>
                  <select
                    value={woForm.branch}
                    onChange={(e) => setWoForm({ ...woForm, branch: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">Priority</span>
                  <select
                    value={woForm.priority}
                    onChange={(e) =>
                      setWoForm({ ...woForm, priority: e.target.value as WorkOrderPriority })
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </label>
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">Assigned Technician *</span>
                  <input
                    value={woForm.assignedTo}
                    onChange={(e) => setWoForm({ ...woForm, assignedTo: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200"
                  />
                  {woErrors.assignedTo && (
                    <span className="text-red-600 text-[11px]">{woErrors.assignedTo}</span>
                  )}
                </label>
                <label>
                  <span className="font-semibold text-slate-700 block mb-1">Due Date *</span>
                  <input
                    value={woForm.dueDate}
                    onChange={(e) => setWoForm({ ...woForm, dueDate: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                  />
                </label>
              </div>
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewWoModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Laporan Kesiapan Alat & Reporting Suite
  if (
    pageId === 'inspection-readiness' ||
    pageId === 'inspection-reporting' ||
    pageId.startsWith('report-')
  ) {
    const branchCols = [
      { header: 'Code', accessor: (b: (typeof BRANCHES)[0]) => b.code },
      { header: 'Branch', accessor: (b: (typeof BRANCHES)[0]) => b.name },
      { header: 'Region', accessor: (b: (typeof BRANCHES)[0]) => b.region },
      { header: 'Equipment', accessor: (b: (typeof BRANCHES)[0]) => b.equipmentCount },
      { header: 'Readiness (%)', accessor: (b: (typeof BRANCHES)[0]) => b.readinessPct },
    ];

    const reportCards = [
      {
        title: 'Daily Inspection Report',
        desc: `${inspections.length} logged daily checklists across all terminals.`,
        onExcel: () =>
          exportToExcel(
            inspections,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Division', accessor: (r) => r.division },
              { header: 'Result', accessor: (r) => r.result },
              { header: 'Score', accessor: (r) => r.score },
              { header: 'Date', accessor: (r) => r.inspectionDate },
            ],
            'IPC_Daily_Inspection_Report.xlsx'
          ),
        onCsv: () =>
          exportToCsv(
            inspections,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Result', accessor: (r) => r.result },
              { header: 'Score', accessor: (r) => r.score },
            ],
            'IPC_Daily_Inspection_Report.csv'
          ),
        onPdf: () =>
          exportToPdf(
            inspections,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Result', accessor: (r) => r.result },
              { header: 'Score', accessor: (r) => r.score },
            ],
            'Daily Inspection Report',
            'IPC_Daily_Inspection_Report.pdf'
          ),
      },
      {
        title: 'Breakdown Report',
        desc: `${breakdowns.length} equipment breakdown and standby events.`,
        onExcel: () =>
          exportToExcel(
            breakdowns,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Status', accessor: (r) => r.status },
              { header: 'Cause', accessor: (r) => r.cause || '-' },
              { header: 'Date', accessor: (r) => r.inspectionDate },
            ],
            'IPC_Breakdown_Report.xlsx'
          ),
        onCsv: () =>
          exportToCsv(
            breakdowns,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Status', accessor: (r) => r.status },
              { header: 'Cause', accessor: (r) => r.cause || '-' },
            ],
            'IPC_Breakdown_Report.csv'
          ),
        onPdf: () =>
          exportToPdf(
            breakdowns,
            [
              { header: 'Unit', accessor: (r) => r.unit },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Status', accessor: (r) => r.status },
              { header: 'Cause', accessor: (r) => r.cause || '-' },
            ],
            'Equipment Breakdown Report',
            'IPC_Breakdown_Report.pdf'
          ),
      },
      {
        title: 'Equipment Condition Report',
        desc: `${INITIAL_EQUIPMENT_CONDITIONS.length} port equipment categories.`,
        onExcel: () =>
          exportToExcel(
            INITIAL_EQUIPMENT_CONDITIONS,
            [
              { header: 'Category', accessor: (r) => r.category },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Operation', accessor: (r) => r.operation },
              { header: 'Breakdown', accessor: (r) => r.breakdown },
              { header: 'Standby', accessor: (r) => r.standby },
            ],
            'IPC_Equipment_Condition_Report.xlsx'
          ),
        onCsv: () =>
          exportToCsv(
            INITIAL_EQUIPMENT_CONDITIONS,
            [
              { header: 'Category', accessor: (r) => r.category },
              { header: 'Operation', accessor: (r) => r.operation },
              { header: 'Breakdown', accessor: (r) => r.breakdown },
            ],
            'IPC_Equipment_Condition_Report.csv'
          ),
        onPdf: () =>
          exportToPdf(
            INITIAL_EQUIPMENT_CONDITIONS,
            [
              { header: 'Category', accessor: (r) => r.category },
              { header: 'Branch', accessor: (r) => r.branch },
              { header: 'Operation', accessor: (r) => r.operation },
              { header: 'Breakdown', accessor: (r) => r.breakdown },
            ],
            'Equipment Condition Report',
            'IPC_Equipment_Condition_Report.pdf'
          ),
      },
      {
        title: 'Branch-wise Report',
        desc: `${BRANCHES.length} operating port branches and readiness KPIs.`,
        onExcel: () => exportToExcel(BRANCHES, branchCols, 'IPC_Branch_Readiness_Report.xlsx'),
        onCsv: () => exportToCsv(BRANCHES, branchCols, 'IPC_Branch_Readiness_Report.csv'),
        onPdf: () =>
          exportToPdf(BRANCHES, branchCols, 'Branch-wise Readiness Report', 'IPC_Branch_Readiness_Report.pdf'),
      },
      {
        title: 'Monthly Performance Report',
        desc: '6-month inspection volume and readiness progression.',
        onExcel: () =>
          exportToExcel(
            monthlyPerf,
            [
              { header: 'Month', accessor: (r) => r.month },
              { header: 'Readiness (%)', accessor: (r) => r.readiness },
              { header: 'Inspections', accessor: (r) => r.inspections },
            ],
            'IPC_Monthly_Performance_Report.xlsx'
          ),
        onCsv: () =>
          exportToCsv(
            monthlyPerf,
            [
              { header: 'Month', accessor: (r) => r.month },
              { header: 'Readiness (%)', accessor: (r) => r.readiness },
              { header: 'Inspections', accessor: (r) => r.inspections },
            ],
            'IPC_Monthly_Performance_Report.csv'
          ),
        onPdf: () =>
          exportToPdf(
            monthlyPerf,
            [
              { header: 'Month', accessor: (r) => r.month },
              { header: 'Readiness (%)', accessor: (r) => r.readiness },
              { header: 'Inspections', accessor: (r) => r.inspections },
            ],
            'Monthly Performance Report',
            'IPC_Monthly_Performance_Report.pdf'
          ),
      },
    ];

    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {pageId === 'inspection-readiness' ? 'Laporan Kesiapan Alat' : 'Reports & Export Center'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Download operational, breakdown, and readiness reports in Excel, CSV, or PDF formats.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white rounded-[14px] border border-[#E6EBF2] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Branch Equipment Readiness (%)</h2>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BRANCHES} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="readinessPct" name="Readiness %" fill="#3B5BDB" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-[14px] border border-[#E6EBF2] p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Monthly Performance Trend</h2>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyPerf} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="inspections" name="Inspections" fill="#00C26B" radius={[6, 6, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportCards.map((rc) => (
            <div
              key={rc.title}
              className="bg-white rounded-[14px] border border-[#E6EBF2] p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{rc.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{rc.desc}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={rc.onExcel}
                  disabled={!permissions.canExportReports}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 text-xs font-medium text-slate-700 hover:text-emerald-700 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
                </button>
                <button
                  onClick={rc.onCsv}
                  disabled={!permissions.canExportReports}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
                <button
                  onClick={rc.onPdf}
                  disabled={!permissions.canExportReports}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-red-50 text-xs font-medium text-slate-700 hover:text-red-600 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // PM / Monitoring PM
  if (
    pageId === 'inspection-pm' ||
    pageId === 'inspection-pm-schedule' ||
    pageId === 'inspection-pm-checklist' ||
    pageId === 'inspection-monitoring-pm'
  ) {
    const pmTasks = [
      { unit: 'RTG 01', branch: 'Banten', interval: '250 Hours', progress: 92, due: '12/30/2026', state: 'Due Soon' },
      { unit: 'CC 04', branch: 'Tanjung Priok', interval: '500 Hours', progress: 64, due: '01/08/2027', state: 'On Track' },
      { unit: 'RS 07', branch: 'Pontianak', interval: '250 Hours', progress: 100, due: '12/28/2026', state: 'Completed' },
      { unit: 'FL 12', branch: 'Panjang', interval: '100 Hours', progress: 78, due: '01/03/2027', state: 'On Track' },
      { unit: 'MC 03', branch: 'Teluk Bayur', interval: '1000 Hours', progress: 45, due: '01/19/2027', state: 'Scheduled' },
    ];

    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Preventive Maintenance & Monitoring</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track scheduled service hours, PM compliance, and technician readiness.
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Unit</th>
                  <th className="py-3 px-4 font-semibold">Branch</th>
                  <th className="py-3 px-4 font-semibold">Service Interval</th>
                  <th className="py-3 px-4 font-semibold">Completion</th>
                  <th className="py-3 px-4 font-semibold">Next Due</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pmTasks.map((t) => (
                  <tr key={t.unit} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{t.unit}</td>
                    <td className="py-3 px-4 text-slate-600">{t.branch}</td>
                    <td className="py-3 px-4 text-slate-600 font-mono">{t.interval}</td>
                    <td className="py-3 px-4 w-48">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              t.progress >= 100
                                ? 'bg-emerald-500'
                                : t.progress >= 85
                                ? 'bg-amber-500'
                                : 'bg-[#3B5BDB]'
                            }`}
                            style={{ width: `${t.progress}%` }}
                          />
                        </div>
                        <span className="tabular-nums font-mono text-slate-600">{t.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{t.due}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{t.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Config Pages (Branches & Breakdown Causes)
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Inspection Configuration</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Master data for port branches, equipment categories, and breakdown root causes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-[14px] border border-[#E6EBF2] p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#3B5BDB]" />
            Operating Branches ({BRANCHES.length})
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {BRANCHES.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900">{b.name}</span>
                  <span className="text-slate-400 ml-2 font-mono">{b.code}</span>
                  <p className="text-slate-500 text-[11px]">{b.region}</p>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-semibold text-slate-800">{b.equipmentCount} units</div>
                  <div className="text-[11px] text-emerald-600">{b.readinessPct}% ready</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#3B5BDB]" />
            Breakdown Cause Taxonomy
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {BREAKDOWN_CAUSES.map((cause) => (
              <div key={cause} className="py-2.5 flex items-center justify-between">
                <span className="font-medium text-slate-800">{cause}</span>
                <span className="text-slate-400">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
