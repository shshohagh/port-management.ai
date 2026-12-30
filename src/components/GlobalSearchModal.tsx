import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  FileBarChart,
  Layers,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { flattenNavigation } from '../config/navigation';
import { EQUIPMENT_CATEGORIES } from '../services/erpDataService';
import { BreakdownRecord, InspectionEntry, WorkOrderRecord } from '../types/erp';

interface SearchResult {
  id: string;
  group: 'Modules' | 'Equipment' | 'Breakdowns' | 'Work Orders' | 'Inspections' | 'Reports';
  title: string;
  subtitle: string;
  targetPage: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (pageId: string) => void;
  onFilterEquipment: (category: string) => void;
  breakdowns: BreakdownRecord[];
  workOrders: WorkOrderRecord[];
  inspections: InspectionEntry[];
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onNavigate,
  onFilterEquipment,
  breakdowns,
  workOrders,
  inspections,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const allItems = useMemo<SearchResult[]>(() => {
    const navResults: SearchResult[] = flattenNavigation()
      .filter((n) => !n.children || n.children.length === 0)
      .map((n) => ({
        id: `mod-${n.id}`,
        group: n.id.startsWith('report-') || n.id === 'inspection-readiness' ? 'Reports' : 'Modules',
        title: n.label,
        subtitle: n.section,
        targetPage: n.id,
      }));

    const eqResults: SearchResult[] = EQUIPMENT_CATEGORIES.map((cat) => ({
      id: `eq-${cat}`,
      group: 'Equipment',
      title: cat,
      subtitle: 'Filter dashboard by equipment category',
      targetPage: 'inspection-dashboard',
    }));

    const brkResults: SearchResult[] = breakdowns.slice(0, 12).map((b) => ({
      id: `brk-${b.id}`,
      group: 'Breakdowns',
      title: `${b.unit} — ${b.branch}`,
      subtitle: `${b.status}${b.cause ? ` · ${b.cause}` : ''} · ${b.inspectionDate}`,
      targetPage: 'inspection-fast-response',
    }));

    const woResults: SearchResult[] = workOrders.slice(0, 10).map((w) => ({
      id: `wo-${w.id}`,
      group: 'Work Orders',
      title: `${w.code} · ${w.unit}`,
      subtitle: `${w.title} (${w.status})`,
      targetPage: 'inspection-work-order',
    }));

    const inspResults: SearchResult[] = inspections.slice(0, 8).map((i) => ({
      id: `insp-${i.id}`,
      group: 'Inspections',
      title: `${i.unit} (${i.category})`,
      subtitle: `${i.branch} · ${i.result} · Score ${i.score}%`,
      targetPage: 'inspection-daily-list',
    }));

    return [...navResults, ...eqResults, ...brkResults, ...woResults, ...inspResults];
  }, [breakdowns, workOrders, inspections]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [allItems, query]);

  if (!open) return null;

  const groupIcon = (group: SearchResult['group']) => {
    switch (group) {
      case 'Equipment':
        return <Wrench className="w-4 h-4 text-[#3B5BDB]" />;
      case 'Breakdowns':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'Work Orders':
        return <ClipboardList className="w-4 h-4 text-amber-600" />;
      case 'Reports':
        return <FileBarChart className="w-4 h-4 text-emerald-600" />;
      default:
        return <Layers className="w-4 h-4 text-slate-500" />;
    }
  };

  const handleSelect = (item: SearchResult) => {
    if (item.group === 'Equipment') {
      onFilterEquipment(item.title);
      onNavigate('inspection-dashboard');
    } else {
      onNavigate(item.targetPage);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4 bg-slate-900/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Global Search"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-4 h-4 text-[#3B5BDB] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, equipment, breakdowns, work orders, reports..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching records found for “{query}”.
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F3F6FF] text-left transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-white flex items-center justify-center shrink-0">
                      {groupIcon(item.group)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {item.group} · {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#3B5BDB] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Use Ctrl + K anytime to jump across modules</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
