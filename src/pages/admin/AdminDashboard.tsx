import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Flag,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageSquare,
  Plus,
  Receipt,
  Settings,
  ShieldAlert,
  Star,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ADMIN_ANALYTICS_SERIES } from '../../data/mockData';
import type { AppUser, Listing, SubscriptionPlan } from '../../data/types';
import { formatINR } from '../../utils/bizpotRules';
import { DashboardLayout, type DashboardNavItem } from '../../layouts/DashboardLayout';
import {
  Avatar,
  Badge,
  Button,
  CategoryIcon,
  ChartCard,
  Input,
  Rating,
  Select,
  StatCard,
  Textarea,
  Toggle,
} from '../../components/ui/Primitives';
import { Drawer, Modal, SafeImage } from '../../components/ui/Overlays';

const DONUT_COLORS = ['#1E2A5E', '#E2682B', '#F2B33D', '#3E9B6B', '#6B7BB8', '#D97706'];

const BLANK_PLAN: Omit<SubscriptionPlan, 'id'> = {
  name: '',
  slug: '',
  targetAudience: 'Vendor user',
  description: '',
  pricing: { monthly: 1200, quarterly: 2400, halfYearly: 3600, yearly: 6000 },
  limits: { products: 30, services: 20, events: 10, jobs: 8, galleryImages: 25 },
  features: {
    brochureDownload: true,
    inquiryDetails: true,
    jobApplicationDetails: true,
    reviewManagement: true,
    customerContact: true,
    verifiedBadge: true,
    premiumPlacement: false,
    analyticsAccess: true,
    prioritySupport: false,
  },
  status: 'active',
  isPopular: false,
  trialDays: 14,
};

