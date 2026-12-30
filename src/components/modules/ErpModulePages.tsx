import React, { useState } from 'react';
import {
  Check,
  MessageSquare,
  Send,
  Shield,
  UserCheck,
} from 'lucide-react';
import {
  ALL_ROLES,
  findNavItemById,
  ROLE_PERMISSIONS,
} from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { validateEmail, validatePhone } from '../../lib/validation';
import { BRANCHES } from '../../services/erpDataService';
import { MessageItem, UserRole } from '../../types/erp';

interface ErpModulePagesProps {
  pageId: string;
  messages: MessageItem[];
  onSendMessage: (text: string) => void;
}

const SAMPLE_EMPLOYEES = [
  { name: 'Budi Santoso', role: 'Lead Mechanic', branch: 'Banten', dept: 'JPP Maintenance', status: 'Active' },
  { name: 'Dewi Lestari', role: 'QA Supervisor', branch: 'Tanjung Priok', dept: 'Inspection', status: 'Active' },
  { name: 'Raka Pratama', role: 'Electrical Engineer', branch: 'Tanjung Priok', dept: 'Engineering', status: 'Active' },
  { name: 'Hendra Wijaya', role: 'Branch Manager', branch: 'Pontianak', dept: 'Operations', status: 'Active' },
  { name: 'Agus Setiawan', role: 'Inspector', branch: 'Banten', dept: 'Inspection', status: 'On Duty' },
  { name: 'Siti Aminah', role: 'HSE Officer', branch: 'Panjang', dept: 'Safety & Sanitary', status: 'Active' },
];

