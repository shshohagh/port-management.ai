import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Shield,
  User,
  WifiOff,
} from 'lucide-react';
import { ALL_ROLES } from '../config/navigation';
import { useAuth } from '../context/AuthContext';
import { MessageItem, NotificationItem, UserRole } from '../types/erp';

interface TopBarProps {
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onNavigate: (pageId: string) => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  messages: MessageItem[];
  onMarkAllMessagesRead: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleSidebar,
  onOpenSearch,
  onNavigate,
  notifications,
  onMarkAllNotificationsRead,
  messages,
  onMarkAllMessagesRead,
}) => {
  const {
    profile,
    isAuthenticated,
    isOffline,
    firestoreConnected,
    logout,
    openLoginPage,
    switchPreviewRole,
  } = useAuth();

  const [openMenu, setOpenMenu] = useState<'notifications' | 'messages' | 'user' | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const unreadMessages = messages.filter((m) => m.unread).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const initials = profile.displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#EAEEF5] px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Left: Sidebar Toggle + Global Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSearch}
          className="flex-1 max-w-[360px] h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-sm text-slate-400 truncate">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">Cari menu...</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium text-slate-500 bg-white border border-slate-200 rounded-md shrink-0 font-mono">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right: Connection Status, Notifications, Messages, Company, Avatar */}
      <div ref={menuContainerRef} className="flex items-center gap-2 sm:gap-3.5 shrink-0">
        {isOffline ? (
          <span
            title="Offline mode active"
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-600"
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Offline</span>
          </span>
        ) : (
          <span
            title={
              isAuthenticated
                ? 'Synced with Firebase Cloud'
                : firestoreConnected
                ? 'Connected (Workspace preview)'
                : 'Local workspace mode'
            }
            className="hidden sm:inline-flex w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"
          />
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'notifications' ? null : 'notifications')}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotifications}
              </span>
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                {unreadNotifications > 0 && (
                  <button
                    onClick={onMarkAllNotificationsRead}
                    className="text-xs font-medium text-[#3B5BDB] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 text-xs hover:bg-slate-50 transition-colors ${
                      n.read ? 'opacity-70' : 'bg-[#F8FAFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-semibold text-slate-900">{n.title}</span>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">{n.timeLabel}</span>
                    </div>
                    <p className="text-slate-600 leading-snug">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'messages' ? null : 'messages')}
            aria-label="Messages"
            className="relative w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Mail className="w-[18px] h-[18px]" />
            {unreadMessages > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadMessages}
              </span>
            )}
          </button>

          {openMenu === 'messages' && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Messages</span>
                <button
                  onClick={() => {
                    onMarkAllMessagesRead();
                    setOpenMenu(null);
                    onNavigate('discuss');
                  }}
                  className="text-xs font-medium text-[#3B5BDB] hover:underline cursor-pointer"
                >
                  Open Discuss
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {messages.slice(0, 6).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setOpenMenu(null);
                      onNavigate('discuss');
                    }}
                    className={`w-full text-left px-4 py-3 text-xs hover:bg-slate-50 transition-colors cursor-pointer ${
                      m.unread ? 'bg-[#F8FAFF]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-semibold text-slate-900 truncate">{m.sender}</span>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">{m.timeLabel}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] mb-0.5">{m.role}</p>
                    <p className="text-slate-600 truncate">{m.preview}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Company Name */}
        <span className="hidden md:inline-block text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 pl-1">
          IPC Port Company
        </span>

        {/* User Avatar & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
            className="flex items-center gap-1.5 rounded-full p-0.5 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="User menu"
          >
            {!avatarFailed && profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#3B5BDB] text-white text-xs font-bold flex items-center justify-center">
                {initials}
              </div>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block mr-1" />
          </button>

          {openMenu === 'user' && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                <p className="text-sm font-semibold text-slate-900 truncate">{profile.displayName}</p>
                <p className="text-xs text-slate-500 truncate">{profile.email}</p>
                <div className="mt-1.5 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-[#3B5BDB]" />
                  <span>{profile.role}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.branch}</span>
                </div>
              </div>

              {!isAuthenticated && (
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="px-1.5 text-[11px] font-medium text-slate-400 mb-1">
                    Preview Role (RBAC)
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {ALL_ROLES.map((role: UserRole) => (
                      <button
                        key={role}
                        onClick={() => switchPreviewRole(role)}
                        className={`px-2 py-1 text-xs rounded-md flex items-center justify-between transition-colors cursor-pointer ${
                          profile.role === role
                            ? 'bg-[#EEF2FF] text-[#3B5BDB] font-semibold'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span>{role}</span>
                        {profile.role === role && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-1.5">
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate('settings');
                  }}
                  className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2.5 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  Profile & Account
                </button>
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onNavigate('settings');
                  }}
                  className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2.5 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500" />
                  ERP Preferences
                </button>
                {!isAuthenticated ? (
                  <button
                    onClick={() => {
                      setOpenMenu(null);
                      openLoginPage();
                    }}
                    className="w-full px-3 py-2 text-xs font-medium text-[#3B5BDB] hover:bg-[#EEF2FF] rounded-lg flex items-center gap-2.5 cursor-pointer mt-0.5"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Sign in with Google
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setOpenMenu(null);
                      logout();
                    }}
                    className="w-full px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2.5 cursor-pointer mt-0.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