export function AdminDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    users,
    setUsers,
    vendors,
    listings,
    setListings,
    categories,
    setCategories,
    plans,
    setPlans,
    payments,
    setPayments,
    auditLogs,
    addAuditLog,
    marqueeItems,
    setMarqueeItems,
    heroSlides,
    setHeroSlides,
    cities,
    inquiries,
    reviews,
    setReviews,
    offers,
    events,
    jobs,
    cmsPages,
    updateCmsPage,
    faqs,
    setFaqs,
    addToast,
  } = useApp();

  const activeTab = section || 'dashboard';
  const setTab = (id: string) => navigate(id === 'dashboard' ? '/admin' : `/admin/${id}`);

  // Users filters & drawer
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  // Listings filters & drawer
  const [listingFilter, setListingFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Plan Create / Edit Modal
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState<Omit<SubscriptionPlan, 'id'>>(BLANK_PLAN);

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatColor, setNewCatColor] = useState('#E2682B');
  const [newCatIcon, setNewCatIcon] = useState('Sparkles');

  // Invoice Modal
  const [invoiceId, setInvoiceId] = useState<string | null>(null);

  // CMS Editor state
  const [cmsSlug, setCmsSlug] = useState<'about' | 'terms' | 'privacy' | 'cookie-policy'>('about');
  const [cmsDraftTitle, setCmsDraftTitle] = useState(cmsPages.about.title);
  const [cmsDraftBody, setCmsDraftBody] = useState(cmsPages.about.sections[0]?.body || '');

  // Marquee add form
  const [mqText, setMqText] = useState('');
  const [mqBadge, setMqBadge] = useState('Promo');
  const [mqLink, setMqLink] = useState('/offers');

  // Report date range
  const [reportRange, setReportRange] = useState('Last 6 Months');

  const pendingListings = listings.filter((l) => l.status === 'pending');
  const totalRevenue = payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
  const unsubscribedInquiriesCount = inquiries.filter((i) => !i.vendorHasPlan).length;

  const categoryDonut = useMemo(
    () =>
      categories.slice(0, 6).map((c) => ({
        name: c.name,
        value: listings.filter((l) => l.categoryId === c.id).length || c.listingCount,
      })),
    [categories, listings]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, badge: users.length },
    { id: 'listings', label: 'Listings', icon: Store, badge: pendingListings.length || undefined },
    { id: 'categories', label: 'Categories', icon: FolderKanban, badge: categories.length },
    { id: 'plans', label: 'Plans', icon: Crown, badge: plans.length },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'cms', label: 'CMS & FAQs', icon: FileText },
    { id: 'audit', label: 'Audit Log', icon: Activity },
    { id: 'marquee', label: 'Marquee', icon: Megaphone },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: unsubscribedInquiriesCount || inquiries.length },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'banners', label: 'Banners & Sliders', icon: ImageIcon },
    { id: 'cities', label: 'Cities', icon: MapPin },
    { id: 'moderation', label: 'Offers / Events / Jobs', icon: Layers },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openNewPlanModal = () => {
    setEditingPlanId(null);
    setPlanForm(BLANK_PLAN);
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (p: SubscriptionPlan) => {
    setEditingPlanId(p.id);
    const { id: _id, ...rest } = p;
    setPlanForm(rest);
    setPlanModalOpen(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name.trim()) return;
    const slug =
      planForm.slug.trim() ||
      planForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    if (editingPlanId) {
      setPlans((prev) =>
        prev.map((p) => (p.id === editingPlanId ? { ...planForm, slug, id: editingPlanId } : p))
      );
      addAuditLog(`Updated subscription plan ${planForm.name}`, `Plan: ${planForm.name}`);
      addToast('Plan updated!', `${planForm.name} is updated across vendor & public pricing.`, 'success');
    } else {
      const created: SubscriptionPlan = { ...planForm, slug, id: `plan-${Date.now()}` };
      setPlans((prev) => [...prev, created]);
      addAuditLog(`Created subscription plan ${planForm.name}`, `Plan: ${planForm.name}`);
      addToast('New plan created!', `${planForm.name} is now live on Public Pricing & Vendor Billing.`, 'success');
    }
    setPlanModalOpen(false);
  };

  const activePlansCount = plans.filter((p) => p.status === 'active').length;
  const avgMonthly = plans.length
    ? Math.round(plans.reduce((s, p) => s + p.pricing.monthly, 0) / plans.length)
    : 0;

  return (
    <DashboardLayout
      portalTitle="Super Admin Console"
      portalAccent="#1E2A5E"
      portalBadge="Admin"
      navItems={navItems}
      activeId={activeTab}
      onSelect={setTab}
      audience="admin"
    >
      {/* ================= DASHBOARD ================= */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard label="Total Users" value={users.length * 142} delta="+18%" icon={<Users className="w-4 h-4" />} sparkline={[12, 16, 19, 24, 28, 34]} />
            <StatCard label="Vendors" value={vendors.length * 31} delta="+14%" icon={<Store className="w-4 h-4" />} sparkline={[8, 10, 14, 15, 19, 22]} />
            <StatCard label="Active Listings" value={listings.filter((l) => l.status === 'approved').length} delta="+9%" icon={<Building2 className="w-4 h-4" />} />
            <StatCard label="Revenue (INR)" value={formatINR(totalRevenue * 12)} delta="+26%" icon={<CreditCard className="w-4 h-4" />} sparkline={[20, 26, 31, 39, 44, 52]} />
            <StatCard label="Pending Approvals" value={pendingListings.length} delta="Action needed" positive={false} icon={<AlertTriangle className="w-4 h-4" />} />
            <StatCard label="Total Inquiries" value={inquiries.length} delta={`${unsubscribedInquiriesCount} unsub`} icon={<MessageSquare className="w-4 h-4" />} />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <ChartCard title="Monthly Subscription Revenue (₹)" subtitle="July – December 2026 growth">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={ADMIN_ANALYTICS_SERIES}>
                      <defs>
                        <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1E2A5E" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#1E2A5E" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#1E2A5E" fill="url(#adminRev)" strokeWidth={2.5} name="Revenue (₹)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
            <div className="lg:col-span-5">
              <ChartCard title="Category Distribution" subtitle="Active listings share">
                <div className="h-64 w-full flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryDonut} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                        {categoryDonut.map((_, idx) => (
                          <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          </div>

          {/* Signups Chart + Pending Approvals + Top Cities */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <ChartCard title="New Member & Vendor Signups" subtitle="Monthly onboarding">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ADMIN_ANALYTICS_SERIES}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <Tooltip />
                      <Bar dataKey="signups" fill="#E2682B" radius={[8, 8, 0, 0]} name="Signups" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            <div className="lg:col-span-4 bp-card rounded-[22px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Pending Approvals Queue</h3>
                <Badge variant="warning">{pendingListings.length}</Badge>
              </div>
              {pendingListings.length === 0 ? (
                <p className="text-xs text-[#3E9B6B] font-semibold py-4">All listings moderated and up to date.</p>
              ) : (
                pendingListings.map((l) => (
                  <div key={l.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] space-y-2">
                    <p className="text-sm font-display font-bold text-[#1E2A5E]">{l.name}</p>
                    <p className="text-xs text-[#5B6280]">{l.area}, {l.city}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: 'approved', isVerified: true } : x)));
                          addAuditLog(`Approved listing ${l.name}`, `Listing: ${l.id}`);
                          addToast(`${l.name} approved!`, undefined, 'success');
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: 'rejected' } : x)));
                          addAuditLog(`Rejected listing ${l.name}`, `Listing: ${l.id}`, 'warning');
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <div className="pt-2 border-t border-[#EBE4DA] flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={openNewPlanModal}>+ New Plan</Button>
                <Button size="sm" variant="secondary" onClick={() => setTab('inquiries')}>Unsub Leads ({unsubscribedInquiriesCount})</Button>
              </div>
            </div>

            <div className="lg:col-span-3 bp-card rounded-[22px] p-5 space-y-3">
              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Top Cities</h3>
              {cities.slice(0, 5).map((c) => (
                <div key={c.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#1B2140]">{c.name}</span>
                    <span className="tabular-nums text-[#5B6280]">{c.listingCount}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#FFF3E6] overflow-hidden">
                    <div style={{ width: `${Math.min(100, c.listingCount * 10)}%` }} className="h-full bg-[#E2682B]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= PLANS (EXACT SPEC WITH FULL NEW/EDIT PLAN MODAL) ================= */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Subscription plans</h2>
              <p className="text-sm text-[#5B6280] mt-0.5">Create and price plans for vendors</p>
            </div>
            <Button variant="primary" onClick={openNewPlanModal}>
              <Plus className="w-4 h-4" /> New plan
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Total plans" value={plans.length} icon={<Crown className="w-5 h-5" />} />
            <StatCard label="Active plans" value={activePlansCount} icon={<CheckCircle2 className="w-5 h-5" />} />
            <StatCard label="Avg monthly" value={formatINR(avgMonthly)} icon={<CreditCard className="w-5 h-5" />} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`rounded-[24px] p-6 bg-white flex flex-col justify-between gap-5 ${
                  p.isPopular ? 'bp-gradient-border shadow-lg' : 'border border-[#EBE4DA]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xl font-display font-bold text-[#1E2A5E]">{p.name}</h3>
                      <p className="text-xs text-[#5B6280]">{p.targetAudience} · /{p.slug}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {p.isPopular && <Badge variant="orange">Popular</Badge>}
                      <Badge variant={p.status === 'active' ? 'success' : 'neutral'}>{p.status}</Badge>
                    </div>
                  </div>

                  <p className="mt-4 text-3xl font-display font-extrabold text-[#1E2A5E] tabular-nums">
                    {formatINR(p.pricing.monthly)}
                    <span className="text-xs font-normal text-[#5B6280]">/month</span>
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] bg-[#FFFBF6] p-2.5 rounded-xl border border-[#EBE4DA] tabular-nums">
                    <div>
                      <p className="text-[#5B6280]">Quarterly</p>
                      <p className="font-bold text-[#1E2A5E]">{formatINR(p.pricing.quarterly)}</p>
                    </div>
                    <div>
                      <p className="text-[#5B6280]">Half-Yearly</p>
                      <p className="font-bold text-[#1E2A5E]">{formatINR(p.pricing.halfYearly)}</p>
                    </div>
                    <div>
                      <p className="text-[#5B6280]">Yearly</p>
                      <p className="font-bold text-[#3E9B6B]">{formatINR(p.pricing.yearly)}</p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-[#1B2140]">
                    <li>• Limits: {p.limits.products} products, {p.limits.services} services, {p.limits.events} events, {p.limits.jobs} jobs, {p.limits.galleryImages} gallery images</li>
                    <li>• Inquiry details: <strong>{p.features.inquiryDetails ? 'Unlocked' : 'Locked'}</strong> · Brochure: <strong>{p.features.brochureDownload ? 'Yes' : 'No'}</strong></li>
                    <li>• Job resumes: <strong>{p.features.jobApplicationDetails ? 'Yes' : 'No'}</strong> · Verified badge: <strong>{p.features.verifiedBadge ? 'Yes' : 'No'}</strong></li>
                    <li>• Premium placement: <strong>{p.features.premiumPlacement ? 'Yes' : 'No'}</strong> · Trial: <strong>{p.trialDays} days</strong></li>
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#EBE4DA]">
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => openEditPlanModal(p)}>
                    <Edit3 className="w-3.5 h-3.5" /> Edit plan
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPlans((prev) =>
                        prev.map((x) =>
                          x.id === p.id ? { ...x, status: x.status === 'active' ? 'inactive' : 'active' } : x
                        )
                      );
                    }}
                  >
                    {p.status === 'active' ? 'Pause' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= USERS ================= */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-64"
              />
              <Select
                aria-label="Filter by role"
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                options={[
                  { label: 'All Roles', value: 'All' },
                  { label: 'Users', value: 'User' },
                  { label: 'Vendors', value: 'Vendor' },
                ]}
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => addToast('Exported users CSV', `${users.length} records prepared.`, 'info')}
            >
              <Download className="w-4 h-4" /> Export CSV
            </Button>
          </div>

          <div className="bp-card rounded-[22px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA]">
                {users
                  .filter((u) => (userRoleFilter === 'All' ? true : u.role === userRoleFilter))
                  .filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-[#FFFBF6]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar initials={u.avatarInitials} size="sm" color={u.role === 'Vendor' ? '#E2682B' : '#1E2A5E'} />
                          <div>
                            <p className="font-bold text-[#1E2A5E]">{u.name}</p>
                            <p className="text-[#5B6280]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4"><Badge variant={u.role === 'Vendor' ? 'orange' : 'navy'}>{u.role}</Badge></td>
                      <td className="py-3 px-4 text-[#5B6280]">{u.city}</td>
                      <td className="py-3 px-4 text-[#5B6280]">{u.planName || '—'}</td>
                      <td className="py-3 px-4">
                        <Badge variant={u.status === 'Active' ? 'success' : 'danger'}>{u.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button type="button" onClick={() => setSelectedUser(u)} className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer">
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
                            setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, status: nextStatus } : x)));
                            addAuditLog(`${nextStatus} account ${u.name}`, `User: ${u.id}`, nextStatus === 'Suspended' ? 'warning' : 'info');
                          }}
                          className="font-semibold text-[#E2682B] cursor-pointer"
                        >
                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= LISTINGS MODERATION ================= */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'approved', 'pending', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setListingFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  listingFilter === st ? 'bg-[#1E2A5E] text-white' : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="bp-card rounded-[22px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                  <th className="py-3.5 px-4">Business</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Flags</th>
                  <th className="py-3.5 px-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA]">
                {listings
                  .filter((l) => (listingFilter === 'all' ? true : l.status === listingFilter))
                  .slice(0, 15)
                  .map((l) => (
                    <tr key={l.id} className="hover:bg-[#FFFBF6]">
                      <td className="py-3 px-4 font-bold text-[#1E2A5E]">{l.name}</td>
                      <td className="py-3 px-4 text-[#5B6280]">{l.city}</td>
                      <td className="py-3 px-4">
                        <Badge variant={l.status === 'approved' ? 'success' : l.status === 'pending' ? 'warning' : 'danger'}>
                          {l.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 space-x-1">
                        {l.isVerified && <Badge variant="success">Verified</Badge>}
                        {l.isPremium && <Badge variant="gold">Premium</Badge>}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button type="button" onClick={() => setSelectedListing(l)} className="text-[#1E2A5E] font-semibold cursor-pointer">
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setListings((prev) =>
                              prev.map((x) => (x.id === l.id ? { ...x, isVerified: !x.isVerified } : x))
                            )
                          }
                          className="text-[#3E9B6B] font-semibold cursor-pointer"
                        >
                          Toggle Verify
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setListings((prev) =>
                              prev.map((x) => (x.id === l.id ? { ...x, isPremium: !x.isPremium } : x))
                            )
                          }
                          className="text-[#E2682B] font-semibold cursor-pointer"
                        >
                          Toggle Premium
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= CATEGORIES CRUD ================= */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-display font-bold text-[#1E2A5E]">Categories ({categories.length})</h2>
            <Button variant="primary" size="sm" onClick={() => setCatModalOpen(true)}>
              <Plus className="w-4 h-4" /> New Category
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, idx) => (
              <div key={cat.id} className="bp-card rounded-[20px] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ backgroundColor: cat.bgTint, color: cat.color }} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{cat.name}</p>
                    <p className="text-xs text-[#5B6280] tabular-nums">{cat.listingCount} listings</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...categories];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      setCategories(next);
                    }}
                    aria-label="Move category up"
                    className="p-1.5 rounded-lg border border-[#EBE4DA] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => {
                      const next = [...categories];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      setCategories(next);
                    }}
                    aria-label="Move category down"
                    className="p-1.5 rounded-lg border border-[#EBE4DA] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <Toggle
                    checked={cat.active}
                    onChange={(v) => setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, active: v } : c)))}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= INQUIRIES (RULE 6 & 8: ADMIN SEES ALL + UNSUBSCRIBED FLAG) ================= */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FFF3E6] border border-[#E2682B]/30 p-4 flex items-center gap-3 text-xs text-[#1E2A5E]">
            <ShieldAlert className="w-5 h-5 text-[#E2682B] shrink-0" />
            <span>
              <strong>Super Admin Full Visibility:</strong> Showing all {inquiries.length} inquiries across all vendors, including{' '}
              <strong>{unsubscribedInquiriesCount}</strong> leads belonging to unsubscribed vendors (blurred on their vendor dashboards).
            </span>
          </div>

          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className={`bp-card rounded-[22px] p-5 space-y-2.5 ${
                  !inq.vendorHasPlan ? 'border-[#E2682B]/50 bg-[#FFFBF6]' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-display font-bold text-[#1E2A5E]">
                        {inq.customerName} &rarr; {inq.vendorName}
                      </h3>
                      {!inq.vendorHasPlan && (
                        <Badge variant="danger">Vendor unsubscribed - visible only to admin</Badge>
                      )}
                      <Badge variant={inq.status === 'New' ? 'orange' : 'success'}>{inq.status}</Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#E2682B] mt-0.5">{inq.subject}</p>
                    <p className="text-xs text-[#5B6280] font-mono-num mt-0.5">
                      {inq.customerPhone} · {inq.customerEmail} · {inq.date}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#5B6280] bg-white p-3 rounded-xl border border-[#EBE4DA]">{inq.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= PAYMENTS ================= */}
      {activeTab === 'payments' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Collected Revenue" value={formatINR(totalRevenue)} icon={<Receipt className="w-5 h-5" />} />
            <StatCard label="Paid Invoices" value={payments.filter((p) => p.status === 'Paid').length} icon={<CheckCircle2 className="w-5 h-5" />} />
            <StatCard label="Refunded" value={payments.filter((p) => p.status === 'Refunded').length} icon={<XCircle className="w-5 h-5" />} />
          </div>
          <div className="bp-card rounded-[22px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4">Plan &amp; Cycle</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA]">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 px-4 font-mono-num font-bold text-[#1E2A5E]">{pay.invoiceNo}</td>
                    <td className="py-3 px-4 font-semibold">{pay.vendorName}</td>
                    <td className="py-3 px-4 text-[#5B6280]">{pay.planName} · {pay.billingCycle}</td>
                    <td className="py-3 px-4 font-mono-num font-bold">{formatINR(pay.amount)}</td>
                    <td className="py-3 px-4"><Badge variant={pay.status === 'Paid' ? 'success' : 'danger'}>{pay.status}</Badge></td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button type="button" onClick={() => setInvoiceId(pay.id)} className="text-[#1E2A5E] font-semibold cursor-pointer">
                        Invoice
                      </button>
                      {pay.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayments((prev) => prev.map((x) => (x.id === pay.id ? { ...x, status: 'Refunded' } : x)));
                            addAuditLog(`Refunded invoice ${pay.invoiceNo}`, `Payment: ${pay.id}`, 'warning');
                            addToast(`Refund issued for ${pay.invoiceNo}`, undefined, 'info');
                          }}
                          className="text-[#C9423B] font-semibold cursor-pointer"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= REPORTS ================= */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Select
              aria-label="Report period"
              value={reportRange}
              onChange={(e) => setReportRange(e.target.value)}
              options={[
                { label: 'Last 30 Days', value: 'Last 30 Days' },
                { label: 'Last Quarter', value: 'Last Quarter' },
                { label: 'Last 6 Months', value: 'Last 6 Months' },
              ]}
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => addToast('Exported CSV report', reportRange, 'success')}>
                <Download className="w-4 h-4" /> Export CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => addToast('Generated PDF executive report', reportRange, 'success')}>
                <Download className="w-4 h-4" /> Export PDF
              </Button>
            </div>
          </div>
          <ChartCard title={`Platform Growth Report (${reportRange})`} subtitle="Inquiries & Directory Views">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="inquiries" fill="#E2682B" radius={[8, 8, 0, 0]} name="Inquiries" />
                  <Bar dataKey="signups" fill="#1E2A5E" radius={[8, 8, 0, 0]} name="Signups" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* ================= CMS & FAQS ================= */}
      {activeTab === 'cms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">CMS Page Editor</h2>
            <Select
              label="Select Page"
              value={cmsSlug}
              onChange={(e) => {
                const s = e.target.value as typeof cmsSlug;
                setCmsSlug(s);
                setCmsDraftTitle(cmsPages[s].title);
                setCmsDraftBody(cmsPages[s].sections[0]?.body || '');
              }}
              options={[
                { label: 'About Us', value: 'about' },
                { label: 'Terms & Conditions', value: 'terms' },
                { label: 'Privacy Policy', value: 'privacy' },
                { label: 'Cookie Policy', value: 'cookie-policy' },
              ]}
            />
            <Input label="Page Title" value={cmsDraftTitle} onChange={(e) => setCmsDraftTitle(e.target.value)} />
            <Textarea label="Lead Section Body" value={cmsDraftBody} onChange={(e) => setCmsDraftBody(e.target.value)} />
            <Button
              variant="primary"
              onClick={() => {
                const current = cmsPages[cmsSlug];
                updateCmsPage(cmsSlug, {
                  ...current,
                  title: cmsDraftTitle,
                  updatedAt: 'December 2026 (Updated)',
                  sections: current.sections.map((sec, i) => (i === 0 ? { ...sec, body: cmsDraftBody } : sec)),
                });
              }}
            >
              Publish CMS Changes
            </Button>
          </div>
          <div className="lg:col-span-5 bp-card rounded-[24px] p-6 space-y-3">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">FAQ Manager ({faqs.length})</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {faqs.map((f) => (
                <div key={f.id} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-[#1E2A5E]">{f.question}</p>
                    <p className="text-[#5B6280] mt-0.5 line-clamp-2">{f.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFaqs((prev) => prev.filter((x) => x.id !== f.id))}
                    className="text-[#C9423B] font-semibold shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= AUDIT LOG ================= */}
      {activeTab === 'audit' && (
        <div className="bp-card rounded-[22px] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4DA]">
              {auditLogs.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-bold text-[#1E2A5E]">{a.actor}</td>
                  <td className="py-3 px-4">{a.action}</td>
                  <td className="py-3 px-4 text-[#5B6280]">{a.entity}</td>
                  <td className="py-3 px-4 font-mono-num text-[#5B6280]">{a.ip}</td>
                  <td className="py-3 px-4 text-[#5B6280]">{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MARQUEE MANAGER ================= */}
      {activeTab === 'marquee' && (
        <div className="space-y-6">
          {/* Live Ticker Preview */}
          <div className="bp-card rounded-[22px] p-4 overflow-hidden">
            <p className="text-xs font-bold text-[#E2682B] mb-2">Live Marquee Preview (Hover to pause)</p>
            <div className="bp-marquee-wrap bg-[#FFF3E6] rounded-xl py-2.5 overflow-hidden">
              <div className="bp-marquee-track-left gap-6 items-center">
                {[...marqueeItems.filter((m) => m.active), ...marqueeItems.filter((m) => m.active)].map((m, i) => (
                  <span key={`${m.id}-${i}`} className="text-xs font-semibold text-[#1E2A5E] whitespace-nowrap">
                    [{m.badge}] {m.text} ◆
                  </span>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!mqText.trim()) return;
              setMarqueeItems((prev) => [
                ...prev,
                {
                  id: `mq-${Date.now()}`,
                  text: mqText.trim(),
                  badge: mqBadge,
                  link: mqLink,
                  active: true,
                  schedule: 'Dec 2026',
                  order: prev.length + 1,
                },
              ]);
              setMqText('');
              addToast('Marquee announcement added', undefined, 'success');
            }}
            className="bp-card rounded-[22px] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-6">
              <Input label="Ticker announcement text" value={mqText} onChange={(e) => setMqText(e.target.value)} placeholder="Add featured advertisement or promotion..." required />
            </div>
            <div className="md:col-span-2">
              <Input label="Badge" value={mqBadge} onChange={(e) => setMqBadge(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Input label="Target Route" value={mqLink} onChange={(e) => setMqLink(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" variant="primary" className="w-full">Add Item</Button>
            </div>
          </form>

          <div className="space-y-2.5">
            {marqueeItems.map((m) => (
              <div key={m.id} className="bp-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge variant="orange">{m.badge}</Badge>
                  <p className="text-sm font-semibold text-[#1E2A5E] mt-1">{m.text}</p>
                  <p className="text-xs text-[#5B6280]">Link: {m.link} · Schedule: {m.schedule}</p>
                </div>
                <Toggle
                  checked={m.active}
                  onChange={(v) => setMarqueeItems((prev) => prev.map((x) => (x.id === m.id ? { ...x, active: v } : x)))}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= REVIEWS MODERATION ================= */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.slice(0, 12).map((r) => (
            <div key={r.id} className="bp-card rounded-2xl p-4 flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-display font-bold text-[#1E2A5E]">{r.userName}</p>
                  <Rating value={r.rating} />
                  <Badge variant={r.status === 'approved' ? 'success' : r.status === 'flagged' ? 'danger' : 'neutral'}>
                    {r.status}
                  </Badge>
                </div>
                <p className="text-xs font-bold text-[#1B2140] mt-1">{r.title}</p>
                <p className="text-xs text-[#5B6280] mt-0.5">{r.text}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'approved' } : x)))}>
                  Approve
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'hidden' } : x)))}>
                  Hide
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= BANNERS, CITIES, MODERATION, SETTINGS ================= */}
      {activeTab === 'banners' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {heroSlides.map((s) => (
            <div key={s.id} className="bp-card rounded-[22px] overflow-hidden">
              <SafeImage src={s.image} alt={s.title} className="w-full h-40 object-cover" />
              <div className="p-4 space-y-2">
                <p className="text-xs font-semibold text-[#E2682B]">{s.kicker}</p>
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{s.title}</h3>
                <Toggle
                  label="Active on Home"
                  checked={s.active}
                  onChange={(v) => setHeroSlides((prev) => prev.map((x) => (x.id === s.id ? { ...x, active: v } : x)))}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'cities' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map((c) => (
            <div key={c.id} className="bp-card rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-display font-bold text-[#1E2A5E]">{c.name}</p>
                <p className="text-xs text-[#5B6280]">{c.state} · {c.listingCount} listings</p>
              </div>
              {c.popular && <Badge variant="orange">Popular</Badge>}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bp-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Active Offers ({offers.length})</h3>
            {offers.slice(0, 5).map((o) => (
              <div key={o.id} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs">
                <p className="font-bold text-[#1E2A5E]">{o.title}</p>
                <p className="text-[#5B6280]">{o.vendorName} · {o.code}</p>
              </div>
            ))}
          </div>
          <div className="bp-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Events Queue ({events.length})</h3>
            {events.slice(0, 5).map((ev) => (
              <div key={ev.id} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs">
                <p className="font-bold text-[#1E2A5E]">{ev.title}</p>
                <p className="text-[#5B6280]">{ev.city} · {ev.date}</p>
              </div>
            ))}
          </div>
          <div className="bp-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Jobs Moderation ({jobs.length})</h3>
            {jobs.slice(0, 5).map((j) => (
              <div key={j.id} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs">
                <p className="font-bold text-[#1E2A5E]">{j.title}</p>
                <p className="text-[#5B6280]">{j.companyName} · {j.type}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Site &amp; SEO Information</h2>
            <Input label="Platform Name" defaultValue="BizPot" />
            <Input label="Tagline" defaultValue="Discover your neighborhood" />
            <Input label="Support Email" defaultValue="support@bizpot.in" />
            <Button variant="primary" size="sm" onClick={() => addToast('Platform settings saved', undefined, 'success')}>
              Save Settings
            </Button>
          </div>
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Payment Gateway &amp; Roles</h2>
            <Toggle checked={true} onChange={() => addToast('Razorpay UPI gateway active', undefined, 'info')} label="Razorpay UPI / Cards (INR)" description="Accept Indian UPI, RuPay, Visa, and NetBanking for vendor plans." />
            <Toggle checked={true} onChange={() => addToast('Email templates synced', undefined, 'info')} label="Automated Welcome & Lead Emails" description="Send branded email notifications for new leads and approvals." />
          </div>
        </div>
      )}

      {/* ================= NEW / EDIT PLAN MODAL (ALL SPECIFIED FIELDS) ================= */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title={editingPlanId ? `Edit Plan: ${planForm.name}` : 'Create New Subscription Plan'}
        subtitle="Configure basics, INR pricing, resource limits, and unlocked vendor capabilities"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSavePlan} className="space-y-6">
          {/* BASICS */}
          <div className="space-y-3">
            <p className="text-xs font-display font-bold text-[#E2682B]">BASICS</p>
            <div className="grid sm:grid-cols-3 gap-3">
              <Input label="Plan name" required value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} placeholder="e.g. Diamond Pro" />
              <Input label="Slug (optional)" value={planForm.slug} onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value })} placeholder="diamond-pro" />
              <Select
                label="Target audience"
                value={planForm.targetAudience}
                onChange={(e) => setPlanForm({ ...planForm, targetAudience: e.target.value as SubscriptionPlan['targetAudience'] })}
                options={[
                  { label: 'Vendor user', value: 'Vendor user' },
                  { label: 'Guest user', value: 'Guest user' },
                ]}
              />
            </div>
            <Input label="Short summary" value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} placeholder="Who is this plan best suited for?" />
          </div>

          {/* PRICING */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">PRICING (IN ₹ INR)</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input label="Monthly (₹)" type="number" required value={planForm.pricing.monthly} onChange={(e) => setPlanForm({ ...planForm, pricing: { ...planForm.pricing, monthly: Number(e.target.value) } })} />
              <Input label="Quarterly (₹)" type="number" required value={planForm.pricing.quarterly} onChange={(e) => setPlanForm({ ...planForm, pricing: { ...planForm.pricing, quarterly: Number(e.target.value) } })} />
              <Input label="Half-Yearly (₹)" type="number" required value={planForm.pricing.halfYearly} onChange={(e) => setPlanForm({ ...planForm, pricing: { ...planForm.pricing, halfYearly: Number(e.target.value) } })} />
              <Input label="Yearly (₹)" type="number" required value={planForm.pricing.yearly} onChange={(e) => setPlanForm({ ...planForm, pricing: { ...planForm.pricing, yearly: Number(e.target.value) } })} />
            </div>
          </div>

          {/* FEATURE LIMITS */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">FEATURE LIMITS &amp; TRIAL</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Input label="Product limit" type="number" value={planForm.limits.products} onChange={(e) => setPlanForm({ ...planForm, limits: { ...planForm.limits, products: Number(e.target.value) } })} />
              <Input label="Service limit" type="number" value={planForm.limits.services} onChange={(e) => setPlanForm({ ...planForm, limits: { ...planForm.limits, services: Number(e.target.value) } })} />
              <Input label="Event limit" type="number" value={planForm.limits.events} onChange={(e) => setPlanForm({ ...planForm, limits: { ...planForm.limits, events: Number(e.target.value) } })} />
              <Input label="Job limit" type="number" value={planForm.limits.jobs} onChange={(e) => setPlanForm({ ...planForm, limits: { ...planForm.limits, jobs: Number(e.target.value) } })} />
              <Input label="Gallery images limit" type="number" value={planForm.limits.galleryImages} onChange={(e) => setPlanForm({ ...planForm, limits: { ...planForm.limits, galleryImages: Number(e.target.value) } })} />
              <Input label="Trial days" type="number" value={planForm.trialDays} onChange={(e) => setPlanForm({ ...planForm, trialDays: Number(e.target.value) })} />
            </div>
          </div>

          {/* FEATURE ACCESS TOGGLES */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">CAPABILITIES &amp; VISIBILITY</p>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {(
                [
                  ['brochureDownload', 'Brochure download access'],
                  ['inquiryDetails', 'Inquiry details access'],
                  ['jobApplicationDetails', 'Job application details access'],
                  ['reviewManagement', 'Review management & replies'],
                  ['customerContact', 'Customer contact access'],
                  ['verifiedBadge', 'Verified trust badge'],
                  ['premiumPlacement', 'Premium / featured placement'],
                  ['analyticsAccess', 'Analytics dashboard access'],
                  ['prioritySupport', 'Priority support'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                  <Toggle
                    label={label}
                    checked={planForm.features[key]}
                    onChange={(v) =>
                      setPlanForm({ ...planForm, features: { ...planForm.features, [key]: v } })
                    }
                  />
                </div>
              ))}
              <div className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                <Toggle
                  label="Highlight as 'Popular'"
                  checked={planForm.isPopular}
                  onChange={(v) => setPlanForm({ ...planForm, isPopular: v })}
                />
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                <Toggle
                  label="Plan Status Active"
                  checked={planForm.status === 'active'}
                  onChange={(v) => setPlanForm({ ...planForm, status: v ? 'active' : 'inactive' })}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#EBE4DA]">
            <Button variant="secondary" onClick={() => setPlanModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingPlanId ? 'Save Plan' : 'Create Plan'}</Button>
          </div>
        </form>
      </Modal>

      {/* NEW CATEGORY MODAL */}
      <Modal open={catModalOpen} onClose={() => setCatModalOpen(false)} title="Create Category">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCatName.trim()) return;
            setCategories((prev) => [
              ...prev,
              {
                id: `cat-${Date.now()}`,
                slug: newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                name: newCatName.trim(),
                iconName: newCatIcon,
                color: newCatColor,
                bgTint: '#FFF3E6',
                description: newCatDesc.trim() || 'Local category on BizPot.',
                listingCount: 0,
                active: true,
                order: prev.length + 1,
                image: categories[0].image,
              },
            ]);
            setNewCatName('');
            setNewCatDesc('');
            setCatModalOpen(false);
            addToast('Category added!', undefined, 'success');
          }}
          className="space-y-4"
        >
          <Input label="Category Name" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Icon"
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value)}
              options={[
                { label: 'Sparkles', value: 'Sparkles' },
                { label: 'Utensils', value: 'UtensilsCrossed' },
                { label: 'Briefcase', value: 'Briefcase' },
                { label: 'ShoppingBag', value: 'ShoppingBag' },
                { label: 'Home', value: 'Home' },
                { label: 'Compass', value: 'Compass' },
              ]}
            />
            <Input label="Accent Color" type="color" value={newCatColor} onChange={(e) => setNewCatColor(e.target.value)} />
          </div>
          <Textarea label="Description" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCatModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create Category</Button>
          </div>
        </form>
      </Modal>

      {/* USER DETAIL DRAWER */}
      <Drawer open={Boolean(selectedUser)} onClose={() => setSelectedUser(null)} title={selectedUser?.name || ''}>
        {selectedUser && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar initials={selectedUser.avatarInitials} size="lg" />
              <div>
                <Badge variant="orange">{selectedUser.role}</Badge>
                <p className="text-xs text-[#5B6280] mt-1">Joined {selectedUser.joinedDate}</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-2 text-xs">
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>City:</strong> {selectedUser.city}</p>
              <p><strong>Status:</strong> {selectedUser.status}</p>
            </div>
          </div>
        )}
      </Drawer>

      {/* LISTING DETAIL DRAWER */}
      <Drawer open={Boolean(selectedListing)} onClose={() => setSelectedListing(null)} title={selectedListing?.name || ''}>
        {selectedListing && (
          <div className="space-y-4 text-xs">
            <SafeImage src={selectedListing.coverImage} alt={selectedListing.name} className="w-full h-44 rounded-2xl object-cover" />
            <p className="text-sm font-bold text-[#1E2A5E]">{selectedListing.tagline}</p>
            <p className="text-[#5B6280]">{selectedListing.address}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setListings((prev) => prev.map((x) => (x.id === selectedListing.id ? { ...x, status: 'approved', isVerified: true } : x)));
                  setSelectedListing(null);
                  addToast('Listing approved', undefined, 'success');
                }}
              >
                Approve &amp; Verify
              </Button>
              <Button size="sm" variant="secondary" onClick={() => navigate(`/listings/${selectedListing.id}`)}>
                <Eye className="w-3.5 h-3.5" /> Open Live
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* INVOICE MODAL */}
      <Modal open={Boolean(invoiceId)} onClose={() => setInvoiceId(null)} title="Tax Invoice Preview">
        {(() => {
          const pay = payments.find((p) => p.id === invoiceId);
          if (!pay) return null;
          return (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-1.5">
                <p className="text-base font-display font-bold text-[#1E2A5E]">{pay.invoiceNo}</p>
                <p><strong>Billed to:</strong> {pay.vendorName}</p>
                <p><strong>Plan:</strong> {pay.planName} ({pay.billingCycle})</p>
                <p><strong>Date:</strong> {pay.date} · <strong>Method:</strong> {pay.method}</p>
                <p className="text-lg font-mono-num font-bold text-[#3E9B6B] pt-2">Total: {formatINR(pay.amount)}</p>
              </div>
              <Button variant="primary" size="sm" onClick={() => { addToast('Invoice PDF downloaded', pay.invoiceNo, 'success'); setInvoiceId(null); }}>
                <Download className="w-4 h-4" /> Download Invoice PDF
              </Button>
            </div>
          );
        })()}
      </Modal>
    </DashboardLayout>
  );
}
