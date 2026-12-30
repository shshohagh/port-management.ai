import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  GripVertical,
  LineChart as LineChartIcon,
  List,
  Maximize2,
  Minimize2,
  Minus,
  PieChart as PieChartIcon,
  Plus,
  Search,
  Table2,
  Target,
  X,
  ArrowUpDown,
  AlignLeft,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { exportToExcel, exportToPdf } from '../../lib/exportService';
import {
  BreakdownRecord,
  ChartViewMode,
  EquipmentCategoryStat,
  GroupConditionStat,
  MonthlyKpiTarget,
  WidgetId,
} from '../../types/erp';

export const STATUS_BADGE_CLASS: Record<string, string> = {
  Opened: 'bg-[#DCFCE7] text-[#15803D]',
  Breakdown: 'bg-[#FEE2E2] text-[#DC2626]',
  Standby: 'bg-[#DBEAFE] text-[#1D4ED8]',
  Closed: 'bg-slate-100 text-slate-600',
};

interface WidgetFrameProps {
  id: WidgetId;
  title: string;
  icon: React.ReactNode;
  minimized: boolean;
  onToggleMinimize: (id: WidgetId) => void;
  onClose: (id: WidgetId) => void;
  onMaximize: (id: WidgetId) => void;
  onViewDetail: (id: WidgetId) => void;
  dragEnabled?: boolean;
  onDragStart?: (id: WidgetId) => void;
  onDragOver?: (e: React.DragEvent, id: WidgetId) => void;
  onDrop?: (e: React.DragEvent, id: WidgetId) => void;
  onDragEnd?: () => void;
  isDragTarget?: boolean;
  className?: string;
  isFullscreen?: boolean;
  children: React.ReactNode;
}