const MODULE_DESCRIPTIONS: Record<string, { title: string; summary: string; rows: { col1: string; col2: string; col3: string; col4: string }[]; headers: [string, string, string, string] }> = {
  'project-costing': {
    title: 'Project Costing',
    summary: 'Track maintenance capital budgets, spare-part procurement spend, and branch cost variance.',
    headers: ['Cost Center', 'Branch', 'Allocated Budget', 'Actual Spend'],
    rows: [
      { col1: 'RTG Overhaul Q4', col2: 'Banten', col3: 'IDR 2.40B', col4: 'IDR 1.92B' },
      { col1: 'Inverter Upgrade CC 04', col2: 'Tanjung Priok', col3: 'IDR 1.15B', col4: 'IDR 0.88B' },
      { col1: 'Spreader Refurbishment', col2: 'Panjang', col3: 'IDR 0.78B', col4: 'IDR 0.61B' },
      { col1: 'Hydraulic Seal Reserve', col2: 'Pontianak', col3: 'IDR 0.45B', col4: 'IDR 0.34B' },
    ],
  },
  'car-request': {
    title: 'Car Request',
    summary: 'Operational vehicle dispatch and port inspection shuttle requests.',
    headers: ['Request ID', 'Requester', 'Route / Terminal', 'Status'],
    rows: [
      { col1: 'CR-2026-412', col2: 'Agus Setiawan', col3: 'HQ → Banten Yard C', col4: 'Approved' },
      { col1: 'CR-2026-413', col2: 'Dewi Lestari', col3: 'Priok Berth 1 → Berth 5', col4: 'In Use' },
      { col1: 'CR-2026-414', col2: 'Raka Pratama', col3: 'Depot → Panjang Workshop', col4: 'Pending' },
    ],
  },
  'e-office': {
    title: 'E-Office',
    summary: 'Digital correspondence, internal memos, and electronic approval routing.',
    headers: ['Memo No.', 'Subject', 'Department', 'Status'],
    rows: [
      { col1: 'MEMO/JPP/129', col2: 'Q1 Preventive Maintenance Schedule', col3: 'Equipment JPP', col4: 'Approved' },
      { col1: 'MEMO/HSE/084', col2: 'Hydraulic Spill Containment Update', col3: 'HSE', col4: 'In Review' },
      { col1: 'MEMO/OPS/201', col2: 'Year-End Vessel Berth Readiness Plan', col3: 'Operations', col4: 'Published' },
    ],
  },
  regulasi: {
    title: 'Regulasi',
    summary: 'Compliance repository for maritime safety standards, ISO procedures, and port SOPs.',
    headers: ['Document Code', 'Title', 'Category', 'Effective Date'],
    rows: [
      { col1: 'SOP-INS-001', col2: 'Daily RTG Crane Safety Checklist', col3: 'Operations', col4: '01/15/2026' },
      { col1: 'ISO-9001-QMS', col2: 'Equipment Maintenance Quality Standard', col3: 'Compliance', col4: '03/01/2026' },
      { col1: 'SOP-BRK-014', col2: 'Fast Response Breakdown Escalation', col3: 'Maintenance', col4: '06/10/2026' },
    ],
  },
  'project-charter': {
    title: 'Project Charter',
    summary: 'Approved port engineering initiatives, sponsors, milestones, and target KPIs.',
    headers: ['Charter ID', 'Initiative', 'Sponsor', 'Phase'],
    rows: [
      { col1: 'PC-2026-01', col2: 'Automated Hydraulic Telemetry', col3: 'VP Engineering', col4: 'Execution' },
      { col1: 'PC-2026-02', col2: 'Tanjung Priok Crane Retrofit', col3: 'GM Operations', col4: 'Planning' },
    ],
  },
  'project-controller': {
    title: 'Project Controller',
    summary: 'Schedule health, milestone tracking, and resource allocation across active projects.',
    headers: ['Workstream', 'Planned %', 'Actual %', 'Variance'],
    rows: [
      { col1: 'Banten Yard Block C', col2: '85%', col3: '88%', col4: '+3%' },
      { col1: 'Priok Inverter Swap', col2: '60%', col3: '56%', col4: '-4%' },
      { col1: 'Pontianak Boom Overhaul', col2: '40%', col3: '42%', col4: '+2%' },
    ],
  },
  payroll: {
    title: 'Payroll',
    summary: 'Monthly technician payroll batches, overtime verification, and approval status.',
    headers: ['Batch', 'Branch', 'Headcount', 'Status'],
    rows: [
      { col1: 'Dec 2026 — Shift A/B', col2: 'Banten', col3: '84', col4: 'Processed' },
      { col1: 'Dec 2026 — Shift A/B', col2: 'Tanjung Priok', col3: '142', col4: 'Pending Review' },
      { col1: 'Dec 2026 — Shift A/B', col2: 'Panjang', col3: '61', col4: 'Processed' },
    ],
  },
  kpi: {
    title: 'KPI Performance',
    summary: 'Operational readiness, MTTR, MTBF, and inspection compliance targets.',
    headers: ['Metric', 'Target', 'Current', 'Status'],
    rows: [
      { col1: 'Fleet Readiness Rate', col2: '90.0%', col3: '92.4%', col4: 'On Target' },
      { col1: 'Daily Inspection Completion', col2: '95.0%', col3: '97.2%', col4: 'On Target' },
      { col1: 'Fast Response MTTR', col2: '< 4.0 hrs', col3: '3.6 hrs', col4: 'On Target' },
      { col1: 'Preventive Maintenance Ratio', col2: '80.0%', col3: '78.5%', col4: 'Watch' },
    ],
  },
  calendar: {
    title: 'Calendar',
    summary: 'Upcoming inspection windows, preventive maintenance shutdowns, and branch briefings.',
    headers: ['Date', 'Event', 'Branch', 'Owner'],
    rows: [
      { col1: '12/30/2026', col2: 'RTG 01 Hydraulic Seal Inspection', col3: 'Banten', col4: 'Budi Santoso' },
      { col1: '01/03/2027', col2: 'Monthly Branch Readiness Review', col3: 'All Branches', col4: 'VP Operations' },
      { col1: '01/08/2027', col2: 'CC 04 500-Hour PM Window', col3: 'Tanjung Priok', col4: 'Raka Pratama' },
    ],
  },
  attendances: {
    title: 'Attendances',
    summary: 'Shift attendance logs for inspectors, engineers, and terminal technicians.',
    headers: ['Employee', 'Shift', 'Check-in', 'Branch'],
    rows: [
      { col1: 'Budi Santoso', col2: 'Shift A (07:00)', col3: '06:51', col4: 'Banten' },
      { col1: 'Dewi Lestari', col2: 'Shift A (07:00)', col3: '06:58', col4: 'Tanjung Priok' },
      { col1: 'Agus Setiawan', col2: 'Shift B (15:00)', col3: '14:49', col4: 'Banten' },
    ],
  },
  recruitment: {
    title: 'Recruitment',
    summary: 'Active technical hiring requisitions for inspection and maintenance roles.',
    headers: ['Position', 'Branch', 'Applicants', 'Stage'],
    rows: [
      { col1: 'Senior RTG Mechanic', col2: 'Banten', col3: '18', col4: 'Technical Interview' },
      { col1: 'Electrical Inspector', col2: 'Tanjung Priok', col3: '24', col4: 'Screening' },
      { col1: 'PM Planning Specialist', col2: 'Pontianak', col3: '9', col4: 'Offer' },
    ],
  },
  apps: {
    title: 'Apps & Integrations',
    summary: 'Connected enterprise modules and cloud services powering IPC ERP.',
    headers: ['Application', 'Category', 'Status', 'Endpoint'],
    rows: [
      { col1: 'Firebase Firestore', col2: 'Database & Sync', col3: 'Connected', col4: 'Cloud Enterprise' },
      { col1: 'Firebase Authentication', col2: 'Identity & SSO', col3: 'Connected', col4: 'Google OAuth' },
      { col1: 'Excel / PDF Export Engine', col2: 'Reporting', col3: 'Active', col4: 'Client Engine' },
    ],
  },
};

