import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ExternalLink, LogOut, Menu, Search } from 'lucide-react';
import { BIZPOT_LOGO } from '../data/media';
import { useApp } from '../context/AppContext';
import { Avatar, Badge } from '../components/ui/Primitives';
import { Drawer, LottieSticker } from '../components/ui/Overlays';
import { RouteProgressBar } from '../components/motion/MotionPrimitives';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export function DashboardLayout({
  portalTitle,
  portalAccent = '#E2682B',
  portalBadge,
  navItems,
  activeId,
  onSelect,
  audience,
  children,
}: {
  portalTitle: string;
  portalAccent?: string;
  portalBadge?: string;
  navItems: DashboardNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  audience: 'user' | 'vendor' | 'admin';
  children: React.ReactNode;
}) {
  const { notifications, markNotificationRead, markAllNotificationsRead, setDemoRole, userProfile } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState('');
  const navigate = useNavigate();

  const relevantNotifs = notifications.filter((n) => n.audience === audience || n.audience === 'all');
  const unreadCount = relevantNotifs.filter((n) => !n.read).length;

  const filteredNav = quickFilter
    ? navItems.filter((i) => i.label.toLowerCase().includes(quickFilter.toLowerCase()))
    : navItems;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[#EBE4DA]">
        <Link to="/" className="inline-block">
          <img src={BIZPOT_LOGO} alt="BizPot — Discover your neighborhood" className="h-11 w-auto object-contain" />
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs font-display font-bold text-[#1E2A5E]">{portalTitle}</span>
          {portalBadge && <Badge variant="orange">{portalBadge}</Badge>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                setMobileOpen(false);
              }}
              style={active ? { backgroundColor: portalAccent } : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'text-white shadow-sm'
                  : 'text-[#1B2140] hover:bg-[#FFF3E6] hover:text-[#1E2A5E]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge !== 0 && (
                <span
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#FFF0E6] text-[#E2682B]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t border-[#EBE4DA] space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#5B6280] hover:bg-[#FFF3E6] hover:text-[#1E2A5E]"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Public Website</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setDemoRole('guest');
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#C9423B] hover:bg-[#FDECEC] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  const activeNavLabel = navItems.find((n) => n.id === activeId)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#FFFBF6] text-[#1B2140] flex">
      <RouteProgressBar />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-[#EBE4DA] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Glass Topbar */}
        <header className="sticky top-0 z-40 h-16 bp-glass border-b border-[#EBE4DA] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-white border border-[#EBE4DA] flex items-center justify-center text-[#1E2A5E] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#5B6280] truncate">{portalTitle}</p>
              <h1 className="text-base font-display font-bold text-[#1E2A5E] truncate">{activeNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Sidebar quick search */}
            <div className="hidden sm:flex items-center relative">
              <Search className="w-4 h-4 text-[#8E94AC] absolute left-3" />
              <input
                value={quickFilter}
                onChange={(e) => setQuickFilter(e.target.value)}
                placeholder="Jump to section..."
                aria-label="Filter dashboard sections"
                className="w-44 md:w-56 pl-9 pr-3 py-2 rounded-xl bg-white border border-[#EBE4DA] text-xs outline-none focus:border-[#E2682B]"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative w-10 h-10 rounded-xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 flex items-center justify-center text-[#1E2A5E] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E2682B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#EBE4DA] shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-[#EBE4DA]">
                    <div className="flex items-center gap-2">
                      <LottieSticker kind="bell" className="w-7 h-7" />
                      <span className="text-sm font-display font-bold text-[#1E2A5E]">Notifications</span>
                    </div>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 overflow-y-auto space-y-1.5">
                    {relevantNotifs.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer ${
                          n.read ? 'bg-white hover:bg-[#FFFBF6]' : 'bg-[#FFF3E6]/75 hover:bg-[#FFF3E6]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#1E2A5E]">{n.title}</p>
                          <span className="text-[10px] text-[#8E94AC] shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-[#5B6280] mt-0.5">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Avatar
              initials={
                audience === 'admin'
                  ? 'SA'
                  : audience === 'vendor'
                  ? 'RM'
                  : `${userProfile.firstName[0]}${userProfile.lastName[0]}`
              }
              color={portalAccent}
              size="sm"
            />
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto pb-24">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title={portalTitle} side="left">
        {sidebarContent}
      </Drawer>
    </div>
  );
}
