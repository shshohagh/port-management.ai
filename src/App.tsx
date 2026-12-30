/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LoginPage } from './components/LoginPage';
import { ErpModulePages } from './components/modules/ErpModulePages';
import { InspectionSubModule } from './components/modules/InspectionSubModule';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  createBreakdownInFirestore,
  createInspectionInFirestore,
  createWorkOrderInFirestore,
  DEFAULT_LAYOUT,
  deleteBreakdownInFirestore,
  fetchBreakdownsFromFirestore,
  fetchInspectionsFromFirestore,
  fetchUserLayoutFromFirestore,
  fetchWorkOrdersFromFirestore,
  INITIAL_BREAKDOWNS,
  INITIAL_INSPECTIONS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_WORK_ORDERS,
  localStore,
  saveUserLayoutToFirestore,
  updateBreakdownStatusInFirestore,
  updateWorkOrderStatusInFirestore,
} from './services/erpDataService';
import {
  BreakdownRecord,
  BreakdownStatus,
  DashboardFilters,
  DashboardLayoutConfig,
  InspectionEntry,
  MessageItem,
  NotificationItem,
  WorkOrderRecord,
  WorkOrderStatus,
} from './types/erp';

const ErpWorkspace: React.FC = () => {
  const { authReady, firebaseUser, showLoginPage, profile } = useAuth();
  const [activePage, setActivePage] = useState<string>('inspection-dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [filters, setFilters] = useState<DashboardFilters>({
    dateRange: 'today',
    branch: 'All',
    equipment: 'All',
    status: 'All',
  });

  const [layout, setLayout] = useState<DashboardLayoutConfig>(() => localStore.getLayout());
  const [breakdowns, setBreakdowns] = useState<BreakdownRecord[]>(() => localStore.getBreakdowns());
  const [workOrders, setWorkOrders] = useState<WorkOrderRecord[]>(() => localStore.getWorkOrders());
  const [inspections, setInspections] = useState<InspectionEntry[]>(() => localStore.getInspections());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    localStore.getNotifications()
  );
  const [messages, setMessages] = useState<MessageItem[]>(INITIAL_MESSAGES);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Hydrate authenticated user data from Firestore once auth is ready
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    let active = true;

    const loadCloudData = async () => {
      try {
        const [cloudLayout, cloudBreakdowns, cloudWorkOrders, cloudInspections] =
          await Promise.all([
            fetchUserLayoutFromFirestore(firebaseUser.uid),
            fetchBreakdownsFromFirestore(firebaseUser.uid),
            fetchWorkOrdersFromFirestore(firebaseUser.uid),
            fetchInspectionsFromFirestore(firebaseUser.uid),
          ]);

        if (!active) return;
        if (cloudLayout) setLayout(cloudLayout);
        if (cloudBreakdowns.length > 0) setBreakdowns(cloudBreakdowns);
        if (cloudWorkOrders.length > 0) setWorkOrders(cloudWorkOrders);
        if (cloudInspections.length > 0) setInspections(cloudInspections);
      } catch (err) {
        console.error('Could not sync cloud data; using workspace cache.', err);
      }
    };

    loadCloudData();
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser]);

  const handleLayoutChange = (next: DashboardLayoutConfig) => {
    setLayout(next);
    localStore.setLayout(next);
  };

  const handleSaveLayout = async (next: DashboardLayoutConfig) => {
    setLayout(next);
    localStore.setLayout(next);
    if (firebaseUser) {
      await saveUserLayoutToFirestore(firebaseUser.uid, next);
    }
  };

  const handleAddBreakdown = async (record: Omit<BreakdownRecord, 'ownerId'>) => {
    const ownerId = firebaseUser?.uid || 'workspace';
    const full: BreakdownRecord = { ...record, ownerId };
    setBreakdowns((prev) => {
      const next = [full, ...prev];
      localStore.setBreakdowns(next);
      return next;
    });
    if (firebaseUser) {
      await createBreakdownInFirestore(firebaseUser.uid, record);
    }
  };

  const handleUpdateBreakdownStatus = async (id: string, status: BreakdownStatus) => {
    setBreakdowns((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, status } : b));
      localStore.setBreakdowns(next);
      return next;
    });
    if (firebaseUser) {
      const target = breakdowns.find((b) => b.id === id);
      if (target && target.ownerId === firebaseUser.uid) {
        await updateBreakdownStatusInFirestore(id, status);
      }
    }
  };

  const handleDeleteBreakdown = async (id: string) => {
    const target = breakdowns.find((b) => b.id === id);
    setBreakdowns((prev) => {
      const next = prev.filter((b) => b.id !== id);
      localStore.setBreakdowns(next);
      return next;
    });
    if (firebaseUser && target && target.ownerId === firebaseUser.uid) {
      await deleteBreakdownInFirestore(id);
    }
  };

  const handleAddWorkOrder = async (wo: Omit<WorkOrderRecord, 'ownerId'>) => {
    const ownerId = firebaseUser?.uid || 'workspace';
    const full: WorkOrderRecord = { ...wo, ownerId };
    setWorkOrders((prev) => {
      const next = [full, ...prev];
      localStore.setWorkOrders(next);
      return next;
    });
    if (firebaseUser) {
      await createWorkOrderInFirestore(firebaseUser.uid, wo);
    }
  };

  const handleUpdateWorkOrderStatus = async (id: string, status: WorkOrderStatus) => {
    setWorkOrders((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, status } : w));
      localStore.setWorkOrders(next);
      return next;
    });
    if (firebaseUser) {
      const target = workOrders.find((w) => w.id === id);
      if (target && target.ownerId === firebaseUser.uid) {
        await updateWorkOrderStatusInFirestore(id, status);
      }
    }
  };

  const handleAddInspection = async (entry: Omit<InspectionEntry, 'ownerId'>) => {
    const ownerId = firebaseUser?.uid || 'workspace';
    const full: InspectionEntry = { ...entry, ownerId };
    setInspections((prev) => {
      const next = [full, ...prev];
      localStore.setInspections(next);
      return next;
    });
    if (firebaseUser) {
      await createInspectionInFirestore(firebaseUser.uid, entry);
    }
  };

  const handleRefresh = () => {
    if (firebaseUser) {
      fetchBreakdownsFromFirestore(firebaseUser.uid)
        .then((rows) => {
          if (rows.length > 0) setBreakdowns(rows);
        })
        .catch(() => {});
    } else {
      setBreakdowns(localStore.getBreakdowns().length ? localStore.getBreakdowns() : INITIAL_BREAKDOWNS);
      setWorkOrders(localStore.getWorkOrders().length ? localStore.getWorkOrders() : INITIAL_WORK_ORDERS);
      setInspections(localStore.getInspections().length ? localStore.getInspections() : INITIAL_INSPECTIONS);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      localStore.setNotifications(next);
      return next;
    });
  };

  const handleMarkAllMessagesRead = () => {
    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  };

  const handleSendMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: profile.displayName,
        role: profile.role,
        preview: text,
        timeLabel: 'Just now',
        unread: false,
      },
    ]);
  };

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileMenuOpen((v) => !v);
    } else {
      setSidebarCollapsed((v) => !v);
    }
  };

  if (showLoginPage) {
    return <LoginPage />;
  }

  const isMainDashboard =
    activePage === 'home-dashboard' || activePage === 'inspection-dashboard';
  const isInspectionSub =
    !isMainDashboard &&
    (activePage.startsWith('inspection-') ||
      activePage.startsWith('report-') ||
      activePage.startsWith('config-'));

  return (
    <div className="min-h-screen flex bg-[#F3F5FA] text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onToggleSidebar={handleToggleSidebar}
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={setActivePage}
          notifications={notifications}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          messages={messages}
          onMarkAllMessagesRead={handleMarkAllMessagesRead}
        />

        <main className="flex-1 p-4 lg:p-5 max-w-[1680px] w-full mx-auto">
          {isMainDashboard ? (
            <DashboardView
              filters={filters}
              onFiltersChange={setFilters}
              layout={layout || DEFAULT_LAYOUT}
              onLayoutChange={handleLayoutChange}
              onSaveLayout={handleSaveLayout}
              breakdowns={breakdowns}
              onAddBreakdown={handleAddBreakdown}
              onUpdateBreakdownStatus={handleUpdateBreakdownStatus}
              onDeleteBreakdown={handleDeleteBreakdown}
              onNavigate={setActivePage}
              onRefresh={handleRefresh}
            />
          ) : isInspectionSub ? (
            <InspectionSubModule
              pageId={activePage}
              breakdowns={breakdowns}
              workOrders={workOrders}
              inspections={inspections}
              onAddBreakdown={handleAddBreakdown}
              onUpdateBreakdownStatus={handleUpdateBreakdownStatus}
              onDeleteBreakdown={handleDeleteBreakdown}
              onAddWorkOrder={handleAddWorkOrder}
              onUpdateWorkOrderStatus={handleUpdateWorkOrderStatus}
              onAddInspection={handleAddInspection}
            />
          ) : (
            <ErpModulePages
              pageId={activePage}
              messages={messages}
              onSendMessage={handleSendMessage}
            />
          )}
        </main>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={setActivePage}
        onFilterEquipment={(category) =>
          setFilters((prev) => ({ ...prev, equipment: category }))
        }
        breakdowns={breakdowns}
        workOrders={workOrders}
        inspections={inspections}
      />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ErpWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