export const WidgetFrame: React.FC<WidgetFrameProps> = ({
  id,
  title,
  icon,
  minimized,
  onToggleMinimize,
  onClose,
  onMaximize,
  onViewDetail,
  dragEnabled = true,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragTarget = false,
  className = '',
  isFullscreen = false,
  children,
}) => {
  return (
    <section
      draggable={dragEnabled && !isFullscreen}
      onDragStart={() => onDragStart?.(id)}
      onDragOver={(e) => onDragOver?.(e, id)}
      onDrop={(e) => onDrop?.(e, id)}
      onDragEnd={onDragEnd}
      className={`bg-white rounded-[14px] border border-[#E6EBF2] shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col transition-colors ${
        isDragTarget ? 'widget-drag-over' : ''
      } ${className}`}
    >
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-transparent">
        <div className="flex items-center gap-2 min-w-0">
          {dragEnabled && !isFullscreen && (
            <span
              className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing shrink-0"
              title="Drag to reorder widget"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="text-[#3B5BDB] shrink-0">{icon}</span>
          <h2 className="text-[13.5px] font-bold text-slate-900 truncate">{title}</h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => onViewDetail(id)}
            className="text-[11.5px] font-semibold text-[#3B5BDB] hover:underline whitespace-nowrap cursor-pointer mr-1"
          >
            Lihat detail
          </button>
          {!isFullscreen && (
            <button
              onClick={() => onMaximize(id)}
              title="Full screen"
              aria-label={`Expand ${title}`}
              className="w-6 h-6 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          )}
          {isFullscreen ? (
            <button
              onClick={() => onMaximize(id)}
              title="Exit full screen"
              aria-label={`Exit full screen ${title}`}
              className="w-7 h-7 rounded-md hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          ) : (
            <>
              <button
                onClick={() => onToggleMinimize(id)}
                title={minimized ? 'Restore widget' : 'Minimize widget'}
                aria-label={`${minimized ? 'Restore' : 'Minimize'} ${title}`}
                className="w-6 h-6 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onClose(id)}
                title="Hide widget"
                aria-label={`Close ${title}`}
                className="w-6 h-6 rounded-md hover:bg-red-50 text-slate-500 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {!minimized && <div className="px-4 pb-4 flex-1 flex flex-col min-h-0">{children}</div>}
    </section>
  );
};

interface ChartToolbarProps {
  measureOptions: { value: string; label: string }[];
  selectedMeasure: string;
  onMeasureChange: (val: string) => void;
  chartType: ChartViewMode;
  onChartTypeChange: (mode: ChartViewMode) => void;
  availableModes: ChartViewMode[];
}

const ChartToolbar: React.FC<ChartToolbarProps> = ({
  measureOptions,
  selectedMeasure,
  onMeasureChange,
  chartType,
  onChartTypeChange,
  availableModes,
}) => {
  const modeIcon = (mode: ChartViewMode) => {
    switch (mode) {
      case 'bar':
        return <BarChart3 className="w-3.5 h-3.5" />;
      case 'line':
        return <LineChartIcon className="w-3.5 h-3.5" />;
      case 'doughnut':
      case 'pie':
        return <PieChartIcon className="w-3.5 h-3.5" />;
      case 'table':
        return <Table2 className="w-3.5 h-3.5" />;
      case 'horizontal':
        return <AlignLeft className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <div className="relative">
        <select
          value={selectedMeasure}
          onChange={(e) => onMeasureChange(e.target.value)}
          aria-label="Select measure"
          className="appearance-none h-7 pl-2.5 pr-7 rounded-md border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:border-[#3B5BDB] cursor-pointer"
        >
          {measureOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3 h-3 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      <div className="flex items-center gap-1">
        {availableModes.map((mode) => {
          const active = chartType === mode;
          return (
            <button
              key={mode}
              onClick={() => onChartTypeChange(mode)}
              title={`Switch to ${mode} view`}
              aria-label={`Switch to ${mode} view`}
              className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EEF2FF] border-[#D8E0FF] text-[#3B5BDB]'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              {modeIcon(mode)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 1: Status Inspeksi Hari Ini
// ------------------------------------------------------------------
interface StatusWidgetProps {
  data: { total: number; items: { name: string; count: number; pct: number; color: string }[] };
  chartType: ChartViewMode;
  onChartTypeChange: (mode: ChartViewMode) => void;
  height?: number;
}

export const StatusInspeksiWidget: React.FC<StatusWidgetProps> = ({
  data,
  chartType,
  onChartTypeChange,
  height = 210,
}) => {
  const [measure, setMeasure] = useState<'count' | 'pct'>('count');

  const chartData = useMemo(
    () =>
      data.items.map((item) => ({
        ...item,
        value: measure === 'count' ? item.count : item.pct,
      })),
    [data.items, measure]
  );

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        measureOptions={[
          { value: 'count', label: 'Measures' },
          { value: 'pct', label: 'Percentage (%)' },
        ]}
        selectedMeasure={measure}
        onMeasureChange={(v) => setMeasure(v as 'count' | 'pct')}
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
        availableModes={['bar', 'line', 'doughnut']}
      />

      <div style={{ height }} className="relative w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown) => [
                  measure === 'count' ? `${val} inspections` : `${val}%`,
                  'Value',
                ]}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={42}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown) => [
                  measure === 'count' ? `${val} inspections` : `${val}%`,
                  'Value',
                ]}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3B5BDB"
                strokeWidth={2.5}
                dot={{ r: 5, fill: '#3B5BDB' }}
              />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={chartType === 'pie' ? 0 : '60%'}
                outerRadius="86%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={1.5}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: unknown, name: unknown) => [
                  measure === 'count' ? `${val} units` : `${val}%`,
                  String(name),
                ]}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>

        {(chartType === 'doughnut' || chartType === 'pie') && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[28px] font-extrabold text-slate-900 leading-none tabular-nums">
              {data.total}
            </span>
            <span className="text-[11px] font-medium text-slate-500 mt-1">Total</span>
          </div>
        )}
      </div>

      {/* Compact Reference Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mt-3 pt-1">
        {data.items.map((item) => (
          <div key={item.name} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-[2px] shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span>
              {item.name} ({item.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 2: Presentase Penyebab Kerusakan
// ------------------------------------------------------------------
export const PenyebabKerusakanWidget: React.FC<StatusWidgetProps> = ({
  data,
  chartType,
  onChartTypeChange,
  height = 210,
}) => {
  const [measure, setMeasure] = useState<'all' | 'issues-only'>('all');

  const displayItems = useMemo(() => {
    const filtered = measure === 'issues-only' ? data.items.filter((i) => i.name !== 'None') : data.items;
    const sum = filtered.reduce((acc, item) => acc + item.count, 0) || 1;
    return filtered.map((i) => ({
      ...i,
      displayPct: measure === 'issues-only' ? Math.round((i.count / sum) * 100) : i.pct,
    }));
  }, [data.items, measure]);

  const totalCount = useMemo(
    () => displayItems.reduce((acc, item) => acc + item.count, 0),
    [displayItems]
  );

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        measureOptions={[
          { value: 'all', label: 'Measures' },
          { value: 'issues-only', label: 'Faults Only' },
        ]}
        selectedMeasure={measure}
        onMeasureChange={(v) => setMeasure(v as 'all' | 'issues-only')}
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
        availableModes={['bar', 'line', 'doughnut']}
      />

      <div style={{ height }} className="relative w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={displayItems} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown) => [`${val} records`, 'Count']}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={38}>
                {displayItems.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={displayItems} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#4F46E5"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#4F46E5' }}
              />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={displayItems}
                dataKey="count"
                nameKey="name"
                innerRadius="60%"
                outerRadius="86%"
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {displayItems.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: unknown, name: unknown) => [`${val} records`, String(name)]}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>

        {chartType === 'doughnut' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[28px] font-extrabold text-slate-900 leading-none tabular-nums">
              {totalCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500 mt-1">Total</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mt-3 pt-1">
        {displayItems.map((item) => (
          <div key={item.name} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-[2px] shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span>
              {item.name} ({item.displayPct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 3: Data Kondisi Alat Percabang
// ------------------------------------------------------------------
interface BranchWidgetProps {
  data: EquipmentCategoryStat[];
  chartType: ChartViewMode;
  onChartTypeChange: (mode: ChartViewMode) => void;
  height?: number;
}

export const KondisiPercabangWidget: React.FC<BranchWidgetProps> = ({
  data,
  chartType,
  onChartTypeChange,
  height = 220,
}) => {
  const [measure, setMeasure] = useState<'division' | 'status'>('division');

  const series = useMemo(() => {
    if (measure === 'status') {
      return [
        { key: 'breakdown', label: 'Breakdown', color: '#EF4444' },
        { key: 'operation', label: 'Operation', color: '#00C26B' },
        { key: 'standby', label: 'Standby', color: '#1877F2' },
        { key: 'structure', label: 'Structure', color: '#CBD5E1' },
      ];
    }
    return [
      { key: 'production', label: 'Production', color: '#EF4444' },
      { key: 'operation', label: 'Operation', color: '#00C26B' },
      { key: 'sanitary', label: 'Sanitary', color: '#1877F2' },
      { key: 'structure', label: 'Structure', color: '#CBD5E1' },
    ];
  }, [measure]);

  const pieSummary = useMemo(
    () =>
      series.map((s) => ({
        name: s.label,
        color: s.color,
        value: data.reduce((sum, row) => sum + Number(row[s.key as keyof EquipmentCategoryStat] || 0), 0),
      })),
    [data, series]
  );

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        measureOptions={[
          { value: 'division', label: 'Measures' },
          { value: 'status', label: 'By Status' },
        ]}
        selectedMeasure={measure}
        onMeasureChange={(v) => setMeasure(v as 'division' | 'status')}
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
        availableModes={['bar', 'line', 'doughnut', 'table', 'horizontal']}
      />

      {chartType === 'table' ? (
        <div className="overflow-x-auto border border-slate-100 rounded-lg" style={{ maxHeight: height + 36 }}>
          <table className="w-full text-[11.5px] text-left">
            <thead className="bg-slate-50 text-slate-600 sticky top-0">
              <tr>
                <th className="py-2 px-2.5 font-semibold">Category</th>
                {series.map((s) => (
                  <th key={s.key} className="py-2 px-2 font-semibold text-right">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50">
                  <td className="py-1.5 px-2.5 font-medium text-slate-800 whitespace-nowrap">{row.category}</td>
                  {series.map((s) => (
                    <td key={s.key} className="py-1.5 px-2 text-right tabular-nums text-slate-600">
                      {row[s.key as keyof EquipmentCategoryStat]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 26 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis
                    dataKey="category"
                    angle={-32}
                    textAnchor="end"
                    interval={0}
                    tick={{ fontSize: 9.5, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 11.5 }} />
                  {series.map((s) => (
                    <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              ) : chartType === 'doughnut' ? (
                <PieChart>
                  <Pie data={pieSummary} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="84%" stroke="none">
                    {pieSummary.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                </PieChart>
              ) : chartType === 'horizontal' ? (
                <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 26, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={72}
                    tick={{ fontSize: 9.5, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 11.5 }} />
                  {series.map((s) => (
                    <Bar key={s.key} dataKey={s.key} name={s.label} stackId="a" fill={s.color} />
                  ))}
                </BarChart>
              ) : (
                <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis
                    dataKey="category"
                    angle={-32}
                    textAnchor="end"
                    interval={0}
                    tick={{ fontSize: 9.5, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 11.5 }} />
                  {series.map((s, idx) => (
                    <Bar
                      key={s.key}
                      dataKey={s.key}
                      name={s.label}
                      stackId="a"
                      fill={s.color}
                      maxBarSize={22}
                      radius={idx === series.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-1">
            {series.map((s) => (
              <div key={s.key} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 4: List Unit Breakdown
// ------------------------------------------------------------------
interface BreakdownWidgetProps {
  records: BreakdownRecord[];
  onInspectRecord: (record: BreakdownRecord) => void;
  onAddBreakdown?: () => void;
  canManage: boolean;
  pageSize?: number;
}

type SortKey = 'unit' | 'branch' | 'status' | 'cause' | 'inspectionDate';

export const ListBreakdownWidget: React.FC<BreakdownWidgetProps> = ({
  records,
  onInspectRecord,
  onAddBreakdown,
  canManage,
  pageSize = 7,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('inspectionDate');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => {
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (
          q &&
          !`${r.unit} ${r.branch} ${r.status} ${r.cause} ${r.inspectionDate}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = String(a[sortKey] || '').toLowerCase();
        const bv = String(b[sortKey] || '').toLowerCase();
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
  }, [records, search, statusFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const exportCols = [
    { header: 'Unit', accessor: (r: BreakdownRecord) => r.unit },
    { header: 'Cabang', accessor: (r: BreakdownRecord) => r.branch },
    { header: 'Status', accessor: (r: BreakdownRecord) => r.status },
    { header: 'Penyebab Kerusakan', accessor: (r: BreakdownRecord) => r.cause || '-' },
    { header: 'Tanggal Inspeksi', accessor: (r: BreakdownRecord) => r.inspectionDate },
    { header: 'Severity', accessor: (r: BreakdownRecord) => r.severity },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Compact Search + Filter + Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search unit or branch..."
              className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#3B5BDB]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter breakdown status"
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#3B5BDB] cursor-pointer"
          >
            <option value="All">All Status</option>
            <option value="Opened">Opened</option>
            <option value="Breakdown">Breakdown</option>
            <option value="Standby">Standby</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => exportToExcel(filtered, exportCols, 'IPC_Breakdown_List.xlsx', 'Breakdowns')}
            title="Export to Excel"
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-200 text-slate-700 hover:text-emerald-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excel</span>
          </button>
          <button
            onClick={() =>
              exportToPdf(
                filtered,
                exportCols,
                'List Unit Breakdown',
                'IPC_Breakdown_List.pdf',
                `Exported ${filtered.length} records`
              )
            }
            title="Export to PDF"
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-700 hover:text-red-600 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </button>
          {canManage && onAddBreakdown && (
            <button
              onClick={onAddBreakdown}
              className="h-8 px-2.5 rounded-lg bg-[#3B5BDB] hover:bg-[#324EC2] text-white text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Unit</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1 border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#F8FAFC] border-b border-slate-100 text-[11.5px] font-semibold text-slate-600">
            <tr>
              {[
                { key: 'unit' as SortKey, label: 'Unit' },
                { key: 'branch' as SortKey, label: 'Cabang' },
                { key: 'status' as SortKey, label: 'Status' },
                { key: 'cause' as SortKey, label: 'Penyebab Kerusakan' },
                { key: 'inspectionDate' as SortKey, label: 'Tanggal Inspeksi' },
              ].map((col) => (
                <th key={col.key} className="py-2.5 px-3 whitespace-nowrap">
                  <button
                    onClick={() => toggleSort(col.key)}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>{col.label}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </button>
                </th>
              ))}
              <th className="py-2.5 px-3 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                  No breakdown records match your current search or filters.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id} className="hover:bg-[#F8FAFF] transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    {row.unit}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{row.branch}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_BADGE_CLASS[row.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                    {row.cause || <span className="text-slate-300">—</span>}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 tabular-nums whitespace-nowrap font-mono text-[11.5px]">
                    {row.inspectionDate}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => onInspectRecord(row)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-medium text-[#3B5BDB] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between gap-2 pt-3 text-[11.5px] text-slate-500">
        <span className="tabular-nums">
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
          {Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            aria-label="Previous page"
            className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 tabular-nums font-medium text-slate-700">
            {safePage} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            aria-label="Next page"
            className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 5: Data Kondisi Alat Grup
// ------------------------------------------------------------------
interface GroupWidgetProps {
  data: GroupConditionStat[];
  chartType: ChartViewMode;
  onChartTypeChange: (mode: ChartViewMode) => void;
  height?: number;
}

export const KondisiGrupWidget: React.FC<GroupWidgetProps> = ({
  data,
  chartType,
  onChartTypeChange,
  height = 220,
}) => {
  const [measure, setMeasure] = useState<'all' | 'sbu' | 'colong'>('all');

  const allSeries = [
    { key: 'sbuPeralatan', label: 'SBU Peralatan', color: '#4F46E5' },
    { key: 'masaAnalisa', label: 'Masa_Analisa', color: '#F59E0B' },
    { key: 'colongProduction', label: 'Colong Production', color: '#0099A8' },
  ];

  const activeSeries =
    measure === 'sbu'
      ? [allSeries[0]]
      : measure === 'colong'
      ? [allSeries[2]]
      : allSeries;

  const pieSummary = useMemo(
    () =>
      activeSeries.map((s) => ({
        name: s.label,
        color: s.color,
        value: data.reduce((sum, r) => sum + Number(r[s.key as keyof GroupConditionStat] || 0), 0),
      })),
    [data, activeSeries]
  );

  return (
    <div className="flex flex-col h-full">
      <ChartToolbar
        measureOptions={[
          { value: 'all', label: 'Measures' },
          { value: 'sbu', label: 'SBU Peralatan' },
          { value: 'colong', label: 'Colong Production' },
        ]}
        selectedMeasure={measure}
        onMeasureChange={(v) => setMeasure(v as 'all' | 'sbu' | 'colong')}
        chartType={chartType}
        onChartTypeChange={onChartTypeChange}
        availableModes={['bar', 'line', 'doughnut', 'table', 'horizontal']}
      />

      {chartType === 'table' ? (
        <div className="overflow-x-auto border border-slate-100 rounded-lg">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="py-2 px-3 font-semibold">Condition</th>
                {activeSeries.map((s) => (
                  <th key={s.key} className="py-2 px-2 font-semibold text-right">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row) => (
                <tr key={row.group}>
                  <td className="py-2 px-3 font-medium text-slate-800">{row.group}</td>
                  {activeSeries.map((s) => (
                    <td key={s.key} className="py-2 px-2 text-right tabular-nums text-slate-600">
                      {row[s.key as keyof GroupConditionStat]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={data} margin={{ top: 10, right: 8, left: -24, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis dataKey="group" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  {activeSeries.map((s) => (
                    <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2.5} dot={{ r: 4 }} />
                  ))}
                </LineChart>
              ) : chartType === 'doughnut' ? (
                <PieChart>
                  <Pie data={pieSummary} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="84%" stroke="none">
                    {pieSummary.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                </PieChart>
              ) : chartType === 'horizontal' ? (
                <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="group" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  {activeSeries.map((s) => (
                    <Bar key={s.key} dataKey={s.key} name={s.label} stackId="g" fill={s.color} maxBarSize={28} />
                  ))}
                </BarChart>
              ) : (
                <BarChart data={data} margin={{ top: 10, right: 8, left: -24, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
                  <XAxis dataKey="group" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  {activeSeries.map((s, idx) => (
                    <Bar
                      key={s.key}
                      dataKey={s.key}
                      name={s.label}
                      stackId="g"
                      fill={s.color}
                      maxBarSize={36}
                      radius={idx === activeSeries.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2">
            {activeSeries.map((s) => (
              <div key={s.key} className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ------------------------------------------------------------------
// Widget 6: KPI Target Inspeksi Bulanan
// ------------------------------------------------------------------
interface KpiTargetWidgetProps {
  monthlyData: MonthlyKpiTarget[];
  branchData: MonthlyKpiTarget[];
  chartType: ChartViewMode;
  onChartTypeChange: (mode: ChartViewMode) => void;
  height?: number;
}

export const KpiTargetWidget: React.FC<KpiTargetWidgetProps> = ({
  monthlyData,
  branchData,
  chartType,
  onChartTypeChange,
  height = 220,
}) => {
  const [measure, setMeasure] = useState<'monthly' | 'branch'>('monthly');
  const rows = measure === 'monthly' ? monthlyData : branchData;

  const avgCompletion = useMemo(() => {
    if (rows.length === 0) return 0;
    const sum = rows.reduce((acc, r) => acc + r.completionPct, 0);
    return Number((sum / rows.length).toFixed(1));
  }, [rows]);

  const totalCompleted = useMemo(() => rows.reduce((acc, r) => acc + r.completed, 0), [rows]);
  const totalTarget = useMemo(() => rows.reduce((acc, r) => acc + r.target, 0), [rows]);
  const achievedCount = useMemo(() => rows.filter((r) => r.status === 'Achieved').length, [rows]);

  const barColor = (status: MonthlyKpiTarget['status']) => {
    if (status === 'Achieved') return '#00C26B';
    if (status === 'On Track') return '#3B5BDB';
    return '#F59E0B';
  };

  const statusTextClass = (status: MonthlyKpiTarget['status']) => {
    if (status === 'Achieved') return 'text-[#15803D]';
    if (status === 'On Track') return 'text-[#3B5BDB]';
    return 'text-[#B45309]';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <ChartToolbar
          measureOptions={[
            { value: 'monthly', label: 'Monthly Target' },
            { value: 'branch', label: 'By Branch' },
          ]}
          selectedMeasure={measure}
          onMeasureChange={(v) => setMeasure(v as 'monthly' | 'branch')}
          chartType={chartType}
          onChartTypeChange={onChartTypeChange}
          availableModes={['horizontal', 'bar', 'line', 'table']}
        />

        {/* Compact Summary Strip (unboxed typography with separators) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mb-3">
          <div>
            <span className="text-slate-500">Avg. Completion </span>
            <span className="font-bold text-slate-900 tabular-nums font-mono">
              {avgCompletion.toFixed(1)}%
            </span>
          </div>
          <span className="text-slate-200 hidden sm:inline" aria-hidden="true">|</span>
          <div>
            <span className="text-slate-500">Completed </span>
            <span className="font-semibold text-slate-800 tabular-nums font-mono">
              {totalCompleted.toLocaleString()} / {totalTarget.toLocaleString()}
            </span>
          </div>
          <span className="text-slate-200 hidden sm:inline" aria-hidden="true">|</span>
          <div>
            <span className="text-slate-500">Targets Met </span>
            <span className="font-semibold text-[#15803D] tabular-nums font-mono">
              {achievedCount} / {rows.length}
            </span>
          </div>
        </div>
      </div>

      {chartType === 'table' ? (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3 font-semibold">{measure === 'monthly' ? 'Month' : 'Branch'}</th>
                <th className="py-2.5 px-3 font-semibold text-right">Completed</th>
                <th className="py-2.5 px-3 font-semibold text-right">Target</th>
                <th className="py-2.5 px-3 font-semibold text-right">Rate</th>
                <th className="py-2.5 px-3 font-semibold text-right">Goal</th>
                <th className="py-2.5 px-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">{r.label}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">{r.completed.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500">{r.target.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">{r.completionPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500">{r.targetPct}%</td>
                  <td className={`py-2.5 px-3 text-right font-semibold whitespace-nowrap ${statusTextClass(r.status)}`}>
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : chartType === 'bar' ? (
        <div style={{ height }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown) => [`${val}%`, 'Completion']}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Bar dataKey="completionPct" radius={[6, 6, 0, 0]} maxBarSize={42}>
                {rows.map((entry) => (
                  <Cell key={entry.id} fill={barColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : chartType === 'line' ? (
        <div style={{ height }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val: unknown, name: unknown) => [`${val}%`, name === 'completionPct' ? 'Actual' : 'Target']}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }}
              />
              <Line type="monotone" dataKey="completionPct" name="Actual" stroke="#3B5BDB" strokeWidth={2.5} dot={{ r: 4, fill: '#3B5BDB' }} />
              <Line type="monotone" dataKey="targetPct" name="Target" stroke="#94A3B8" strokeWidth={1.75} strokeDasharray="5 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-1">
          {rows.map((item) => {
            const pct = Math.min(100, Math.max(0, item.completionPct));
            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-slate-800 truncate">
                    {item.label}
                  </span>
                  <div className="flex items-baseline gap-2 shrink-0">
                    <span className="text-[13px] font-bold text-slate-900 tabular-nums font-mono">
                      {pct.toFixed(1)}%
                    </span>
                    <span className={`text-[11px] font-semibold ${statusTextClass(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Progress bar with vertical KPI target marker */}
                <div
                  className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-visible"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.label} inspection completion rate`}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${pct}%`, backgroundColor: barColor(item.status) }}
                  />
                  <span
                    className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-slate-700/75 rounded-full pointer-events-none"
                    style={{ left: `${Math.min(100, item.targetPct)}%` }}
                    title={`Target: ${item.targetPct}%`}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="tabular-nums font-mono">
                    {item.completed.toLocaleString()} / {item.target.toLocaleString()} inspections
                  </span>
                  <span className="tabular-nums font-mono">
                    Target {item.targetPct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subtle legend matching other dashboard widgets */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-4 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#00C26B]" />
          Achieved
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#3B5BDB]" />
          On Track
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F59E0B]" />
          Watch
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-[2px] h-3 bg-slate-700/75 rounded-full" />
          Monthly Goal Marker
        </span>
      </div>
    </div>
  );
};

export const WIDGET_METADATA: Record<
  WidgetId,
  { title: string; icon: React.ReactNode; defaultPage: string }
> = {
  'status-inspeksi': {
    title: 'Status Inspeksi Hari Ini',
    icon: <PieChartIcon className="w-4 h-4" />,
    defaultPage: 'inspection-daily-list',
  },
  'penyebab-kerusakan': {
    title: 'Presentase Penyebab Kerusakan',
    icon: <PieChartIcon className="w-4 h-4" />,
    defaultPage: 'inspection-fast-response',
  },
  'kondisi-percabang': {
    title: 'Data Kondisi Alat Percabang',
    icon: <BarChart3 className="w-4 h-4" />,
    defaultPage: 'inspection-readiness',
  },
  'list-breakdown': {
    title: 'List unit Breakdown',
    icon: <List className="w-4 h-4" />,
    defaultPage: 'inspection-fast-response',
  },
  'kondisi-grup': {
    title: 'Data Kondisi Alat Grup',
    icon: <BarChart3 className="w-4 h-4" />,
    defaultPage: 'inspection-monitoring-pm',
  },
  'kpi-target': {
    title: 'KPI Target Inspeksi Bulanan',
    icon: <Target className="w-4 h-4" />,
    defaultPage: 'kpi',
  },
};
