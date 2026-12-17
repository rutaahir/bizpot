import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiDelete, apiPost } from '../../api/client';
import { formatINR, getCompanyPathById, getTrialStatus, rankListingsForCity } from '../../utils/bizpotRules';
import type { SubscriptionPlan } from '../../data/types';
import { DashboardLayout, type DashboardNavItem } from '../../layouts/DashboardLayout';
import {
  Badge,
  Button,
  Input,
  Rating,
  StatCard,
  Textarea,
  Timeline,
  Toggle,
} from '../../components/ui/Primitives';
import { EmptyState, Modal } from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';

export function UserDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    userProfile,
    updateUserProfile,
    selectedCity,
    listings,
    bookmarks,
    recentlyViewed,
    inquiries,
    setInquiries,
    jobApplications,
    setJobApplications,
    reviews,
    updateReview,
    deleteReview,
    savedAlerts,
    addSavedAlert,
    toggleSavedAlert,
    deleteSavedAlert,
    currentUserId,
    authLogout,
    categories,
    plans,
    payments,
    purchaseUserPlan,
    siteSettings,
    users,
    addToast,
  } = useApp();

  const activeTab = section || 'overview';
  const setTab = (id: string) => navigate(id === 'overview' ? '/user' : `/user/${id}`);

  // Profile edit state synced with active user
  const [profileForm, setProfileForm] = useState(userProfile);
  useEffect(() => {
    setProfileForm(userProfile);
  }, [userProfile]);

  // Edit review modal
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editText, setEditText] = useState('');
  const [editRating, setEditRating] = useState(5);
  // Delete account modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  // Resume preview modal
  const [resumePreview, setResumePreview] = useState<{ name: string; url: string; jobTitle: string } | null>(null);
  // Inquiries filter
  const [inqFilter, setInqFilter] = useState<'All' | 'New' | 'Contacted' | 'Closed'>('All');
  const [inqSearch, setInqSearch] = useState('');
  // New Search Alert modal
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertForm, setAlertForm] = useState({ name: '', query: '', city: selectedCity === 'All Cities' ? 'Ahmedabad' : selectedCity, category: 'All', frequency: 'Daily' as 'Instant' | 'Daily' | 'Weekly' });
  // Change password state
  const [pwForm, setPwForm] = useState({ current: '', next: '' });
  const [pwSaving, setPwSaving] = useState(false);
  // User Membership Plans state
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly'>('Monthly');
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [payMethod, setPayMethod] = useState<'UPI' | 'Credit / Debit Card' | 'NetBanking'>('UPI');
  const [purchasingPlan, setPurchasingPlan] = useState(false);

  const userPlans = useMemo(
    () => plans.filter((p) => p.status === 'active' && p.targetAudience === 'Guest user'),
    [plans]
  );
  const myUserPayments = useMemo(
    () => payments.filter((p) => p.vendorId === currentUserId),
    [payments, currentUserId]
  );
  const latestPaidUserPayment = useMemo(
    () => myUserPayments.find((p) => p.status === 'Paid') || null,
    [myUserPayments]
  );
  const activeUserPlan = useMemo(
    () =>
      latestPaidUserPayment
        ? userPlans.find((p) => p.name === latestPaidUserPayment.planName) || null
        : null,
    [latestPaidUserPayment, userPlans]
  );
  const currentUserRecord = useMemo(() => users.find((u) => u.id === currentUserId), [users, currentUserId]);
  const userTrial = useMemo(() => {
    const ec = (siteSettings?.extra_config || {}) as Record<string, any>;
    return getTrialStatus(
      currentUserRecord?.joinedDate,
      Number(ec.userTrialDays ?? 7),
      ec.trialEnabled !== false
    );
  }, [currentUserRecord?.joinedDate, siteSettings?.extra_config]);
  const userInTrial = !activeUserPlan && !latestPaidUserPayment && userTrial.inTrial;

  const myInquiries = useMemo(
    () => inquiries.filter((i) => i.userId === currentUserId),
    [currentUserId, inquiries]
  );
  const myApps = useMemo(
    () => jobApplications.filter((a) => a.userId === currentUserId),
    [currentUserId, jobApplications]
  );
  const myReviews = useMemo(
    () => reviews.filter((r) => r.userId === currentUserId),
    [currentUserId, reviews]
  );
  const bookmarkedListings = useMemo(
    () => bookmarks.map((id) => listings.find((l) => l.id === id)).filter(Boolean),
    [bookmarks, listings]
  );
  const recentListings = useMemo(
    () => recentlyViewed.map((id) => listings.find((l) => l.id === id)).filter(Boolean),
    [listings, recentlyViewed]
  );
  const recommended = useMemo(
    () => rankListingsForCity(listings.filter((l) => l.status === 'approved'), selectedCity, 3).items,
    [listings, selectedCity]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, badge: bookmarks.length },
    { id: 'history', label: 'Recently Viewed', icon: Clock },
    { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare, badge: myInquiries.length },
    { id: 'applications', label: 'My Job Applications', icon: Briefcase, badge: myApps.length },
    { id: 'reviews', label: 'My Reviews', icon: Star, badge: myReviews.length },
    { id: 'alerts', label: 'Saved Search Alerts', icon: Search, badge: savedAlerts.length },
    { id: 'plans', label: 'My Plan & Membership', icon: Crown, badge: activeUserPlan?.name || (userInTrial ? `Trial (${userTrial.daysRemaining}d)` : 'Free') },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getTimelineSteps = (status: string, date: string) => {
    if (status === 'Rejected') {
      return [
        { title: 'Submitted', time: date, done: true, active: false },
        { title: 'Under Review', time: 'Completed', done: true, active: false },
        { title: 'Not Selected', time: 'Updated by employer', done: false, active: true },
      ];
    }
    const order = ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Hired'];
    const idx = Math.max(0, order.indexOf(status));
    const steps = idx >= 4 ? order : order.slice(0, 4);
    return steps.map((step, i) => ({
      title: step,
      time: i === 0 ? date : i < idx ? 'Completed' : i === idx ? 'Current Stage' : 'Pending',
      done: i < idx || (status === 'Hired' && i === idx),
      active: i === idx && status !== 'Hired',
    }));
  };

  const parseApplicationMeta = (coverNote: string) => {
    const raw = coverNote || '';
    const [firstLine, ...restLines] = raw.split('\n');
    let resumeUrl = '';
    const chips: string[] = [];
    let body = raw;

    if (firstLine && (firstLine.includes('Resume File:') || firstLine.includes('Experience:') || firstLine.includes('Availability:'))) {
      firstLine.split('|').forEach((part) => {
        const trimmed = part.trim();
        if (trimmed.startsWith('Resume File:')) {
          resumeUrl = trimmed.replace('Resume File:', '').trim();
        } else if (trimmed) {
          chips.push(trimmed);
        }
      });
      body = restLines.join('\n').trim();
    }
    return { resumeUrl, chips, body };
  };

  return (
    <DashboardLayout
      portalTitle="User Portal"
      portalAccent="#1E2A5E"
      portalBadge={userProfile.city}
      navItems={navItems}
      activeId={activeTab}
      onSelect={setTab}
      audience="user"
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-7">
          <div className="rounded-[26px] bg-gradient-to-r from-[#FFF3E6] via-white to-[#EEF0FB] border border-[#EBE4DA] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#E2682B]">Welcome back</p>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E] mt-1">
                Hello, {userProfile.firstName}!
              </h2>
              <p className="text-sm text-[#5B6280] mt-1">
                Exploring {selectedCity} · Track your inquiries, job interviews, reviews, and saved neighborhood favorites.
              </p>
            </div>
            <Button variant="primary" onClick={() => navigate('/listings')}>
              Explore {selectedCity}
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Saved Bookmarks" value={bookmarks.length} icon={<Bookmark className="w-5 h-5" />} />
            <StatCard label="Active Inquiries" value={myInquiries.length} icon={<MessageSquare className="w-5 h-5" />} />
            <StatCard label="Job Applications" value={myApps.length} icon={<Briefcase className="w-5 h-5" />} />
            <StatCard label="Reviews Published" value={myReviews.length} icon={<Star className="w-5 h-5" />} />
          </div>

          {/* Recent Activity + Recommended */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bp-card rounded-[24px] p-6">
              <h3 className="text-base font-display font-bold text-[#1E2A5E] mb-4">Recent Activity</h3>
              <Timeline
                items={[
                  ...myInquiries.slice(0, 2).map((inq) => ({
                    title: `Inquiry to ${inq.listingName}`,
                    subtitle: `${inq.subject} · Status: ${inq.status}`,
                    time: inq.date,
                    done: inq.status === 'Closed',
                    active: inq.status !== 'Closed',
                  })),
                  ...myApps.slice(0, 2).map((app) => ({
                    title: `Applied: ${app.jobTitle}`,
                    subtitle: `${app.vendorName} · ${app.status}`,
                    time: app.appliedDate,
                    active: true,
                  })),
                ]}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">
                  Recommended in {selectedCity}
                </h3>
                <Link to="/listings" className="text-xs font-semibold text-[#E2682B] hover:underline">
                  See more &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommended.slice(0, 2).map((l) => (
                  <ListingCard key={l.id} listing={l} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY PROFILE */}
      {activeTab === 'profile' && (() => {
        const profileFields = [
          profileForm.firstName,
          profileForm.lastName,
          profileForm.email,
          profileForm.phone,
          profileForm.city,
          profileForm.bio,
        ];
        const filledCount = profileFields.filter((v) => String(v || '').trim().length > 0).length;
        const pct = Math.round((filledCount / profileFields.length) * 100);
        const initials = `${(profileForm.firstName || 'U')[0]}${(profileForm.lastName || '')[0] || ''}`.toUpperCase();

        return (
          <div className="space-y-6">
            {/* Executive Profile Header Banner */}
            <div
              className="rounded-[26px] p-6 sm:p-7 text-white shadow-lg relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #1E2A5E 0%, #27377A 58%, #1E2A5E 100%)' }}
            >
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E2682B] to-[#F2B33D] text-white font-display font-extrabold text-xl flex items-center justify-center shadow-lg shrink-0">
                    {initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                        {profileForm.firstName} {profileForm.lastName}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#F2B33D] text-[11px] font-bold">
                        {activeUserPlan ? activeUserPlan.name : userInTrial ? `Trial (${userTrial.daysRemaining}d)` : 'Free Explorer'}
                      </span>
                    </div>
                    <p className="text-xs text-white/75 mt-1">
                      {profileForm.email} · {profileForm.city || 'India'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-center">
                  <div className="px-4 py-2 rounded-2xl bg-white/10">
                    <p className="text-lg font-display font-bold text-white">{bookmarks.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/70">Bookmarks</p>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-white/10">
                    <p className="text-lg font-display font-bold text-white">{myInquiries.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/70">Inquiries</p>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-white/10">
                    <p className="text-lg font-display font-bold text-white">{myApps.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/70">Applied</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Personal Info Form */}
              <div className="lg:col-span-8 bp-card rounded-[24px] p-6 sm:p-7">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#F0EAE1]">
                  <div>
                    <h3 className="text-base font-display font-bold text-[#1E2A5E]">Personal Information</h3>
                    <p className="text-xs text-[#5B6280]">Keep your contact details updated for faster vendor replies.</p>
                  </div>
                  <Badge variant="navy">{pct}% Complete</Badge>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateUserProfile(profileForm);
                    addToast('Profile saved', 'Your account details have been updated.', 'success');
                  }}
                  className="space-y-4"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="First Name" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} required />
                    <Input label="Last Name" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} required />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="Email" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} required />
                    <Input label="Phone" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} required />
                  </div>
                  <Input label="Primary City" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
                  <Textarea label="Short Bio" rows={3} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary">Save Changes</Button>
                  </div>
                </form>
              </div>

              {/* Right: Account Snapshot */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bp-card rounded-[24px] p-6 space-y-4">
                  <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Profile Completeness</h3>
                  <div className="w-full h-2.5 rounded-full bg-[#F0EAE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E2682B] to-[#F2B33D] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#5B6280]">
                    {pct === 100
                      ? 'Your profile is 100% complete and ready for instant inquiries & job applications.'
                      : 'Complete all fields so vendors and employers can reach you effortlessly.'}
                  </p>
                  <div className="pt-3 border-t border-[#F0EAE1] space-y-2">
                    <button
                      type="button"
                      onClick={() => setTab('plans')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FFFBF6] hover:bg-[#FFF3E6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Crown className="w-4 h-4 text-[#E2682B]" /> Manage Membership
                      </span>
                      <span className="text-[#E2682B]">&rarr;</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('bookmarks')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FFFBF6] hover:bg-[#FFF3E6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Bookmark className="w-4 h-4 text-[#1E2A5E]" /> Saved Bookmarks ({bookmarks.length})
                      </span>
                      <span className="text-[#8E94AC]">&rarr;</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('settings')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FFFBF6] hover:bg-[#FFF3E6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Settings className="w-4 h-4 text-[#5B6280]" /> Security &amp; Preferences
                      </span>
                      <span className="text-[#8E94AC]">&rarr;</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <div>
          {bookmarkedListings.length === 0 ? (
            <EmptyState title="No bookmarks yet" description="Save listings while browsing to find them quickly here." actionLabel="Explore Listings" onAction={() => navigate('/listings')} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {bookmarkedListings.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
            </div>
          )}
        </div>
      )}

      {/* RECENTLY VIEWED */}
      {activeTab === 'history' && (
        <div>
          {recentListings.length === 0 ? (
            <EmptyState
              title="No recently viewed listings"
              description="Businesses you visit will appear here for quick access."
              actionLabel="Browse Listings"
              onAction={() => navigate('/listings')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {recentListings.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
            </div>
          )}
        </div>
      )}

      {/* MY INQUIRIES */}
      {activeTab === 'inquiries' && (() => {
        const q = inqSearch.trim().toLowerCase();
        const filteredInq = myInquiries.filter((i) => {
          const matchesStatus = inqFilter === 'All' || i.status === inqFilter;
          const matchesQuery =
            !q ||
            i.listingName.toLowerCase().includes(q) ||
            i.subject.toLowerCase().includes(q) ||
            i.message.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });
        return (
        <div className="space-y-5">
          {/* Filter + Search Header */}
          <div className="bp-card rounded-[22px] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['All', 'New', 'Contacted', 'Closed'] as const).map((st) => {
                const count = st === 'All' ? myInquiries.length : myInquiries.filter((x) => x.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInqFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                      inqFilter === st
                        ? 'bg-[#1E2A5E] text-white shadow-xs'
                        : 'bg-[#FFFBF6] border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E]'
                    }`}
                  >
                    <span>{st}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${inqFilter === st ? 'bg-white/20 text-white' : 'bg-white text-[#8E94AC]'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#8E94AC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={inqSearch}
                onChange={(e) => setInqSearch(e.target.value)}
                placeholder="Search business or topic..."
                className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#EBE4DA] bg-[#FFFBF6] text-xs text-[#1E2A5E] focus:outline-none focus:border-[#E2682B]"
              />
            </div>
          </div>

          {filteredInq.length === 0 ? (
            <EmptyState title="No inquiries found" description="Inquire on any business, service, or product to track replies here." actionLabel="Browse Listings" onAction={() => navigate('/listings')} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredInq.map((inq) => (
                <div
                  key={inq.id}
                  className="bp-card rounded-[22px] p-5 flex flex-col justify-between gap-3.5 border border-[#EBE4DA] hover:border-[#E2682B]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#1E2A5E] text-[#F2B33D] font-display font-bold text-xs flex items-center justify-center shrink-0">
                          {(inq.listingName || 'B').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={getCompanyPathById(listings, inq.listingId)}
                            className="text-sm font-display font-bold text-[#1E2A5E] hover:text-[#E2682B] truncate block"
                          >
                            {inq.listingName}
                          </Link>
                          <p className="text-[11px] font-semibold text-[#E2682B] truncate">{inq.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant={inq.status === 'Closed' ? 'success' : inq.status === 'Contacted' ? 'navy' : 'orange'}>
                          {inq.status}
                        </Badge>
                        <button
                          type="button"
                          title="Delete inquiry"
                          onClick={async () => {
                            setInquiries((prev) => prev.filter((x) => x.id !== inq.id));
                            await apiDelete(`/directory/inquiries/${inq.id}/`).catch(() => {});
                            addToast('Inquiry removed', undefined, 'info');
                          }}
                          className="p-1.5 rounded-lg text-[#C9423B] hover:bg-[#FDECEC] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-[#5B6280] bg-[#FFFBF6] border border-[#F0EAE1] rounded-xl p-3 leading-relaxed">
                      {inq.message}
                    </p>

                    {inq.vendorReply && (
                      <div className="rounded-xl bg-[#ECF8F1] border border-[#3E9B6B]/25 p-3 text-xs text-[#1B2140]">
                        <p className="font-bold text-[#26734B] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Vendor Reply
                        </p>
                        <p className="mt-1">{inq.vendorReply}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#F0EAE1] flex items-center justify-between text-[11px] text-[#8E94AC]">
                    <span className="tabular-nums">Sent {inq.date}</span>
                    <Link
                      to={`/listings/${inq.listingId}`}
                      className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] inline-flex items-center gap-1"
                    >
                      View Business <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        );
      })()}

      {/* MY JOB APPLICATIONS (with dynamic status timeline & Resume viewer) */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          {myApps.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="Total Applied" value={myApps.length} icon={<Briefcase className="w-5 h-5" />} />
              <StatCard
                label="In Review / Shortlisted"
                value={myApps.filter((a) => a.status === 'Under Review' || a.status === 'Shortlisted').length}
                icon={<Clock className="w-5 h-5" />}
              />
              <StatCard
                label="Interviews / Hired"
                value={myApps.filter((a) => a.status === 'Interview Scheduled' || a.status === 'Hired').length}
                icon={<CheckCircle2 className="w-5 h-5" />}
              />
            </div>
          )}
          {myApps.length === 0 ? (
            <EmptyState title="No job applications yet" description="Explore local and remote openings on BizPot Jobs." actionLabel="Browse Jobs" onAction={() => navigate('/jobs')} />
          ) : (
            myApps.map((app) => {
              const meta = parseApplicationMeta(app.coverNote);
              const statusVariant =
                app.status === 'Hired' || app.status === 'Shortlisted' || app.status === 'Interview Scheduled'
                  ? 'success'
                  : app.status === 'Rejected'
                    ? 'danger'
                    : app.status === 'Under Review'
                      ? 'orange'
                      : 'navy';

              return (
                <div key={app.id} className="bp-card rounded-[24px] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 border border-[#EBE4DA]">
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={statusVariant}>{app.status}</Badge>
                      <span className="text-xs text-[#5B6280] tabular-nums">Applied {app.appliedDate}</span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{app.jobTitle}</h3>
                      <Link to={getCompanyPathById(listings, app.listingId)} className="text-xs font-semibold text-[#E2682B] hover:underline inline-flex items-center gap-1 mt-0.5">
                        {app.vendorName}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    {meta.chips.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {meta.chips.map((chip) => (
                          <span key={chip} className="px-2.5 py-1 rounded-lg bg-[#FFF6EC] border border-[#EBE4DA] text-[11px] font-semibold text-[#1E2A5E]">
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Resume Card + View/Download Button */}
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F7F8FC] border border-[#E6E9F4]">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#1E2A5E] shrink-0" />
                        <span className="text-xs font-semibold text-[#1E2A5E] truncate">{app.resumeName || 'Resume'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {meta.resumeUrl ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setResumePreview({ name: app.resumeName, url: meta.resumeUrl, jobTitle: app.jobTitle })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E2A5E] hover:bg-[#E2682B] text-white text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              View Resume
                            </button>
                            <a
                              href={meta.resumeUrl}
                              download={app.resumeName}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B] text-[11px] font-semibold"
                            >
                              <Download className="w-3 h-3" />
                            </a>
                          </>
                        ) : (
                          <span className="text-[11px] text-[#8E94AC]">File attached</span>
                        )}
                      </div>
                    </div>

                    {meta.body && (
                      <p className="text-xs text-[#5B6280] bg-[#FFFBF6] p-3 rounded-xl border border-[#EBE4DA] leading-relaxed">
                        {meta.body}
                      </p>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={async () => {
                          setJobApplications((prev) => prev.filter((x) => x.id !== app.id));
                          await apiDelete(`/directory/job-applications/${app.id}/`).catch(() => {});
                          addToast('Application withdrawn', app.jobTitle, 'info');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9423B] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Withdraw Application
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 lg:border-l lg:border-[#EBE4DA] lg:pl-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-[#1E2A5E]">Application Progress</p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E9B6B]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Synced with employer
                      </span>
                    </div>
                    <Timeline items={getTimelineSteps(app.status, app.appliedDate)} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MY REVIEWS (Edit / Delete) */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {myReviews.length === 0 ? (
            <EmptyState title="No reviews written yet" description="Share your experience on any visited business profile." actionLabel="Find a Business" onAction={() => navigate('/listings')} />
          ) : (
            myReviews.map((r) => {
              const listing = listings.find((l) => l.id === r.listingId);
              return (
                <div key={r.id} className="bp-card rounded-[22px] p-5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link to={getCompanyPathById(listings, r.listingId)} className="text-sm font-display font-bold text-[#1E2A5E] hover:text-[#E2682B]">
                        {listing?.name || 'Local Business'}
                      </Link>
                      <div className="mt-1">
                        <Rating value={r.rating} size="sm" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingReviewId(r.id);
                          setEditTitle(r.title);
                          setEditText(r.text);
                          setEditRating(r.rating);
                        }}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteReview(r.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-[#C9423B]" />
                      </Button>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-[#1B2140]">{r.title}</h4>
                  <p className="text-xs text-[#5B6280] leading-relaxed">{r.text}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SAVED SEARCH ALERTS */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5B6280]">Get notified when new businesses or jobs match your saved searches.</p>
            <Button size="sm" variant="primary" onClick={() => setAlertModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" /> New Search Alert
            </Button>
          </div>
          {savedAlerts.length === 0 ? (
            <EmptyState
              title="No saved search alerts"
              description="Create an alert to track new listings or jobs in your preferred city."
              actionLabel="Create Alert"
              onAction={() => setAlertModalOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              {savedAlerts.map((al) => (
                <div key={al.id} className="bp-card rounded-[22px] p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{al.name}</h3>
                    <p className="text-xs text-[#5B6280] mt-0.5">{al.city} · {al.category} · {al.frequency}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Toggle checked={al.active} onChange={() => toggleSavedAlert(al.id)} />
                    <button type="button" onClick={() => deleteSavedAlert(al.id)} aria-label="Delete alert" className="p-2 text-[#C9423B] cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= USER MEMBERSHIP PLANS (100% DYNAMIC) ================= */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          {/* Active Membership Banner */}
          <div
            className="rounded-[24px] p-6 shadow-lg text-white border border-[#1E2A5E]/20"
            style={{ background: 'linear-gradient(135deg, #1E2A5E 0%, #263573 55%, #1E2A5E 100%)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#F2B33D] text-xs font-bold">
                  <Crown className="w-3.5 h-3.5" />
                  <span>
                    {activeUserPlan
                      ? 'Active Membership'
                      : userInTrial
                      ? `Free Trial Active · ${userTrial.daysRemaining} days left`
                      : 'Free Member Tier'}
                  </span>
                </div>
                <h2 className="text-2xl font-display font-bold text-white">
                  {activeUserPlan
                    ? activeUserPlan.name
                    : latestPaidUserPayment?.planName ||
                      (userInTrial ? 'All Pro Member Perks Unlocked (Trial)' : 'BizPot Free Explorer')}
                </h2>
                <p className="text-xs text-white/80 max-w-xl">
                  {latestPaidUserPayment
                    ? `Active on ${latestPaidUserPayment.billingCycle} billing · Last invoice ${latestPaidUserPayment.invoiceNo} (${latestPaidUserPayment.date})`
                    : userInTrial
                    ? `You have ${userTrial.daysRemaining} days remaining in your free trial with full access. Choose a plan below before your trial ends.`
                    : 'Your free trial has ended. Upgrade to unlock priority inquiry routing, direct WhatsApp/phone contact, and brochure downloads.'}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly'] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      billingCycle === cycle
                        ? 'bg-[#E2682B] text-white shadow-sm'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {cycle}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Available User Plans Grid */}
          {userPlans.length === 0 ? (
            <EmptyState
              title="No user membership plans published yet"
              description="Ask Super Admin to create an active plan with Target Audience set to 'Guest user' in Admin → Plans."
            />
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {userPlans.map((plan) => {
                const price =
                  billingCycle === 'Yearly'
                    ? plan.pricing.yearly
                    : billingCycle === 'Half-Yearly'
                    ? plan.pricing.halfYearly
                    : billingCycle === 'Quarterly'
                    ? plan.pricing.quarterly
                    : plan.pricing.monthly;
                const isCurrent =
                  activeUserPlan?.id === plan.id ||
                  latestPaidUserPayment?.planName === plan.name;

                return (
                  <div
                    key={plan.id}
                    className={`bp-card rounded-[24px] p-6 flex flex-col justify-between gap-5 border-2 transition-all ${
                      plan.isPopular
                        ? 'border-[#E2682B] shadow-lg'
                        : isCurrent
                        ? 'border-[#3E9B6B]'
                        : 'border-[#EBE4DA]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{plan.name}</h3>
                        <div className="flex items-center gap-1.5">
                          {plan.isPopular && <Badge variant="orange">Popular</Badge>}
                          {isCurrent && <Badge variant="success">Current Plan</Badge>}
                        </div>
                      </div>
                      <p className="text-xs text-[#5B6280] mt-1.5 leading-relaxed">{plan.description}</p>

                      <div className="mt-4 pt-4 border-t border-[#F0EAE1]">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-display font-bold text-[#1E2A5E]">{formatINR(price)}</span>
                          <span className="text-xs text-[#8E94AC]">/ {billingCycle.toLowerCase()}</span>
                        </div>
                        {plan.trialDays > 0 && (
                          <p className="text-[11px] font-semibold text-[#3E9B6B] mt-1">
                            Includes {plan.trialDays}-day free trial
                          </p>
                        )}
                      </div>

                      <ul className="mt-4 space-y-2 text-xs text-[#1B2140]">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" />
                          <span>
                            {plan.features.customerContact
                              ? 'Direct WhatsApp & phone contact unlocked'
                              : 'Standard directory contact'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" />
                          <span>
                            {plan.features.inquiryDetails
                              ? 'Priority inquiry routing to vendors'
                              : 'Standard inquiry delivery'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" />
                          <span>
                            {plan.features.brochureDownload
                              ? 'Download vendor digital brochures'
                              : 'Online profile viewing'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" />
                          <span>
                            {plan.features.prioritySupport
                              ? 'Priority concierge support'
                              : 'Standard email support'}
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#E2682B] shrink-0" />
                          <span>
                            Up to <strong>{plan.limits.services || 15}</strong> inquiries/mo,{' '}
                            <strong>{plan.limits.jobs || 10}</strong> job applies &amp;{' '}
                            <strong>{plan.limits.galleryImages || 5}</strong> resumes
                          </span>
                        </li>
                      </ul>
                    </div>

                    <Button
                      variant={isCurrent ? 'secondary' : 'primary'}
                      onClick={() => setCheckoutPlan(plan)}
                      className="w-full"
                    >
                      <Crown className="w-4 h-4" />
                      <span>{isCurrent ? 'Renew / Switch Cycle' : `Choose ${plan.name}`}</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Billing & Invoices History */}
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">Billing &amp; Membership Invoices</h3>
                <p className="text-xs text-[#5B6280]">All membership payments stored in your BizPot account</p>
              </div>
              <Badge variant="navy">{myUserPayments.length} Invoices</Badge>
            </div>

            {myUserPayments.length === 0 ? (
              <p className="text-xs text-[#8E94AC] py-4">No membership payments recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EBE4DA] text-[#8E94AC] uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 pr-4">Invoice</th>
                      <th className="py-2.5 pr-4">Plan</th>
                      <th className="py-2.5 pr-4">Cycle</th>
                      <th className="py-2.5 pr-4">Amount</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE1]">
                    {myUserPayments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="py-3 pr-4 font-mono font-bold text-[#1E2A5E]">{pay.invoiceNo}</td>
                        <td className="py-3 pr-4 font-semibold text-[#1B2140]">{pay.planName}</td>
                        <td className="py-3 pr-4 text-[#5B6280]">{pay.billingCycle}</td>
                        <td className="py-3 pr-4 font-bold text-[#1E2A5E]">{formatINR(pay.amount)}</td>
                        <td className="py-3 pr-4 text-[#5B6280]">{pay.date}</td>
                        <td className="py-3 pr-4">
                          <Badge variant={pay.status === 'Paid' ? 'success' : 'gold'}>{pay.status}</Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              const receipt = [
                                `BIZPOT MEMBERSHIP RECEIPT`,
                                `Invoice: ${pay.invoiceNo}`,
                                `Member: ${pay.vendorName}`,
                                `Plan: ${pay.planName} (${pay.billingCycle})`,
                                `Amount Paid: ${formatINR(pay.amount)}`,
                                `Method: ${pay.method}`,
                                `Date: ${pay.date}`,
                                `Status: ${pay.status}`,
                              ].join('\n');
                              const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${pay.invoiceNo}.txt`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                          >
                            <Download className="w-3.5 h-3.5" /> Receipt
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl space-y-6">
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Notification Preferences</h2>
            <Toggle
              checked={userProfile.emailAlerts}
              onChange={(v) => updateUserProfile({ emailAlerts: v })}
              label="Email alerts for inquiry replies"
              description="Receive instant email updates when a vendor responds."
            />
            <Toggle
              checked={userProfile.whatsappAlerts}
              onChange={(v) => updateUserProfile({ whatsappAlerts: v })}
              label="WhatsApp job application updates"
              description="Get notified when employers shortlist or schedule interviews."
            />
            <Toggle
              checked={userProfile.weeklyDigest}
              onChange={(v) => updateUserProfile({ weeklyDigest: v })}
              label="Weekly neighborhood digest"
              description="Curated new openings and weekend offers in your selected city."
            />
          </div>

          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Change Password</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!pwForm.current || pwForm.next.length < 6) {
                  addToast('Password must be at least 6 characters', undefined, 'warning');
                  return;
                }
                setPwSaving(true);
                try {
                  await apiPost('/accounts/auth/change-password/', {
                    current_password: pwForm.current,
                    new_password: pwForm.next,
                  });
                  setPwForm({ current: '', next: '' });
                  addToast('Password changed successfully', 'Your new password is active.', 'success');
                } catch (err: any) {
                  addToast('Password update failed', err?.message || 'Check your current password.', 'error');
                } finally {
                  setPwSaving(false);
                }
              }}
              className="space-y-3"
            >
              <Input
                label="Current password"
                type="password"
                required
                value={pwForm.current}
                onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
              />
              <Input
                label="New password"
                type="password"
                required
                value={pwForm.next}
                onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
              />
              <Button type="submit" variant="navy" size="sm" loading={pwSaving}>Update Password</Button>
            </form>
          </div>

          <div className="rounded-[24px] bg-[#FDECEC]/60 border border-[#C9423B]/25 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-display font-bold text-[#B2352E]">Delete Account</h3>
              <p className="text-xs text-[#5B6280] mt-0.5">Permanently remove your profile, bookmarks, and history.</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeleteModalOpen(true)}>
              Delete Account
            </Button>
          </div>
        </div>
      )}

      {/* EDIT REVIEW MODAL */}
      <Modal open={Boolean(editingReviewId)} onClose={() => setEditingReviewId(null)} title="Edit Your Review">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingReviewId) return;
            updateReview(editingReviewId, { rating: editRating, title: editTitle, text: editText });
            setEditingReviewId(null);
          }}
          className="space-y-4"
        >
          <Rating value={editRating} interactive onChange={setEditRating} size="lg" />
          <Input label="Headline" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
          <Textarea label="Review" value={editText} onChange={(e) => setEditText(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditingReviewId(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Review</Button>
          </div>
        </form>
      </Modal>

      {/* DELETE ACCOUNT MODAL */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Confirm Account Deletion">
        <p className="text-sm text-[#5B6280] mb-5">
          Are you sure? In this Phase 1 demo, confirming will sign you out and switch back to Guest mode.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>Keep Account</Button>
          <Button
            variant="danger"
            onClick={async () => {
              setDeleteModalOpen(false);
              await authLogout();
              navigate('/');
            }}
          >
            Confirm Delete
          </Button>
        </div>
      </Modal>

      {/* RESUME PREVIEW MODAL */}
      <Modal
        open={Boolean(resumePreview)}
        onClose={() => setResumePreview(null)}
        title={resumePreview?.name || 'Uploaded Resume'}
        subtitle={`Submitted for ${resumePreview?.jobTitle || ''}`}
        maxWidth="max-w-3xl"
      >
        {resumePreview && (
          <div className="space-y-4">
            {/\.(pdf)$/i.test(resumePreview.url) ? (
              <iframe
                title={resumePreview.name}
                src={resumePreview.url}
                className="w-full h-[65vh] rounded-2xl border border-[#EBE4DA] bg-white"
              />
            ) : (
              <div className="rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] p-8 text-center space-y-3">
                <FileText className="w-10 h-10 text-[#E2682B] mx-auto" />
                <p className="text-sm font-display font-bold text-[#1E2A5E]">{resumePreview.name}</p>
                <p className="text-xs text-[#5B6280]">Click below to open or download your uploaded resume document.</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setResumePreview(null)}>Close</Button>
              <a
                href={resumePreview.url}
                download={resumePreview.name}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E2682B] text-white text-xs font-bold hover:bg-[#D45A1E]"
              >
                <Download className="w-3.5 h-3.5" />
                Download Resume
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* NEW SEARCH ALERT MODAL */}
      <Modal open={alertModalOpen} onClose={() => setAlertModalOpen(false)} title="Create Search Alert">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!alertForm.name.trim()) return;
            addSavedAlert({
              name: alertForm.name.trim(),
              query: alertForm.query.trim() || alertForm.name.trim(),
              city: alertForm.city.trim() || 'Ahmedabad',
              category: alertForm.category,
              frequency: alertForm.frequency,
              active: true,
            });
            setAlertModalOpen(false);
            setAlertForm({ name: '', query: '', city: 'Ahmedabad', category: 'All', frequency: 'Daily' });
          }}
          className="space-y-4"
        >
          <Input
            label="Alert Name"
            required
            value={alertForm.name}
            onChange={(e) => setAlertForm({ ...alertForm, name: e.target.value })}
            placeholder="e.g. Cafes in Ahmedabad"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="City"
              value={alertForm.city}
              onChange={(e) => setAlertForm({ ...alertForm, city: e.target.value })}
            />
            <div>
              <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">Category</label>
              <select
                value={alertForm.category}
                onChange={(e) => setAlertForm({ ...alertForm, category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#EBE4DA] bg-white text-xs text-[#1B2140]"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAlertModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Alert</Button>
          </div>
        </form>
      </Modal>

      {/* USER PLAN CHECKOUT MODAL */}
      <Modal
        open={Boolean(checkoutPlan)}
        onClose={() => !purchasingPlan && setCheckoutPlan(null)}
        title={checkoutPlan ? `Activate ${checkoutPlan.name}` : 'Activate Membership'}
        subtitle="Instant activation · Stored securely in BizPot database"
      >
        {checkoutPlan && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5B6280]">Plan</span>
                <strong className="text-[#1E2A5E]">{checkoutPlan.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6280]">Billing Cycle</span>
                <strong className="text-[#1E2A5E]">{billingCycle}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EBE4DA] text-sm">
                <span className="font-bold text-[#1E2A5E]">Total Payable</span>
                <strong className="text-[#E2682B]">
                  {formatINR(
                    billingCycle === 'Yearly'
                      ? checkoutPlan.pricing.yearly
                      : billingCycle === 'Half-Yearly'
                      ? checkoutPlan.pricing.halfYearly
                      : billingCycle === 'Quarterly'
                      ? checkoutPlan.pricing.quarterly
                      : checkoutPlan.pricing.monthly
                  )}
                </strong>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1E2A5E]">Payment Method</p>
              <div className="grid grid-cols-3 gap-2">
                {(['UPI', 'Credit / Debit Card', 'NetBanking'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMethod(m)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      payMethod === m
                        ? 'bg-[#FFF3E6] border-[#E2682B] text-[#1E2A5E]'
                        : 'bg-white border-[#EBE4DA] text-[#5B6280]'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 mx-auto mb-1 text-[#E2682B]" />
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="secondary" disabled={purchasingPlan} onClick={() => setCheckoutPlan(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                loading={purchasingPlan}
                onClick={async () => {
                  const amount =
                    billingCycle === 'Yearly'
                      ? checkoutPlan.pricing.yearly
                      : billingCycle === 'Half-Yearly'
                      ? checkoutPlan.pricing.halfYearly
                      : billingCycle === 'Quarterly'
                      ? checkoutPlan.pricing.quarterly
                      : checkoutPlan.pricing.monthly;
                  setPurchasingPlan(true);
                  try {
                    await purchaseUserPlan(checkoutPlan, billingCycle, amount, payMethod);
                    setCheckoutPlan(null);
                  } catch (err: any) {
                    addToast('Activation failed', err?.message || 'Could not activate membership.', 'error');
                  } finally {
                    setPurchasingPlan(false);
                  }
                }}
              >
                <ShieldCheck className="w-4 h-4" /> Complete Activation
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
