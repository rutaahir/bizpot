import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { GlobalOverlays } from './components/layout/GlobalOverlays';
import { PasscodeGate } from './components/auth/PasscodeGate';
import { LocationGate } from './components/layout/LocationGate';

const CategoriesPage = lazy(() => import('./pages/public/CategoriesAndListingsPages').then((m) => ({ default: m.CategoriesPage })));
const CategoryDetailPage = lazy(() => import('./pages/public/CategoriesAndListingsPages').then((m) => ({ default: m.CategoryDetailPage })));
const CityPage = lazy(() => import('./pages/public/CategoriesAndListingsPages').then((m) => ({ default: m.CityPage })));
const ListingsPage = lazy(() => import('./pages/public/CategoriesAndListingsPages').then((m) => ({ default: m.ListingsPage })));
const ListingDetailPage = lazy(() => import('./pages/public/ListingDetailPage').then((m) => ({ default: m.ListingDetailPage })));
const EventsPage = lazy(() => import('./pages/public/ExploreVerticalPages').then((m) => ({ default: m.EventsPage })));
const EventDetailPage = lazy(() => import('./pages/public/EventDetailPage').then((m) => ({ default: m.EventDetailPage })));
const JobsPage = lazy(() => import('./pages/public/ExploreVerticalPages').then((m) => ({ default: m.JobsPage })));
const OffersPage = lazy(() => import('./pages/public/ExploreVerticalPages').then((m) => ({ default: m.OffersPage })));
const ProductsPage = lazy(() => import('./pages/public/ExploreVerticalPages').then((m) => ({ default: m.ProductsPage })));
const ServicesPage = lazy(() => import('./pages/public/ExploreVerticalPages').then((m) => ({ default: m.ServicesPage })));
const BookmarksPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.BookmarksPage })));
const ContactPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.FaqPage })));
const NotFoundPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.NotFoundPage })));
const PricingPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.PricingPage })));
const RecentlyViewedPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.RecentlyViewedPage })));
const SavedAlertsPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.SavedAlertsPage })));
const StaticContentPage = lazy(() => import('./pages/public/PricingAndInfoPages').then((m) => ({ default: m.StaticContentPage })));
const ForgotPasswordPage = lazy(() => import('./pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const RegisterPage = lazy(() => import('./pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage })));
const SignInPage = lazy(() => import('./pages/auth/AuthPages').then((m) => ({ default: m.SignInPage })));
const UserDashboard = lazy(() => import('./pages/user/UserDashboard').then((m) => ({ default: m.UserDashboard })));
const VendorDashboard = lazy(() => import('./pages/vendor/VendorDashboard').then((m) => ({ default: m.VendorDashboard })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const PublicBrochurePage = lazy(() => import('./pages/public/PublicBrochurePage').then((m) => ({ default: m.PublicBrochurePage })));
const TechnoAdviserPage = lazy(() => import('./pages/public/TechnoAdviserPage').then((m) => ({ default: m.TechnoAdviserPage })));

function RouteFallback() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center bg-[#FFF9F0]">
      <div className="w-8 h-8 rounded-full border-3 border-[#E2682B] border-t-transparent animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <PasscodeGate>
      <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Website Routes (Ask for location first on entry) */}
          <Route element={<LocationGate><PublicLayout /></LocationGate>}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoryDetailPage />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/listings/:id" element={<ListingDetailPage />} />
            <Route path="/city/:citySlug" element={<CityPage />} />

            {/* Search For Verticals */}
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/products" element={<ProductsPage />} />

            {/* Utility, Pricing & Info Pages */}
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/add-listing" element={<Navigate to="/register?type=vendor" replace />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/recently-viewed" element={<RecentlyViewedPage />} />
            <Route path="/saved-alerts" element={<SavedAlertsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<StaticContentPage slug="about" />} />
            <Route path="/terms" element={<StaticContentPage slug="terms" />} />
            <Route path="/privacy" element={<StaticContentPage slug="privacy" />} />
            <Route path="/cookie-policy" element={<StaticContentPage slug="cookie-policy" />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/:companySlug" element={<ListingDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth Routes (Split-screen 3D Scene) */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* User Dashboard */}
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/user/:section" element={<UserDashboard />} />

          {/* Public Digital Brochure */}
          <Route path="/brochure/:slug" element={<PublicBrochurePage />} />

          {/* TechnoAdviser Standalone Landing Page */}
          <Route path="/ta" element={<TechnoAdviserPage />} />

          {/* Vendor Dashboard */}
          <Route path="/vendor" element={<VendorDashboard />} />
          <Route path="/vendor/:section" element={<VendorDashboard />} />

          {/* Super Admin Dashboard */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/:section" element={<AdminDashboard />} />
        </Routes>
        </Suspense>
        <GlobalOverlays />
      </BrowserRouter>
    </AppProvider>
    </PasscodeGate>
  );
}
