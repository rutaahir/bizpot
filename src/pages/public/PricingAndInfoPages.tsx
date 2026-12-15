import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  Handshake,
  Headphones,
  Mail,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  User,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiPost } from '../../api/client';
import type { CmsPageContent } from '../../data/types';
import { formatINR } from '../../utils/bizpotRules';
import { Badge, Breadcrumb, Button, Input, Select, Textarea, Toggle } from '../../components/ui/Primitives';
import { EmptyState, LottieSticker } from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';
import { Tilt3DCard } from '../../components/motion/MotionPrimitives';

// =========================================================================
// 8. PUBLIC PRICING PAGE (Monthly / Quarterly / Half-Yearly / Yearly)
// =========================================================================
export function PricingPage() {
  const { plans, faqs } = useApp();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState<'monthly' | 'quarterly' | 'halfYearly' | 'yearly'>('yearly');

  const activePlans = plans.filter((p) => p.status === 'active');

  const cycleLabel = {
    monthly: '/ month',
    quarterly: '/ quarter',
    halfYearly: '/ 6 months',
    yearly: '/ year',
  }[cycle];

  return (
    <div className="pb-16">
      <section className="bp-mesh-bg border-b border-[#EBE4DA]">
        <div className="w-[95%] mx-auto py-12 text-center">
          <Badge variant="orange">Save up to 77% on Yearly Plans</Badge>
          <h1 className="mt-3 text-3xl sm:text-5xl font-display font-extrabold text-[#1E2A5E]">
            Simple, transparent vendor pricing
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5B6280] max-w-2xl mx-auto">
            Start listing for free, then unlock full customer inquiries, resume downloads, verified trust badges, and featured placement as you grow.
          </p>

          {/* Billing Cycle Segmented Control */}
          <div className="mt-7 inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-white border border-[#EBE4DA] shadow-sm">
            {[
              { id: 'monthly' as const, label: 'Monthly' },
              { id: 'quarterly' as const, label: 'Quarterly' },
              { id: 'halfYearly' as const, label: 'Half-Yearly' },
              { id: 'yearly' as const, label: 'Yearly · Best Value' },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCycle(c.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${cycle === c.id ? 'bg-[#1E2A5E] text-white shadow-sm' : 'text-[#5B6280] hover:text-[#1E2A5E]'
                  }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="w-[95%] mx-auto py-12">
        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activePlans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-[26px] p-7 bg-white flex flex-col justify-between ${plan.isPopular ? 'bp-gradient-border shadow-xl' : 'border border-[#EBE4DA] shadow-sm'
                }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-display font-bold text-[#1E2A5E]">{plan.name}</h2>
                  {plan.isPopular && <Badge variant="orange">Popular</Badge>}
                </div>
                <p className="mt-2 text-xs text-[#5B6280] leading-relaxed">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-4xl font-display font-extrabold text-[#1E2A5E]">
                    {formatINR(plan.pricing[cycle])}
                  </span>
                  <span className="text-xs text-[#5B6280]">{cycleLabel}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#3E9B6B]">
                  Includes {plan.trialDays}-day free trial · Cancel anytime
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-[#1B2140]">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> {plan.limits.products} Store Products</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> {plan.limits.services} Listed Services</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> {plan.limits.jobs} Job Posts &amp; {plan.limits.events} Events</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> {plan.limits.galleryImages} Gallery Images</li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${plan.features.inquiryDetails ? 'text-[#3E9B6B]' : 'text-[#D8CBB8]'}`} />
                    Full Customer Inquiry &amp; Contact Details
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 ${plan.features.premiumPlacement ? 'text-[#3E9B6B]' : 'text-[#D8CBB8]'}`} />
                    {plan.features.premiumPlacement ? 'Premium Homepage & Top Search Placement' : 'Standard Local Search Ranking'}
                  </li>
                </ul>
              </div>
              <Button
                variant={plan.isPopular ? 'primary' : 'navy'}
                className="w-full mt-7"
                onClick={() => navigate('/vendor/subscription')}
              >
                Get started with {plan.name}
              </Button>
            </div>
          ))}
        </div>

        {/* Feature Comparison Matrix */}
        <div className="mt-14 bp-card rounded-[26px] overflow-hidden">
          <div className="p-6 border-b border-[#EBE4DA]">
            <h2 className="text-xl font-display font-bold text-[#1E2A5E]">Full Feature Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-xs font-display font-bold text-[#1E2A5E]">
                  <th className="py-3.5 px-5">Feature / Limit</th>
                  {activePlans.map((p) => (
                    <th key={p.id} className="py-3.5 px-5 text-center">{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA] text-xs">
                {[
                  { label: 'Products limit', render: (p: typeof activePlans[0]) => String(p.limits.products) },
                  { label: 'Services limit', render: (p: typeof activePlans[0]) => String(p.limits.services) },
                  { label: 'Events limit', render: (p: typeof activePlans[0]) => String(p.limits.events) },
                  { label: 'Jobs limit', render: (p: typeof activePlans[0]) => String(p.limits.jobs) },
                  { label: 'Gallery images', render: (p: typeof activePlans[0]) => String(p.limits.galleryImages) },
                  { label: 'Brochure download access', bool: (p: typeof activePlans[0]) => p.features.brochureDownload },
                  { label: 'Full inquiry details', bool: (p: typeof activePlans[0]) => p.features.inquiryDetails },
                  { label: 'Job application resumes', bool: (p: typeof activePlans[0]) => p.features.jobApplicationDetails },
                  { label: 'Review replies & management', bool: (p: typeof activePlans[0]) => p.features.reviewManagement },
                  { label: 'Verified trust badge', bool: (p: typeof activePlans[0]) => p.features.verifiedBadge },
                  { label: 'Premium featured placement', bool: (p: typeof activePlans[0]) => p.features.premiumPlacement },
                  { label: 'Analytics & Insights', bool: (p: typeof activePlans[0]) => p.features.analyticsAccess },
                  { label: 'Priority support', bool: (p: typeof activePlans[0]) => p.features.prioritySupport },
                ].map((row) => (
                  <tr key={row.label} className="hover:bg-[#FFFBF6]">
                    <td className="py-3.5 px-5 font-semibold text-[#1B2140]">{row.label}</td>
                    {activePlans.map((p) => (
                      <td key={p.id} className="py-3.5 px-5 text-center tabular-nums">
                        {row.render ? (
                          <span className="font-bold text-[#1E2A5E]">{row.render(p)}</span>
                        ) : row.bool && row.bool(p) ? (
                          <Check className="w-4 h-4 text-[#3E9B6B] mx-auto" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#D8CBB8] mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pricing FAQ */}
        <div className="mt-14 max-w-3xl mx-auto space-y-3">
          <h2 className="text-2xl font-display font-bold text-[#1E2A5E] text-center mb-6">Billing &amp; Plan FAQs</h2>
          {faqs.filter((f) => f.category === 'Plans & Billing' || f.category === 'Vendors').map((f) => (
            <div key={f.id} className="bp-card rounded-2xl p-5">
              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{f.question}</h3>
              <p className="mt-1.5 text-xs text-[#5B6280] leading-relaxed">{f.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// 9. ADD LISTING LANDING PAGE
// =========================================================================
export function AddListingPage() {
  const navigate = useNavigate();
  return (
    <div className="pb-16">
      <section className="bp-mesh-bg border-b border-[#EBE4DA]">
        <div className="w-[95%] mx-auto py-14 text-center">
          <Badge variant="orange">Zero Setup Fee</Badge>
          <h1 className="mt-3 text-3xl sm:text-5xl font-display font-extrabold text-[#1E2A5E] max-w-3xl mx-auto">
            Put your business on India&apos;s warmest neighborhood map
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5B6280] max-w-2xl mx-auto">
            Publish your business profile, service menu, online store, open roles, and local events — and convert local discovery into loyal customers.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/register?type=vendor')}>
              <Store className="w-4 h-4" />
              <span>Register as a Vendor</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/pricing')}>
              Compare Vendor Plans
            </Button>
          </div>
        </div>
      </section>

      <section className="w-[95%] mx-auto py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Sparkles, title: 'All-in-one digital storefront', desc: 'Showcase gallery photos, video walkthroughs, working hours, amenities, brochure PDF, services, and products.' },
            { icon: ShieldCheck, title: 'Verified neighborhood credibility', desc: 'Earn the green Verified checkmark and collect authentic community reviews with your direct owner replies.' },
            { icon: Crown, title: 'Hire locally & host events', desc: 'Post jobs to attract nearby talent and promote workshops or seasonal pop-ups to residents.' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="bp-card rounded-[24px] p-7">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-display font-bold text-[#1E2A5E]">{b.title}</h2>
                <p className="mt-2 text-sm text-[#5B6280] leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// 10. BOOKMARKS, RECENTLY VIEWED & SAVED ALERTS PAGES
// =========================================================================
export function BookmarksPage() {
  const { bookmarks, listings, capabilities } = useApp();
  const navigate = useNavigate();
  const saved = bookmarks.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return (
    <div className="w-[95%] mx-auto py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Bookmarks' }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-[#1E2A5E]">Bookmarked Listings ({saved.length})</h1>
          <p className="text-sm text-[#5B6280] mt-1">
            {capabilities.canSyncBookmarks
              ? 'Synced across your BizPot account.'
              : 'Sign in to sync your saved places across all your devices.'}
          </p>
        </div>
        {!capabilities.canSyncBookmarks && (
          <Button variant="primary" size="sm" onClick={() => navigate('/signin')}>
            Sign in to sync
          </Button>
        )}
      </div>

      {saved.length === 0 ? (
        <EmptyState
          title="No bookmarks yet"
          description="Tap the bookmark icon on any listing to save your favorite neighborhood spots."
          actionLabel="Explore Listings"
          onAction={() => navigate('/listings')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
        </div>
      )}
    </div>
  );
}

export function RecentlyViewedPage() {
  const { recentlyViewed, listings } = useApp();
  const navigate = useNavigate();
  const items = recentlyViewed.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return (
    <div className="w-[95%] mx-auto py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Recently Viewed' }]} />
      <h1 className="mt-4 text-3xl font-display font-extrabold text-[#1E2A5E] mb-8">
        Recently Viewed ({items.length})
      </h1>
      {items.length === 0 ? (
        <EmptyState title="Your browsing history is clear" description="Explore listings and they will show up here." actionLabel="Browse Listings" onAction={() => navigate('/listings')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
        </div>
      )}
    </div>
  );
}

export function SavedAlertsPage() {
  const { savedAlerts, toggleSavedAlert, deleteSavedAlert } = useApp();
  const navigate = useNavigate();

  return (
    <div className="w-[95%] mx-auto py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Saved Search Alerts' }]} />
      <div className="mt-4 flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-[#1E2A5E]">Saved Search Alerts</h1>
          <p className="text-sm text-[#5B6280] mt-1">Manage instant, daily, and weekly neighborhood discovery alerts.</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate('/listings')}>
          Create new alert
        </Button>
      </div>

      {savedAlerts.length === 0 ? (
        <EmptyState title="No saved alerts" description="Save any search on the Listings page to get notified when new vendors match." actionLabel="Go to Listings" onAction={() => navigate('/listings')} />
      ) : (
        <div className="space-y-4">
          {savedAlerts.map((al) => (
            <div key={al.id} className="bp-card rounded-[22px] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-display font-bold text-[#1E2A5E]">{al.name}</h2>
                  <p className="text-xs text-[#5B6280] mt-0.5">
                    {al.city} · {al.category} · {al.frequency} · Created {al.createdDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Toggle checked={al.active} onChange={() => toggleSavedAlert(al.id)} />
                <button
                  type="button"
                  onClick={() => deleteSavedAlert(al.id)}
                  aria-label={`Delete alert ${al.name}`}
                  className="p-2 rounded-xl text-[#5B6280] hover:text-[#C9423B] hover:bg-[#FDECEC] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 11. CONTACT PAGE (Exact Ahmedabad Address + Priority + Lottie Success)
// =========================================================================
export function ContactPage() {
  const { addToast, siteSettings, refreshBootstrap } = useApp();
  const supportEmail = siteSettings.support_email || 'support@bizpot.in';
  const supportPhone = siteSettings.support_phone || '+91 873 30 20 100';
  const officeAddress =
    siteSettings.office_address ||
    'Titanium Business Park, B-1003, Railway Underpass/Crossing, off Sarkhej-Gandhinagar Highway, near Makarba, Makarba, Ahmedabad, Gujarat 380051';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      addToast('Please fill all required fields', undefined, 'warning');
      return;
    }
    try {
      await apiPost('/cms/contact/', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: `[${priority}] ${subject.trim()}`,
        message: message.trim(),
      });
      await refreshBootstrap();
      setSent(true);
      addToast('Message received!', 'Saved to database — Super Admin & Support can view your inquiry.', 'success');
    } catch (err: any) {
      addToast('Could not send message', err?.message || 'Please try again.', 'error');
    }
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`;

  return (
    <div className="bg-[#FFFBF6] pb-14 overflow-x-clip">
      {/* ================================================================
          HERO SECTION — Left-Fading HD Support Rep + BizPot Flourish
      ================================================================ */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EFE5D8]">
        {/* Subtle Ambient Background Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-24 w-96 h-96 rounded-full bg-[#F58220]/10 blur-3xl animate-pulse"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-[#0F1B44]/[0.04] blur-3xl"
        />

        {/* Right-Aligned HD Hero Image with Smooth Left-Side Fade */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[49%] xl:w-[50%] pointer-events-none select-none overflow-hidden">
          <img
            src="/images/contact-hero-support.jpg"
            alt="BizPot Support Team — We're Here to Help"
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          {/* Smooth left-to-right fade into #FFFBF6 */}
          <div className="absolute inset-y-0 left-0 w-36 xl:w-44 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/80 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#FFFBF6]/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FFFBF6]/85 to-transparent" />
        </div>

        <div className="w-[95%] mx-auto pt-5 pb-8 sm:pt-7 sm:pb-10 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl xl:max-w-2xl"
          >
            <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />

            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.14]">
              Get in Touch with{' '}
              <span className="relative inline-block text-[#F06B22]">
                BizPot
                <svg
                  viewBox="0 0 150 14"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-3 text-[#F06B22]"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C38 2.5 96 1.5 147 8.5"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-3 text-sm sm:text-[15px] text-[#5B6280] max-w-lg leading-relaxed">
              Questions about listing your business, vendor subscriptions, or partnership inquiries? Our team in Ahmedabad is ready to help.
            </p>

            {/* Mobile/Tablet Hero Image Preview */}
            <div className="mt-5 lg:hidden relative rounded-2xl overflow-hidden border border-[#EFE5D8] shadow-sm h-48 sm:h-56">
              <img
                src="/images/contact-hero-support.jpg"
                alt="BizPot Support Team"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#FFFBF6]/80 to-transparent" />
            </div>

            {/* 3 Highlight Badges */}
            <div className="mt-6 pt-5 border-t border-[#EFE5D8]/90 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white border border-[#E6EAF5] shadow-sm text-[#0F1B44] flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4 text-[#F06B22]" />
                </span>
                <div>
                  <p className="text-xs font-display font-bold text-[#0F1B44]">Quick Support</p>
                  <p className="text-[11px] text-[#5B6280]">Within 24 Hours</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white border border-[#E6EAF5] shadow-sm text-[#0F1B44] flex items-center justify-center shrink-0">
                  <Handshake className="w-4 h-4 text-[#1E3A8A]" />
                </span>
                <div>
                  <p className="text-xs font-display font-bold text-[#0F1B44]">Partner With Us</p>
                  <p className="text-[11px] text-[#5B6280]">Grow Together</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white border border-[#E6EAF5] shadow-sm text-[#0F1B44] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#0F1B44]" />
                </span>
                <div>
                  <p className="text-xs font-display font-bold text-[#0F1B44]">Trusted Platform</p>
                  <p className="text-[11px] text-[#5B6280]">For Everyone</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          MAIN CONTACT FORM + INFO CARDS + MAP SECTION
      ================================================================ */}
      <section className="w-[95%] mx-auto pt-8 sm:pt-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* Left: Send us a message Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="lg:col-span-7"
          >
            <div className="relative bg-white rounded-[26px] border border-[#EFE5D8] shadow-[0_20px_50px_rgba(15,27,68,0.06)] p-6 sm:p-8 overflow-hidden">
              {/* Top-left subtle orange accent tab */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 w-24 h-1.5 bg-gradient-to-r from-[#FF8C3B] to-[#F06B22] rounded-br-full"
              />
              {/* Bottom-right subtle dot grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 w-28 h-20 opacity-35"
                style={{
                  backgroundImage: 'radial-gradient(#F58220 1.5px, transparent 1.5px)',
                  backgroundSize: '10px 10px',
                }}
              />

              {sent ? (
                <div className="py-10 text-center relative z-10">
                  <LottieSticker kind="success" loop={false} className="w-28 h-28 mx-auto" />
                  <h2 className="text-2xl font-display font-bold text-[#0F1B44] mt-2">
                    Thank you, {name}!
                  </h2>
                  <p className="text-sm text-[#5B6280] mt-2 max-w-md mx-auto">
                    Your message ({priority} priority) has been logged with {supportEmail}. Expect a reply within 4 business hours.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-6"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setPhone('');
                      setSubject('');
                      setMessage('');
                    }}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                  <div className="flex items-center gap-3.5 mb-5">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF8C3B] to-[#F06B22] text-white flex items-center justify-center shadow-[0_8px_18px_rgba(240,107,34,0.28)] shrink-0">
                      <Send className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-display font-extrabold text-[#0F1B44]">
                        Send us a message
                      </h2>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                        Name <span className="text-[#F06B22]">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                        Email <span className="text-[#F06B22]">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.in"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                        Phone (optional)
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98 xxx xxxxx"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                        Priority
                      </label>
                      <div className="relative">
                        <Zap className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={priority}
                          onChange={(e) => setPriority(e.target.value)}
                          className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] appearance-none focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all"
                        >
                          <option value="Low">Low – General Question</option>
                          <option value="Normal">Normal – Standard Support</option>
                          <option value="High">High – Vendor Account / Billing</option>
                          <option value="Urgent">Urgent – Listing Moderation</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#7D859E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                      Subject <span className="text-[#F06B22]">*</span>
                    </label>
                    <div className="relative">
                      <Tag className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="How can we help?"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B44] mb-1.5">
                      Message <span className="text-[#F06B22]">*</span>
                    </label>
                    <div className="relative">
                      <MessageSquare className="w-4 h-4 text-[#7D859E] absolute left-3.5 top-3.5 pointer-events-none" />
                      <textarea
                        required
                        rows={4}
                        maxLength={1000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share details so we can help faster..."
                        className="w-full pl-10 pr-4 py-3 pb-7 text-sm rounded-xl border border-[#E5DEC9] bg-[#FFFDF9] text-[#0F1B44] placeholder:text-[#9AA1B6] focus:outline-none focus:ring-2 focus:ring-[#F06B22]/25 focus:border-[#F06B22] transition-all resize-none"
                      />
                      <span className="absolute bottom-2.5 right-3.5 text-[11px] font-medium text-[#8C93A8]">
                        {message.length}/1000
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="bp-btn-sheen inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF8B2D] to-[#F06B22] text-white font-display font-bold text-sm shadow-[0_12px_26px_rgba(240,107,34,0.32)] hover:shadow-[0_14px_30px_rgba(240,107,34,0.42)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Send Message
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>

          {/* Right: 3D Contact Info Cards + Interactive Map Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="lg:col-span-5 space-y-4"
          >
            {/* Email Card */}
            <Tilt3DCard className="rounded-[22px]">
              <a
                href={`mailto:${supportEmail}`}
                className="group bg-white rounded-[22px] border border-[#EFE5D8] shadow-[0_10px_30px_rgba(15,27,68,0.04)] hover:shadow-[0_16px_36px_rgba(240,107,34,0.12)] hover:border-[#F58220]/45 p-5 flex items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF8C3B] to-[#F06B22] text-white flex items-center justify-center shadow-[0_8px_18px_rgba(240,107,34,0.28)] shrink-0 group-hover:scale-105 transition-transform">
                    <Mail className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-display font-bold text-[#0F1B44]">Email</h3>
                    <p className="text-sm font-semibold text-[#1B2140] mt-0.5 truncate">{supportEmail}</p>
                    <p className="text-xs text-[#5B6280] truncate">{siteSettings.site_name || 'BizPot'} Support</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#F06B22] shrink-0 group-hover:translate-x-1 transition-transform" />
              </a>
            </Tilt3DCard>

            {/* Phone Card */}
            <Tilt3DCard className="rounded-[22px]">
              <a
                href={`tel:${supportPhone.replace(/[^+\d]/g, '')}`}
                className="group bg-white rounded-[22px] border border-[#EFE5D8] shadow-[0_10px_30px_rgba(15,27,68,0.04)] hover:shadow-[0_16px_36px_rgba(37,99,235,0.12)] hover:border-[#2563EB]/40 p-5 flex items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shadow-[0_8px_18px_rgba(37,99,235,0.28)] shrink-0 group-hover:scale-105 transition-transform">
                    <Phone className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-display font-bold text-[#0F1B44]">Phone</h3>
                    <p className="text-base font-mono-num font-extrabold text-[#0F1B44] mt-0.5">
                      {supportPhone}
                    </p>
                    <p className="text-xs text-[#5B6280]">Mon – Sat, 09:30 AM to 07:00 PM IST</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#F06B22] shrink-0 group-hover:translate-x-1 transition-transform" />
              </a>
            </Tilt3DCard>

            {/* Office Card */}
            <Tilt3DCard className="rounded-[22px]">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-[22px] border border-[#EFE5D8] shadow-[0_10px_30px_rgba(15,27,68,0.04)] hover:shadow-[0_16px_36px_rgba(240,107,34,0.12)] hover:border-[#F58220]/45 p-5 flex items-start justify-between gap-4 transition-all"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF8C3B] to-[#F06B22] text-white flex items-center justify-center shadow-[0_8px_18px_rgba(240,107,34,0.28)] shrink-0 group-hover:scale-105 transition-transform">
                    <Building2 className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-display font-bold text-[#0F1B44]">Office</h3>
                    <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">
                      {officeAddress}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#F06B22] shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
              </a>
            </Tilt3DCard>

            {/* Interactive Map Preview Card */}
            <Tilt3DCard className="rounded-[22px]">
              <div className="relative h-52 rounded-[22px] border border-[#EFE5D8] shadow-[0_12px_32px_rgba(15,27,68,0.06)] overflow-hidden bg-[#EEF2F7]">
                {/* Crisp Vector Street Map Pattern */}
                <svg
                  viewBox="0 0 460 220"
                  className="absolute inset-0 w-full h-full object-cover"
                  aria-hidden="true"
                >
                  <rect width="460" height="220" fill="#F1F4F8" />
                  {/* City Blocks */}
                  <rect x="20" y="18" width="90" height="55" rx="6" fill="#E5EAF1" />
                  <rect x="130" y="22" width="110" height="48" rx="6" fill="#E8EDF4" />
                  <rect x="260" y="15" width="95" height="60" rx="6" fill="#E4E9F0" />
                  <rect x="375" y="24" width="70" height="50" rx="6" fill="#E9EEF5" />
                  <rect x="25" y="100" width="80" height="80" rx="6" fill="#E6EBF2" />
                  <rect x="125" y="96" width="115" height="72" rx="6" fill="#E9EEF5" />
                  <rect x="262" y="98" width="105" height="78" rx="6" fill="#E5EAF1" />
                  <rect x="382" y="94" width="64" height="86" rx="6" fill="#E8EDF4" />
                  {/* Park Green Patch */}
                  <rect x="295" y="108" width="48" height="34" rx="8" fill="#DCECDD" />
                  {/* Roads & SG Highway */}
                  <path d="M0 84 L460 74" stroke="#FFFFFF" strokeWidth="11" />
                  <path d="M0 190 L460 174" stroke="#FFFFFF" strokeWidth="8" />
                  <path d="M115 0 L102 220" stroke="#FFFFFF" strokeWidth="9" />
                  <path d="M250 0 L242 220" stroke="#FFFFFF" strokeWidth="10" />
                  <path d="M366 0 L376 220" stroke="#FFFFFF" strokeWidth="7" />
                  <path d="M0 40 L260 220" stroke="#FFFFFF" strokeWidth="5" opacity="0.85" />
                  {/* Subtle Highway Highlight */}
                  <path d="M0 84 L460 74" stroke="#F8D7B8" strokeWidth="2.5" opacity="0.7" />
                </svg>

                {/* Floating Address Pill */}
                <div className="relative z-10 flex justify-center pt-3.5 px-4">
                  <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-sm border border-[#EFE5D8] rounded-2xl px-3.5 py-2 shadow-[0_8px_22px_rgba(15,27,68,0.1)]">
                    <span className="w-7 h-7 rounded-full bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-xs font-display font-bold text-[#0F1B44] leading-tight">
                        Titanium Business Park, B-1003
                      </p>
                      <p className="text-[11px] text-[#5B6280] leading-tight">
                        Ahmedabad, Gujarat 380051
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pulsing Orange Map Pin */}
                <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
                  <span className="absolute inset-0 rounded-full bg-[#F06B22]/30 animate-ping" />
                  <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#FF8C3B] to-[#F06B22] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(240,107,34,0.45)] border-2 border-white">
                    <MapPin className="w-5 h-5" />
                  </div>
                </div>

                {/* View on Map Button */}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bp-btn-sheen absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F1B44] hover:bg-[#192A63] text-white text-xs font-display font-bold shadow-[0_8px_18px_rgba(15,27,68,0.3)] hover:-translate-y-0.5 transition-all"
                >
                  View on Map
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// 12. STATIC CONTENT PAGES (About, Terms, Privacy, Cookie Policy with TOC) & FAQ & 404
// =========================================================================
export function StaticContentPage({ slug }: { slug: CmsPageContent['slug'] }) {
  const { cmsPages } = useApp();
  const page = cmsPages[slug];

  return (
    <div className="pb-16">
      <section className="bp-mesh-bg border-b border-[#EBE4DA]">
        <div className="w-[95%] mx-auto py-12">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: page.title }]} />
          <h1 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">{page.title}</h1>
          <p className="mt-2 text-sm sm:text-base text-[#5B6280] max-w-2xl">{page.subtitle}</p>
          <p className="mt-3 text-xs font-semibold text-[#E2682B]">Last updated: {page.updatedAt}</p>
        </div>
      </section>

      <section className="w-[95%] mx-auto py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Table of Contents */}
        <aside className="lg:col-span-4 bp-card rounded-[22px] p-5 lg:sticky lg:top-24">
          <p className="text-xs font-display font-bold text-[#1E2A5E] mb-3">On this page</p>
          <ul className="space-y-2 text-xs">
            {page.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-[#5B6280] hover:text-[#E2682B] font-medium transition-colors">
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Formatted Body */}
        <div className="lg:col-span-8 space-y-6">
          {page.sections.map((s) => (
            <article key={s.id} id={s.id} className="bp-card rounded-[24px] p-6 sm:p-7 scroll-mt-24">
              <h2 className="text-lg font-display font-bold text-[#1E2A5E]">{s.heading}</h2>
              <p className="mt-2.5 text-sm text-[#5B6280] leading-relaxed">{s.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function FaqPage() {
  const { faqs } = useApp();
  const [cat, setCat] = useState('All');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const visible = faqs.filter((f) => (cat === 'All' ? true : f.category === cat));

  return (
    <div className="w-[95%] mx-auto py-12">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Help & FAQ' }]} />
      <h1 className="mt-4 text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">Help Center &amp; FAQs</h1>
      <p className="mt-2 text-sm text-[#5B6280]">Plain-language answers for neighborhood members and local business owners.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {['All', 'General', 'Users', 'Vendors', 'Plans & Billing'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${cat === c ? 'bg-[#1E2A5E] text-white' : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
              }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {visible.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="bp-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : f.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <span className="text-[11px] font-semibold text-[#E2682B]">{f.category}</span>
                  <p className="text-sm font-display font-bold text-[#1E2A5E] mt-0.5">{f.question}</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-[#E2682B] transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="px-5 pb-4 pt-3 border-t border-[#EBE4DA]/70 text-sm text-[#5B6280] leading-relaxed">
                  {f.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="w-[95%] mx-auto py-20 text-center">
      <LottieSticker kind="empty" className="w-36 h-36 mx-auto" />
      <p className="text-xs font-bold text-[#E2682B] mt-2">404 · Page Not Found</p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">
        Looks like this street isn&apos;t on our map yet
      </h1>
      <p className="mt-3 text-sm text-[#5B6280]">
        Let&apos;s bring you back to your neighborhood directory.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Button variant="primary" onClick={() => navigate('/')}>Go Home</Button>
        <Button variant="secondary" onClick={() => navigate('/listings')}>Explore Listings</Button>
      </div>
    </div>
  );
}
