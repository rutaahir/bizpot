import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import {
  CategoriesPage,
  CategoryDetailPage,
  CityPage,
  ListingsPage,
} from './pages/public/CategoriesAndListingsPages';
import { ListingDetailPage } from './pages/public/ListingDetailPage';
import {
  EventsPage,
  JobsPage,
  OffersPage,
  ProductsPage,
  ServicesPage,
} from './pages/public/ExploreVerticalPages';
import {
  AddListingPage,
  BookmarksPage,
  ContactPage,
  FaqPage,
  NotFoundPage,
  PricingPage,
  RecentlyViewedPage,
  SavedAlertsPage,
  StaticContentPage,
} from './pages/public/PricingAndInfoPages';
import { ForgotPasswordPage, RegisterPage, SignInPage } from './pages/auth/AuthPages';
import { UserDashboard } from './pages/user/UserDashboard';
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { GlobalOverlays } from './components/layout/GlobalOverlays';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoryDetailPage />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/listings/:id" element={<ListingDetailPage />} />
            <Route path="/city/:citySlug" element={<CityPage />} />

            {/* Search For Verticals */}
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/products" element={<ProductsPage />} />

            {/* Utility, Pricing & Info Pages */}
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/add-listing" element={<AddListingPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/recently-viewed" element={<RecentlyViewedPage />} />
            <Route path="/saved-alerts" element={<SavedAlertsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<StaticContentPage slug="about" />} />
            <Route path="/terms" element={<StaticContentPage slug="terms" />} />
            <Route path="/privacy" element={<StaticContentPage slug="privacy" />} />
            <Route path="/cookie-policy" element={<StaticContentPage slug="cookie-policy" />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth Routes (Split-screen 3D Scene) */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* User Dashboard */}
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/user/:section" element={<UserDashboard />} />

          {/* Vendor Dashboard */}
          <Route path="/vendor" element={<VendorDashboard />} />
          <Route path="/vendor/:section" element={<VendorDashboard />} />

          {/* Super Admin Dashboard */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/:section" element={<AdminDashboard />} />
        </Routes>
        <GlobalOverlays />
      </BrowserRouter>
    </AppProvider>
  );
}