export const ErpModulePages: React.FC<ErpModulePagesProps> = ({
  pageId,
  messages,
  onSendMessage,
}) => {
  const { profile, updateProfileLocal, switchPreviewRole, isAuthenticated } = useAuth();
  const [draftMsg, setDraftMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [formName, setFormName] = useState(profile.displayName);
  const [formEmail, setFormEmail] = useState(profile.email);
  const [formPhone, setFormPhone] = useState(profile.phone || '');
  const [formBranch, setFormBranch] = useState(profile.branch);
  const [formError, setFormError] = useState<string | null>(null);

  const navMeta = findNavItemById(pageId);

  // Discuss chat page
  if (pageId === 'discuss') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Discuss</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Direct team communication across inspection engineers and branch supervisors.
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] overflow-hidden flex flex-col h-[520px]">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#3B5BDB]" />
            <span className="text-sm font-bold text-slate-900">Operations & Inspection Channel</span>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#3B5BDB] text-xs font-bold flex items-center justify-center shrink-0">
                  {m.sender.split(' ').map((p) => p[0]).join('').slice(0, 2)}
                </div>
                <div className="bg-slate-50 rounded-xl px-3.5 py-2.5 max-w-lg">
                  <div className="flex items-center gap-2 text-xs mb-0.5">
                    <span className="font-semibold text-slate-900">{m.sender}</span>
                    <span className="text-slate-400">· {m.role}</span>
                    <span className="text-[11px] text-slate-400">{m.timeLabel}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{m.preview}</p>
                </div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!draftMsg.trim()) return;
              onSendMessage(draftMsg.trim());
              setDraftMsg('');
            }}
            className="p-3.5 border-t border-slate-100 flex items-center gap-2"
          >
            <input
              value={draftMsg}
              onChange={(e) => setDraftMsg(e.target.value)}
              placeholder="Write an update for the inspection team..."
              className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#3B5BDB]"
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Employees & User Management
  if (pageId === 'employees' || pageId === 'user-management') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {pageId === 'user-management' ? 'User Management' : 'Employees'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Directory of authorized IPC personnel and assigned RBAC access roles.
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Name</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Branch</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_EMPLOYEES.map((emp) => (
                  <tr key={emp.name} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{emp.name}</td>
                    <td className="py-3 px-4 text-slate-700">{emp.role}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.branch}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.dept}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <UserCheck className="w-3.5 h-3.5" /> {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Role & Permission Matrix
  if (pageId === 'role-permission') {
    const permsList: { key: keyof (typeof ROLE_PERMISSIONS)['Admin']; label: string }[] = [
      { key: 'canViewDashboard', label: 'View Dashboard' },
      { key: 'canCreateInspection', label: 'Submit Inspections' },
      { key: 'canManageBreakdowns', label: 'Manage Breakdowns' },
      { key: 'canManageWorkOrders', label: 'Manage Work Orders' },
      { key: 'canExportReports', label: 'Export Reports (Excel/PDF)' },
      { key: 'canManageUsers', label: 'User Management' },
      { key: 'canEditConfig', label: 'Edit System Config' },
    ];

    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Role & Permission Matrix</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Role-based access controls enforcing sidebar visibility and operational permissions.
          </p>
        </div>

        <div className="bg-white rounded-[14px] border border-[#E6EBF2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-semibold">Permission</th>
                  {ALL_ROLES.map((role) => (
                    <th key={role} className="py-3 px-4 font-semibold text-center">
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {permsList.map((p) => (
                  <tr key={p.key} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-800">{p.label}</td>
                    {ALL_ROLES.map((role) => {
                      const granted = ROLE_PERMISSIONS[role][p.key];
                      return (
                        <td key={role} className="py-3 px-4 text-center">
                          {granted ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-600">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Settings / User Profile
  if (pageId === 'settings') {
    const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      const emailErr = validateEmail(formEmail);
      const phoneErr = validatePhone(formPhone);
      if (!formName.trim()) {
        setFormError('Display name is required.');
        return;
      }
      if (emailErr) {
        setFormError(emailErr);
        return;
      }
      if (phoneErr) {
        setFormError(phoneErr);
        return;
      }
      setFormError(null);
      updateProfileLocal({
        displayName: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        branch: formBranch,
      });
      setSavedNotice('Profile preferences saved.');
      setTimeout(() => setSavedNotice(null), 2400);
    };

    return (
      <div className="space-y-4 max-w-2xl">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Settings & User Profile</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Update your personal contact details, default branch, and workspace preferences.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white rounded-[14px] border border-[#E6EBF2] p-6 space-y-4 text-xs"
        >
          {formError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
              {formError}
            </div>
          )}
          {savedNotice && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
              {savedNotice}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label>
              <span className="font-semibold text-slate-700 block mb-1">Display Name</span>
              <input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </label>
            <label>
              <span className="font-semibold text-slate-700 block mb-1">Email Address</span>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </label>
            <label>
              <span className="font-semibold text-slate-700 block mb-1">Phone Number</span>
              <input
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="+62 812 3456 7890"
                className="w-full h-9 px-3 rounded-lg border border-slate-200"
              />
            </label>
            <label>
              <span className="font-semibold text-slate-700 block mb-1">Default Branch</span>
              <select
                value={formBranch}
                onChange={(e) => setFormBranch(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white"
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </label>
          </div>

          {!isAuthenticated && (
            <div className="pt-3 border-t border-slate-100">
              <p className="font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#3B5BDB]" /> Preview Active Role
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_ROLES.map((r: UserRole) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => switchPreviewRole(r)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                      profile.role === r
                        ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3B5BDB]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="h-9 px-5 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Generic structured ERP module table page
  const mod = MODULE_DESCRIPTIONS[pageId];
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{mod?.title || navMeta?.label || 'Module'}</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {mod?.summary || 'Operational management view for IPC Port Company ERP.'}
        </p>
      </div>

      {mod && (
        <div className="bg-white rounded-[14px] border border-[#E6EBF2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <tr>
                  {mod.headers.map((h) => (
                    <th key={h} className="py-3 px-4 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mod.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{row.col1}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{row.col2}</td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{row.col3}</td>
                    <td className="py-3 px-4 font-medium text-[#3B5BDB] whitespace-nowrap">{row.col4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
