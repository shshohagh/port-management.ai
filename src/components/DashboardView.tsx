import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Filter,
  LayoutGrid,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateBreakdownForm } from '../lib/validation';
import {
  BRANCHES,
  BREAKDOWN_CAUSES,
  computeBranchEquipmentData,
  computeBreakdownCauseData,
  computeGroupConditionData,
  computeInspectionStatusData,
  computeMonthlyKpiTargets,
  DEFAULT_LAYOUT,
  EQUIPMENT_CATEGORIES,
} from '../services/erpDataService';
import {
  BreakdownCause,
  BreakdownRecord,
  BreakdownStatus,
  ChartViewMode,
  DashboardFilters,
  DashboardLayoutConfig,
  EquipmentDivision,
  LayoutPreset,
  WidgetId,
} from '../types/erp';
import {
  KondisiGrupWidget,
  KondisiPercabangWidget,
  KpiTargetWidget,
  ListBreakdownWidget,
  PenyebabKerusakanWidget,
  STATUS_BADGE_CLASS,
  StatusInspeksiWidget,
  WIDGET_METADATA,
  WidgetFrame,
} from './widgets/DashboardWidgets';

interface DashboardViewProps {
  filters: DashboardFilters;
  onFiltersChange: (next: DashboardFilters) => void;
  layout: DashboardLayoutConfig;
  onLayoutChange: (next: DashboardLayoutConfig) => void;
  onSaveLayout: (next: DashboardLayoutConfig) => Promise<void>;
  breakdowns: BreakdownRecord[];
  onAddBreakdown: (record: Omit<BreakdownRecord, 'ownerId'>) => Promise<void>;
  onUpdateBreakdownStatus: (id: string, status: BreakdownStatus) => Promise<void>;
  onDeleteBreakdown: (id: string) => Promise<void>;
  onNavigate: (pageId: string) => void;
  onRefresh: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  filters,
  onFiltersChange,
  layout,
  onLayoutChange,
  onSaveLayout,
  breakdowns,
  onAddBreakdown,
  onUpdateBreakdownStatus,
  onDeleteBreakdown,
  onNavigate,
  onRefresh,
}) => {
  const { permissions } = useAuth();
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [draggingId, setDraggingId] = useState<WidgetId | null>(null);
  const [dragTargetId, setDragTargetId] = useState<WidgetId | null>(null);
  const [fullscreenWidget, setFullscreenWidget] = useState<WidgetId | null>(null);
  const [selectedBreakdown, setSelectedBreakdown] = useState<BreakdownRecord | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [savingToast, setSavingToast] = useState<string | null>(null);
  const [refreshSpin, setRefreshSpin] = useState(false);

  const layoutRef = useRef<HTMLDivElement>(null);

  // Add Breakdown form state
  const [formState, setFormState] = useState({
    unit: '',
    branch: 'Banten',
    category: 'RTG Crane',
    division: 'Operation' as EquipmentDivision,
    status: 'Breakdown' as BreakdownStatus,
    cause: 'Hydraulic' as BreakdownCause,
    inspectionDate: '12/29/2026',
    severity: 'High' as BreakdownRecord['severity'],
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (layoutRef.current && !layoutRef.current.contains(e.target as Node)) {
        setLayoutMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const flashToast = (msg: string) => {
    setSavingToast(msg);
    setTimeout(() => setSavingToast(null), 2400);
  };

  const inspectionStatusData = useMemo(() => computeInspectionStatusData(filters), [filters]);
  const breakdownCauseData = useMemo(() => computeBreakdownCauseData(filters), [filters]);
  const branchEquipmentData = useMemo(() => computeBranchEquipmentData(filters), [filters]);
  const groupConditionData = useMemo(() => computeGroupConditionData(filters), [filters]);
  const kpiMonthlyData = useMemo(() => computeMonthlyKpiTargets(filters, 'monthly'), [filters]);
  const kpiBranchData = useMemo(() => computeMonthlyKpiTargets(filters, 'branch'), [filters]);

  const filteredBreakdowns = useMemo(() => {
    return breakdowns.filter((b) => {
      if (filters.branch !== 'All' && b.branch !== filters.branch) return false;
      if (filters.equipment !== 'All' && b.category !== filters.equipment) return false;
      if (filters.status !== 'All' && b.status !== filters.status) return false;
      return true;
    });
  }, [breakdowns, filters]);

  const activeFilterCount =
    (filters.dateRange !== 'today' && filters.dateRange !== 'all' ? 1 : 0) +
    (filters.branch !== 'All' ? 1 : 0) +
    (filters.equipment !== 'All' ? 1 : 0) +
    (filters.status !== 'All' ? 1 : 0);

  const visibleWidgets = layout.widgetOrder.filter((id) => !layout.hiddenWidgets.includes(id));

  const updateChartType = (id: WidgetId, mode: ChartViewMode) => {
    const next: DashboardLayoutConfig = {
      ...layout,
      chartTypes: { ...layout.chartTypes, [id]: mode },
    };
    onLayoutChange(next);
  };

  const toggleMinimize = (id: WidgetId) => {
    const isMin = layout.minimizedWidgets.includes(id);
    const minimizedWidgets = isMin
      ? layout.minimizedWidgets.filter((w) => w !== id)
      : [...layout.minimizedWidgets, id];
    onLayoutChange({ ...layout, minimizedWidgets });
  };

  const hideWidget = (id: WidgetId) => {
    if (layout.hiddenWidgets.includes(id)) return;
    onLayoutChange({ ...layout, hiddenWidgets: [...layout.hiddenWidgets, id] });
  };

  const restoreWidget = (id: WidgetId) => {
    onLayoutChange({
      ...layout,
      hiddenWidgets: layout.hiddenWidgets.filter((w) => w !== id),
      minimizedWidgets: layout.minimizedWidgets.filter((w) => w !== id),
    });
  };

  const setPreset = (preset: LayoutPreset) => {
    onLayoutChange({ ...layout, layoutPreset: preset });
  };

  const handleSaveLayout = async () => {
    await onSaveLayout(layout);
    setLayoutMenuOpen(false);
    flashToast('Dashboard layout saved');
  };

  const handleResetLayout = () => {
    onLayoutChange(DEFAULT_LAYOUT);
    flashToast('Layout reset to default');
  };

  const handleRefresh = () => {
    setRefreshSpin(true);
    onRefresh();
    setTimeout(() => setRefreshSpin(false), 550);
  };

  // Drag & Drop handlers
  const handleDragStart = (id: WidgetId) => {
    setDraggingId(id);
  };

  const handleDragOver = (e: React.DragEvent, id: WidgetId) => {
    e.preventDefault();
    if (draggingId && draggingId !== id) {
      setDragTargetId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: WidgetId) => {
    e.preventDefault();
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      setDragTargetId(null);
      return;
    }
    const order = [...layout.widgetOrder];
    const fromIdx = order.indexOf(draggingId);
    const toIdx = order.indexOf(targetId);
    if (fromIdx !== -1 && toIdx !== -1) {
      order.splice(fromIdx, 1);
      order.splice(toIdx, 0, draggingId);
      onLayoutChange({ ...layout, widgetOrder: order });
      flashToast('Widget reordered — click Save Layout to persist');
    }
    setDraggingId(null);
    setDragTargetId(null);
  };

  const getWidgetSpanClass = (id: WidgetId): string => {
    if (layout.layoutPreset === 'wide-table') {
      return id === 'list-breakdown' || id === 'kpi-target' ? 'lg:col-span-3' : 'lg:col-span-1';
    }
    if (layout.layoutPreset === 'balanced-grid') {
      if (id === 'kpi-target') return 'lg:col-span-3';
      return id === 'list-breakdown' || id === 'kondisi-percabang'
        ? 'lg:col-span-2'
        : 'lg:col-span-1';
    }
    // Reference screenshot layout: 3 widgets top row, breakdown table (2 cols) + group chart (1 col), KPI target bar full width below
    if (id === 'kpi-target') return 'lg:col-span-3';
    return id === 'list-breakdown' ? 'lg:col-span-2' : 'lg:col-span-1';
  };

  const renderWidgetBody = (id: WidgetId, isExpanded = false) => {
    switch (id) {
      case 'status-inspeksi':
        return (
          <StatusInspeksiWidget
            data={inspectionStatusData}
            chartType={layout.chartTypes[id] || 'doughnut'}
            onChartTypeChange={(m) => updateChartType(id, m)}
            height={isExpanded ? 400 : 210}
          />
        );
      case 'penyebab-kerusakan':
        return (
          <PenyebabKerusakanWidget
            data={breakdownCauseData}
            chartType={layout.chartTypes[id] || 'doughnut'}
            onChartTypeChange={(m) => updateChartType(id, m)}
            height={isExpanded ? 400 : 210}
          />
        );
      case 'kondisi-percabang':
        return (
          <KondisiPercabangWidget
            data={branchEquipmentData}
            chartType={layout.chartTypes[id] || 'bar'}
            onChartTypeChange={(m) => updateChartType(id, m)}
            height={isExpanded ? 420 : 220}
          />
        );
      case 'list-breakdown':
        return (
          <ListBreakdownWidget
            records={filteredBreakdowns}
            onInspectRecord={setSelectedBreakdown}
            onAddBreakdown={() => {
              setFormErrors({});
              setAddModalOpen(true);
            }}
            canManage={permissions.canManageBreakdowns}
            pageSize={isExpanded ? 12 : 7}
          />
        );
      case 'kondisi-grup':
        return (
          <KondisiGrupWidget
            data={groupConditionData}
            chartType={layout.chartTypes[id] || 'bar'}
            onChartTypeChange={(m) => updateChartType(id, m)}
            height={isExpanded ? 420 : 230}
          />
        );
      case 'kpi-target':
        return (
          <KpiTargetWidget
            monthlyData={kpiMonthlyData}
            branchData={kpiBranchData}
            chartType={layout.chartTypes[id] || 'horizontal'}
            onChartTypeChange={(m) => updateChartType(id, m)}
            height={isExpanded ? 400 : 240}
          />
        );
    }
  };

  const handleSubmitBreakdown = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateBreakdownForm(formState);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    await onAddBreakdown({
      id: `brk-${Date.now()}`,
      unit: formState.unit.trim(),
      branch: formState.branch,
      category: formState.category,
      division: formState.division,
      status: formState.status,
      cause: formState.status === 'Breakdown' ? formState.cause : formState.cause,
      inspectionDate: formState.inspectionDate,
      severity: formState.severity,
      notes: formState.notes.trim(),
    });
    setAddModalOpen(false);
    setFormState({
      unit: '',
      branch: 'Banten',
      category: 'RTG Crane',
      division: 'Operation',
      status: 'Breakdown',
      cause: 'Hydraulic',
      inspectionDate: '12/29/2026',
      severity: 'High',
      notes: '',
    });
    flashToast('Breakdown record added');
  };

  return (
    <div className="space-y-4">
      {/* Top Control Row matching screenshot's clean top-right Change Layout button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              showFilters || activeFilterCount > 0
                ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3B5BDB]'
                : 'bg-white border-[#E6EBF2] text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#3B5BDB] text-white text-[10px] font-bold tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            onClick={handleRefresh}
            aria-label="Refresh dashboard data"
            className="h-9 px-3 rounded-lg border border-[#E6EBF2] bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshSpin ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {activeFilterCount > 0 && (
            <button
              onClick={() =>
                onFiltersChange({ dateRange: 'today', branch: 'All', equipment: 'All', status: 'All' })
              }
              className="h-9 px-2.5 text-xs font-medium text-[#3B5BDB] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Right: Change Layout Button */}
        <div ref={layoutRef} className="relative flex items-center gap-2">
          {savingToast && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
              {savingToast}
            </span>
          )}

          <button
            onClick={() => setLayoutMenuOpen((v) => !v)}
            className="h-9 px-3.5 rounded-lg border border-[#E6EBF2] bg-white hover:bg-slate-50 text-[13px] font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-[#3B5BDB]" />
            <span>Change Layout</span>
          </button>

          {layoutMenuOpen && (
            <div className="absolute right-0 top-11 w-72 bg-white rounded-xl border border-slate-200 shadow-xl p-4 z-40 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">Layout Preset</p>
                <div className="space-y-1">
                  {[
                    { id: 'reference' as LayoutPreset, label: 'Reference Grid (3 + 2)' },
                    { id: 'wide-table' as LayoutPreset, label: 'Wide Breakdown Table' },
                    { id: 'balanced-grid' as LayoutPreset, label: 'Balanced Analytics' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setPreset(opt.id)}
                      className={`w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        layout.layoutPreset === opt.id
                          ? 'bg-[#EEF2FF] text-[#3B5BDB] font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {layout.layoutPreset === opt.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-900 mb-2">Visible Widgets</p>
                <div className="space-y-1.5">
                  {(Object.keys(WIDGET_METADATA) as WidgetId[]).map((id) => {
                    const isHidden = layout.hiddenWidgets.includes(id);
                    return (
                      <label
                        key={id}
                        className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer py-0.5"
                      >
                        <span className="truncate">{WIDGET_METADATA[id].title}</span>
                        <input
                          type="checkbox"
                          checked={!isHidden}
                          onChange={() => (isHidden ? restoreWidget(id) : hideWidget(id))}
                          className="accent-[#3B5BDB] rounded cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center gap-2">
                <button
                  onClick={handleResetLayout}
                  className="flex-1 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
                <button
                  onClick={handleSaveLayout}
                  className="flex-1 h-8 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  Save Layout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Filter Bar */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-[#E6EBF2] p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 block mb-1">Date Range</span>
            <select
              value={filters.dateRange}
              onChange={(e) =>
                onFiltersChange({ ...filters, dateRange: e.target.value as DashboardFilters['dateRange'] })
              }
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#3B5BDB]"
            >
              <option value="today">Today (Default)</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="all">All Time</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 block mb-1">Branch</span>
            <select
              value={filters.branch}
              onChange={(e) => onFiltersChange({ ...filters, branch: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#3B5BDB]"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 block mb-1">Equipment Category</span>
            <select
              value={filters.equipment}
              onChange={(e) => onFiltersChange({ ...filters, equipment: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#3B5BDB]"
            >
              <option value="All">All Equipment</option>
              {EQUIPMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-500 block mb-1">Breakdown Status</span>
            <select
              value={filters.status}
              onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#3B5BDB]"
            >
              <option value="All">All Statuses</option>
              <option value="Opened">Opened</option>
              <option value="Breakdown">Breakdown</option>
              <option value="Standby">Standby</option>
              <option value="Closed">Closed</option>
            </select>
          </label>
        </div>
      )}

      {/* Hidden Widgets Quick Restore */}
      {layout.hiddenWidgets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 bg-white border border-dashed border-slate-300 rounded-xl px-4 py-2.5 text-xs">
          <span className="text-slate-500 font-medium">Hidden widgets:</span>
          {layout.hiddenWidgets.map((id) => (
            <button
              key={id}
              onClick={() => restoreWidget(id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#3B5BDB] font-medium hover:bg-[#E0E7FF] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              {WIDGET_METADATA[id].title}
            </button>
          ))}
        </div>
      )}

      {/* 5-Widget Interactive Drag-and-Drop Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {visibleWidgets.map((widgetId) => {
          const meta = WIDGET_METADATA[widgetId];
          return (
            <WidgetFrame
              key={widgetId}
              id={widgetId}
              title={meta.title}
              icon={meta.icon}
              minimized={layout.minimizedWidgets.includes(widgetId)}
              onToggleMinimize={toggleMinimize}
              onClose={hideWidget}
              onMaximize={(id) => setFullscreenWidget(id)}
              onViewDetail={() => onNavigate(meta.defaultPage)}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={() => {
                setDraggingId(null);
                setDragTargetId(null);
              }}
              isDragTarget={dragTargetId === widgetId}
              className={getWidgetSpanClass(widgetId)}
            >
              {renderWidgetBody(widgetId, false)}
            </WidgetFrame>
          );
        })}
      </div>

      {/* Fullscreen Widget Modal */}
      {fullscreenWidget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 p-4 lg:p-8 flex items-center justify-center">
          <div className="w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <WidgetFrame
              id={fullscreenWidget}
              title={WIDGET_METADATA[fullscreenWidget].title}
              icon={WIDGET_METADATA[fullscreenWidget].icon}
              minimized={false}
              isFullscreen
              dragEnabled={false}
              onToggleMinimize={() => {}}
              onClose={() => setFullscreenWidget(null)}
              onMaximize={() => setFullscreenWidget(null)}
              onViewDetail={() => {
                const target = WIDGET_METADATA[fullscreenWidget].defaultPage;
                setFullscreenWidget(null);
                onNavigate(target);
              }}
            >
              {renderWidgetBody(fullscreenWidget, true)}
            </WidgetFrame>
          </div>
        </div>
      )}

      {/* Breakdown Detail Modal */}
      {selectedBreakdown && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 p-4 flex items-center justify-center">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedBreakdown.unit}</h3>
                <p className="text-xs text-slate-500">
                  {selectedBreakdown.branch} · {selectedBreakdown.category}
                </p>
              </div>
              <button
                onClick={() => setSelectedBreakdown(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-slate-400 block mb-0.5">Status</span>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full font-semibold ${
                      STATUS_BADGE_CLASS[selectedBreakdown.status]
                    }`}
                  >
                    {selectedBreakdown.status}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-slate-400 block mb-0.5">Cause</span>
                  <span className="font-semibold text-slate-800">
                    {selectedBreakdown.cause || 'None'}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-slate-400 block mb-0.5">Inspection Date</span>
                  <span className="font-semibold text-slate-800 font-mono tabular-nums">
                    {selectedBreakdown.inspectionDate}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-slate-400 block mb-0.5">Severity</span>
                  <span className="font-semibold text-slate-800">{selectedBreakdown.severity}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1">Inspection Notes</p>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg">
                  {selectedBreakdown.notes || 'No additional inspection notes recorded.'}
                </p>
              </div>

              {permissions.canManageBreakdowns && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(['Opened', 'Breakdown', 'Standby', 'Closed'] as BreakdownStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={async () => {
                          await onUpdateBreakdownStatus(selectedBreakdown.id, st);
                          setSelectedBreakdown({ ...selectedBreakdown, status: st });
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selectedBreakdown.status === st
                            ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3B5BDB]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={async () => {
                      await onDeleteBreakdown(selectedBreakdown.id);
                      setSelectedBreakdown(null);
                    }}
                    className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Breakdown Modal (with strict client-side validation) */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 p-4 flex items-center justify-center">
          <form
            onSubmit={handleSubmitBreakdown}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Report Unit Breakdown</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Unit Code *</span>
                <input
                  type="text"
                  value={formState.unit}
                  onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                  placeholder="e.g. RTG 05"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-[#3B5BDB]"
                />
                {formErrors.unit && <span className="text-red-600 text-[11px]">{formErrors.unit}</span>}
              </label>

              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Cabang (Branch) *</span>
                <select
                  value={formState.branch}
                  onChange={(e) => setFormState({ ...formState, branch: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#3B5BDB]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Equipment Category</span>
                <select
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#3B5BDB]"
                >
                  {EQUIPMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Status</span>
                <select
                  value={formState.status}
                  onChange={(e) =>
                    setFormState({ ...formState, status: e.target.value as BreakdownStatus })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#3B5BDB]"
                >
                  <option value="Opened">Opened</option>
                  <option value="Breakdown">Breakdown</option>
                  <option value="Standby">Standby</option>
                  <option value="Closed">Closed</option>
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Penyebab Kerusakan</span>
                <select
                  value={formState.cause}
                  onChange={(e) =>
                    setFormState({ ...formState, cause: e.target.value as BreakdownCause })
                  }
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#3B5BDB]"
                >
                  <option value="">None / Pending</option>
                  {BREAKDOWN_CAUSES.filter((c) => c !== 'None').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-slate-700 block mb-1">Tanggal Inspeksi *</span>
                <input
                  type="text"
                  value={formState.inspectionDate}
                  onChange={(e) => setFormState({ ...formState, inspectionDate: e.target.value })}
                  placeholder="MM/DD/YYYY"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono focus:outline-none focus:border-[#3B5BDB]"
                />
                {formErrors.inspectionDate && (
                  <span className="text-red-600 text-[11px]">{formErrors.inspectionDate}</span>
                )}
              </label>

              <label className="block sm:col-span-2">
                <span className="font-semibold text-slate-700 block mb-1">Notes</span>
                <textarea
                  rows={2}
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  placeholder="Brief technical description..."
                  className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#3B5BDB]"
                />
                {formErrors.notes && <span className="text-red-600 text-[11px]">{formErrors.notes}</span>}
              </label>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-semibold cursor-pointer"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
