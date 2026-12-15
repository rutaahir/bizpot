import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CalendarHeart,
  Grid,
  Home,
  LayoutDashboard,
  PlusCircle,
  Search,
  ShoppingBag,
  Tag,
  User,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { FloatingQuickHub } from '../components/layout/FloatingQuickHub';
import { Drawer } from '../components/ui/Overlays';
import { PageTransition, RouteProgressBar, ScrollProgressGlow } from '../components/motion/MotionPrimitives';

export function PublicLayout() {
  const { setSearchOpen, demoRole, bookmarks } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const accountPath =
    demoRole === 'guest'
      ? '/signin'
      : demoRole === 'admin'
      ? '/admin'
      : demoRole.startsWith('vendor')
      ? '/vendor'
      : '/user';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFFBF6] text-[#1B2140] overflow-x-clip">
      {/* Subtle Professional Ambient Animated Background Across All Public Pages */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none" aria-hidden="true">
        <div className="bp-aurora-1 absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-gradient-to-br from-[#F59E4B]/12 via-[#F2B33D]/8 to-transparent blur-3xl" />
        <div className="bp-aurora-2 absolute top-[38%] -right-28 w-[420px] h-[420px] rounded-full bg-gradient-to-bl from-[#1E2A5E]/9 via-[#6378D6]/6 to-transparent blur-3xl" />
        <div className="bp-aurora-1 absolute -bottom-32 left-[20%] w-[440px] h-[440px] rounded-full bg-gradient-to-tr from-[#3E9B6B]/7 via-[#F59E4B]/8 to-transparent blur-3xl" />
        <div className="bp-dot-grid absolute inset-0 opacity-[0.16]" />
      </div>

      <ScrollProgressGlow />
      <RouteProgressBar />
      <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

      <main className="relative z-10 flex-1">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <Footer />

      <FloatingQuickHub />

      {/* Mobile Bottom Tab Bar (<= 15% mobile viewport height) */}
      <nav
        aria-label="Mobile quick navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#EBE4DA] px-2 py-1.5 grid ${
          demoRole === 'guest' ? 'grid-cols-4' : 'grid-cols-5'
        }`}
      >
        <Link
          to="/"
          className={`flex flex-col items-center justify-center py-1 text-[11px] font-medium ${
            location.pathname === '/' ? 'text-[#E2682B]' : 'text-[#5B6280]'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </Link>
        <Link
          to="/categories"
          className={`flex flex-col items-center justify-center py-1 text-[11px] font-medium ${
            location.pathname.startsWith('/categories') ? 'text-[#E2682B]' : 'text-[#5B6280]'
          }`}
        >
          <Grid className="w-5 h-5 mb-0.5" />
          <span>Categories</span>
        </Link>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center py-1 text-[11px] font-medium text-[#5B6280] cursor-pointer"
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span>Search</span>
        </button>
        {demoRole !== 'guest' && (
          <Link
            to="/bookmarks"
            className={`relative flex flex-col items-center justify-center py-1 text-[11px] font-medium ${
              location.pathname === '/bookmarks' ? 'text-[#E2682B]' : 'text-[#5B6280]'
            }`}
          >
            <Bookmark className="w-5 h-5 mb-0.5" />
            <span>Saved</span>
            {bookmarks.length > 0 && (
              <span className="absolute top-0.5 right-4 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E2682B] text-white text-[9px] font-bold flex items-center justify-center">
                {bookmarks.length}
              </span>
            )}
          </Link>
        )}
        <Link
          to={accountPath}
          className="flex flex-col items-center justify-center py-1 text-[11px] font-medium text-[#5B6280]"
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>Account</span>
        </Link>
      </nav>

      {/* Mobile Slide-In Menu Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="BizPot Navigation"
        subtitle="One Platform, Endless Possibilities"
        side="left"
      >
        <div className="space-y-5">
          <div className="space-y-1">
            {[
              { label: 'Home', to: '/', icon: Home },
              { label: 'Categories', to: '/categories', icon: Grid },
              { label: 'All Listings', to: '/listings', icon: Search },
              { label: 'Pricing Plans', to: '/pricing', icon: Tag },
              { label: 'Add Listing', to: '/add-listing', icon: PlusCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold text-[#1E2A5E] hover:bg-[#FFF3E6]"
                >
                  <Icon className="w-4 h-4 text-[#E2682B]" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#EBE4DA] space-y-1">
            <p className="px-3 text-xs font-semibold text-[#5B6280] mb-1.5">Search For</p>
            {[
              { label: 'Offers & Deals', to: '/offers', icon: Tag },
              { label: 'Local Events', to: '/events', icon: CalendarHeart },
              { label: 'Open Jobs', to: '/jobs', icon: Briefcase },
              { label: 'Services', to: '/services', icon: Wrench },
              { label: 'Products Store', to: '/products', icon: ShoppingBag },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#1B2140] hover:bg-[#FFF3E6]"
                >
                  <Icon className="w-4 h-4 text-[#5B6280]" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#EBE4DA] space-y-1">
            <p className="px-3 text-xs font-semibold text-[#5B6280] mb-1.5">Portals</p>
            <Link to="/user" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#1E2A5E] hover:bg-[#EEF0FB]">
              <User className="w-4 h-4" /> User Dashboard
            </Link>
            <Link to="/vendor" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#1E2A5E] hover:bg-[#FFF3E6]">
              <LayoutDashboard className="w-4 h-4" /> Vendor Dashboard
            </Link>
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#1E2A5E] hover:bg-[#EEF0FB]">
              <LayoutDashboard className="w-4 h-4" /> Super Admin
            </Link>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
