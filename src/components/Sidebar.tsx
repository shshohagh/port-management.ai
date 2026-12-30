import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Boxes,
  Briefcase,
  Calendar,
  CalendarCheck2,
  Car,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileBarChart,
  FileSignature,
  FileText,
  KeyRound,
  LayoutGrid,
  LineChart,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sliders,
  Tag,
  Target,
  TrendingUp,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { SIDEBAR_NAVIGATION } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { NavItemConfig } from '../types/erp';
import { IpcLogo } from './IpcLogo';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutGrid,
  Wrench,
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  PlusCircle,
  CalendarCheck2,
  Calendar,
  CheckSquare,
  Zap,
  Activity,
  FileBarChart,
  FileText,
  AlertTriangle,
  TrendingUp,
  ShieldCheck,
  Sliders,
  MapPin,
  Tag,
  Briefcase,
  Car,
  Mail,
  BookOpen,
  FileSignature,
  LineChart,
  Wallet,
  Target,
  MessageSquare,
  Users,
  Clock,
  UserPlus,
  Boxes,
  Settings,
  UserCog,
  KeyRound,
};

const SECTIONS: Array<'Utama' | 'Modul (JPP)' | 'Aplikasi' | 'Sistem'> = [
  'Utama',
  'Modul (JPP)',
  'Aplikasi',
  'Sistem',
];

interface SidebarProps {
  activePage: string;
  onSelectPage: (pageId: string) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  collapsed,
  mobileOpen,
  onCloseMobile,
}) => {
  const { profile } = useAuth();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    inspection: true,
    'inspection-daily': false,
    'inspection-pm': false,
    'inspection-reporting': false,
    'inspection-config': false,
  });

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderIcon = (key: string, className = 'w-4 h-4 shrink-0') => {
    const Icon = ICON_MAP[key] || LayoutGrid;
    return <Icon className={className} />;
  };

  const hasAccess = (item: NavItemConfig) => item.minRoles.includes(profile.role);

  const isBranchActive = (item: NavItemConfig): boolean => {
    if (item.id === activePage) return true;
    if (item.children) return item.children.some(isBranchActive);
    return false;
  };

  const renderNavItem = (item: NavItemConfig, depth = 0) => {
    const allowed = hasAccess(item);
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const isExpanded = Boolean(expanded[item.id]);
    const isActive = item.id === activePage;
    const isParentActive = hasChildren && isBranchActive(item);

    const handleClick = () => {
      if (!allowed) return;
      if (hasChildren) {
        if (collapsed && !mobileOpen) {
          onSelectPage(item.children![0].id);
          return;
        }
        toggleExpand(item.id);
      } else {
        onSelectPage(item.id);
        onCloseMobile();
      }
    };

    const indentClass =
      depth === 0 ? 'px-3' : depth === 1 ? 'pl-9 pr-3' : 'pl-12 pr-3';

    return (
      <div key={item.id}>
        <button
          onClick={handleClick}
          disabled={!allowed}
          title={collapsed && !mobileOpen ? item.label : !allowed ? `Requires higher role` : undefined}
          className={`w-full flex items-center justify-between gap-2 py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
            collapsed && !mobileOpen ? 'px-0 justify-center' : indentClass
          } ${
            !allowed
              ? 'text-slate-300 cursor-not-allowed'
              : isActive
              ? 'bg-[#EEF2FF] text-[#3B5BDB] font-semibold cursor-pointer'
              : isParentActive && depth === 0
              ? 'bg-[#F4F6FF] text-[#3B5BDB] font-semibold cursor-pointer'
              : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium cursor-pointer'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {depth === 0 ? (
              renderIcon(
                item.iconKey,
                `w-[17px] h-[17px] shrink-0 ${
                  !allowed
                    ? 'text-slate-300'
                    : isActive || isParentActive
                    ? 'text-[#3B5BDB]'
                    : 'text-slate-500'
                }`
              )
            ) : depth === 2 ? (
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />
            ) : null}
            {(!collapsed || mobileOpen) && (
              <span className="truncate">{item.label}</span>
            )}
          </span>

          {(!collapsed || mobileOpen) && (
            <span className="shrink-0">
              {!allowed ? (
                <Lock className="w-3 h-3 text-slate-300" />
              ) : hasChildren ? (
                isExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )
              ) : null}
            </span>
          )}
        </button>

        {hasChildren && isExpanded && (!collapsed || mobileOpen) && (
          <div className="mt-0.5 space-y-0.5 relative">
            {depth === 0 && (
              <div className="absolute left-[20px] top-1 bottom-1 w-px bg-slate-200 pointer-events-none" />
            )}
            {item.children!.map((child) => renderNavItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#EAEEF5]">
      {/* Logo Header */}
      <div
        className={`h-16 flex items-center border-b border-[#EAEEF5] shrink-0 ${
          collapsed && !mobileOpen ? 'justify-center px-2' : 'justify-between px-5'
        }`}
      >
        <button
          onClick={() => {
            onSelectPage('inspection-dashboard');
            onCloseMobile();
          }}
          className="cursor-pointer focus:outline-none"
          aria-label="IPC Port Company Dashboard"
        >
          <IpcLogo compact={collapsed && !mobileOpen} />
        </button>
        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5">
        {SECTIONS.map((section) => {
          const items = SIDEBAR_NAVIGATION.filter((item) => item.section === section);
          return (
            <div key={section}>
              {(!collapsed || mobileOpen) && (
                <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                  {section}
                </div>
              )}
              <div className="space-y-0.5">{items.map((item) => renderNavItem(item, 0))}</div>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 h-screen sticky top-0 z-20 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
