import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Bookmark,
  Briefcase,
  CalendarHeart,
  Camera,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  ExternalLink,
  Flag,
  Globe,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Send,
  Share2,
  ShoppingBag,
  Star,
  ThumbsUp,
  Upload,
  Wifi,
} from 'lucide-react';
import { Instagram, Linkedin } from '../../components/ui/SocialIcons';
import { useApp } from '../../context/AppContext';
import type { JobItem, ProductItem } from '../../data/types';
import { formatINR } from '../../utils/bizpotRules';
import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Input,
  Rating,
  Textarea,
} from '../../components/ui/Primitives';
import {
  EmptyState,
  LockBlurOverlay,
  LottieSticker,
  Modal,
  SafeImage,
  Tabs,
} from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';
import {
  BackgroundParticles,
  FloatingGradientOrbs,
  SectionGlow,
} from '../../components/motion/BackgroundSystem';

export function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    listings,
    categories,
    services,
    jobs,
    events,
    products,
    reviews,
    bookmarks,
    toggleBookmark,
    recordListingView,
    capabilities,
    interestedEventIds,
    toggleInterestedEvent,
    helpfulReviewIds,
    toggleHelpfulReview,
    submitInquiry,
    submitReview,
    submitJobApplication,
    userProfile,
    addToast,
  } = useApp();

  const listing = listings.find((l) => l.id === id) || listings[0];
  const category = categories.find((c) => c.id === listing.categoryId);

  useEffect(() => {
    if (listing?.id) recordListingView(listing.id);
  }, [listing?.id, recordListingView]);

  const [activeTab, setActiveTab] = useState<'profile' | 'services' | 'jobs' | 'events' | 'store' | 'reviews'>('profile');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Incorrect working hours or contact info');

  // Inquiry state
  const [inqName, setInqName] = useState(`${userProfile.firstName} ${userProfile.lastName}`);
  const [inqPhone, setInqPhone] = useState(userProfile.phone);
  const [inqMessage, setInqMessage] = useState('');
  const [inqSuccess, setInqSuccess] = useState(false);

  // Service / Product inquiry modal
  const [itemInquiryModal, setItemInquiryModal] = useState<{
    type: 'service' | 'product';
    title: string;
  } | null>(null);
  const [itemInqMsg, setItemInqMsg] = useState('');

  // Job detail & apply modal
  const [activeJob, setActiveJob] = useState<JobItem | null>(null);
  const [applyJob, setApplyJob] = useState<JobItem | null>(null);
  const [resumeFile, setResumeFile] = useState('Aarav_Kulkarni_Resume_2026.pdf');
  const [coverNote, setCoverNote] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  // Product detail modal
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [prodImgIdx, setProdImgIdx] = useState(0);

  // Review filter & form
  const [reviewFilter, setReviewFilter] = useState<number>(0);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revText, setRevText] = useState('');
  const [revPhotoAdded, setRevPhotoAdded] = useState(false);

  const listingServices = useMemo(() => services.filter((s) => s.listingId === listing.id), [listing.id, services]);
  const listingJobs = useMemo(() => jobs.filter((j) => j.listingId === listing.id), [jobs, listing.id]);
  const listingEvents = useMemo(() => events.filter((e) => e.listingId === listing.id), [events, listing.id]);
  const listingProducts = useMemo(() => products.filter((p) => p.listingId === listing.id), [listing.id, products]);
  const listingReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.listingId === listing.id && r.status !== 'hidden')
        .filter((r) => (reviewFilter === 0 ? true : r.rating === reviewFilter)),
    [listing.id, reviewFilter, reviews]
  );
  const allListingReviews = useMemo(
    () => reviews.filter((r) => r.listingId === listing.id && r.status !== 'hidden'),
    [listing.id, reviews]
  );
  const similarListings = useMemo(
    () =>
      listings
        .filter((l) => l.id !== listing.id && (l.categoryId === listing.categoryId || l.city === listing.city))
        .slice(0, 3),
    [listing.categoryId, listing.city, listing.id, listings]
  );

  const isBookmarked = bookmarks.includes(listing.id);

  const handleBrochureClick = () => {
    if (!capabilities.isAuthenticated) {
      addToast('Sign in required', 'Sign in to download vendor brochures.', 'warning');
      navigate('/signin');
      return;
    }
    if (!capabilities.canDownloadBrochure) {
      addToast('Upgrade required', 'Brochure downloads are locked for vendors without an active plan.', 'warning');
      navigate('/vendor/subscription');
      return;
    }
    addToast('Brochure downloaded', listing.brochureTitle || 'Business Brochure.pdf', 'success');
  };

  const handleSendProfileInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capabilities.canSendInquiry) {
      navigate('/signin');
      return;
    }
    if (!inqName.trim() || !inqPhone.trim() || !inqMessage.trim()) {
      addToast('Please fill all inquiry fields', undefined, 'warning');
      return;
    }
    submitInquiry({
      listingId: listing.id,
      subject: `Direct inquiry to ${listing.name}`,
      type: 'business',
      customerName: inqName.trim(),
      customerPhone: inqPhone.trim(),
      message: inqMessage.trim(),
    });
    setInqMessage('');
    setInqSuccess(true);
    setTimeout(() => setInqSuccess(false), 3200);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capabilities.canWriteReview) {
      navigate('/signin');
      return;
    }
    if (!revTitle.trim() || !revText.trim()) {
      addToast('Add a title and review comment', undefined, 'warning');
      return;
    }
    submitReview({
      listingId: listing.id,
      rating: revRating,
      title: revTitle.trim(),
      text: revText.trim(),
      photos: revPhotoAdded ? [listing.coverImage] : undefined,
    });
    setRevTitle('');
    setRevText('');
    setRevPhotoAdded(false);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyJob) return;
    if (!capabilities.canApplyForJob) {
      navigate('/signin');
      return;
    }
    if (!coverNote.trim()) {
      addToast('Please add a short cover note', undefined, 'warning');
      return;
    }
    submitJobApplication({
      jobId: applyJob.id,
      applicantName: `${userProfile.firstName} ${userProfile.lastName}`,
      applicantEmail: userProfile.email,
      applicantPhone: userProfile.phone,
      resumeName: resumeFile,
      coverNote: coverNote.trim(),
    });
    setApplySuccess(true);
    setCoverNote('');
    setTimeout(() => {
      setApplySuccess(false);
      setApplyJob(null);
    }, 1800);
  };

  return (
    <div className="relative bg-[#FFF9F0] pb-16 overflow-x-clip">
      {/* Subtle Ambient Background Motion */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0" aria-hidden="true">
        <FloatingGradientOrbs tone="warm" />
        <BackgroundParticles variant="warm" count={6} />
      </div>

      {/* FULL-WIDTH HERO COVER + FLOATING PROFILE CARD */}
      <section className="relative z-10">
        <div className="relative h-72 sm:h-96 lg:h-[430px] w-full overflow-hidden">
          <SafeImage
            src={listing.coverImage}
            alt={listing.name}
            className="w-full h-full object-cover bp-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#172D68]/35 via-transparent to-[#F47721]/15" />
          {/* Smooth Bottom Spread into #FFF9F0 Background */}
          <div className="absolute inset-x-0 bottom-0 h-40 sm:h-52 bg-gradient-to-t from-[#FFF9F0] via-[#FFF9F0]/78 to-transparent" />

          {/* Top Bar: Breadcrumb + Floating Rating & Gallery Pills */}
          <div className="absolute top-5 left-0 right-0 max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-block rounded-full bg-white/92 backdrop-blur-md px-4 py-1.5 shadow-[0_8px_22px_rgba(23,45,104,0.16)] border border-white/80">
              <Breadcrumb
                items={[
                  { label: 'Home', to: '/' },
                  { label: 'Listings', to: '/listings' },
                  { label: listing.name },
                ]}
              />
            </div>

            <div className="hidden sm:flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#172D68]/80 backdrop-blur-md text-white px-3.5 py-1.5 text-xs font-display font-bold border border-white/20 shadow-md">
                <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
                <span>{listing.rating.toFixed(1)}</span>
                <span className="text-white/75 font-normal">({listing.reviewCount} reviews)</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/92 hover:bg-white text-[#172D68] px-3.5 py-1.5 text-xs font-display font-bold shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#F47721]" />
                <span>Gallery ({listing.gallery.length + 1})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Floating Elevated 3D Profile Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[1380px] mx-auto px-4 sm:px-6 -mt-28 relative z-10"
        >
          <div className="relative overflow-hidden bg-white/96 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_24px_64px_rgba(23,45,104,0.12)] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <SectionGlow color="orange" position="right" className="opacity-35" />
            <div className="relative z-10 flex items-start sm:items-center gap-4 sm:gap-5">
              <div
                style={{ backgroundColor: listing.logoColor }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-[22px] text-white font-display font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-[0_14px_30px_rgba(23,45,104,0.22)] ring-4 ring-white"
              >
                {listing.logoText}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={listing.isOpenNow ? 'success' : 'danger'}>
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${
                        listing.isOpenNow ? 'bg-[#3E9B6B] animate-pulse' : 'bg-[#C9423B]'
                      }`}
                    />
                    {listing.isOpenNow ? 'Open now' : 'Closed'}
                  </Badge>
                  {listing.isVerified && (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </Badge>
                  )}
                  {listing.isPremium && (
                    <Badge variant="gold">
                      <Crown className="w-3.5 h-3.5" /> Premium
                    </Badge>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0DF] text-[11px] font-bold text-[#F47721]">
                    {category?.name}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-[#172D68] tracking-tight">
                  {listing.name}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#5B6280]">
                  <Rating value={listing.rating} count={listing.reviewCount} size="md" />
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-[#F47721]" />
                    {listing.area}, {listing.city}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Est. {listing.establishedYear}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <Button
                variant={isBookmarked ? 'primary' : 'secondary'}
                size="sm"
                className="rounded-full bp-btn-sheen"
                onClick={() => toggleBookmark(listing.id)}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full"
                onClick={() => setShareOpen(true)}
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full"
                onClick={handleBrochureClick}
              >
                {capabilities.canDownloadBrochure ? <Download className="w-4 h-4 text-[#F47721]" /> : <Lock className="w-4 h-4 text-[#5B6280]" />}
                <span>Brochure</span>
              </Button>
              <Button
                variant="navy"
                size="sm"
                className="rounded-full bp-btn-sheen"
                onClick={() => {
                  if (!capabilities.canViewContactDetails) {
                    addToast('Sign in to contact vendor', 'Guests see blurred contact details.', 'info');
                    navigate('/signin');
                    return;
                  }
                  setActiveTab('profile');
                  document.getElementById('send-inquiry-card')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Phone className="w-4 h-4" />
                <span>Contact</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="rounded-full bp-btn-sheen shadow-[0_8px_20px_rgba(244,119,33,0.28)]"
                onClick={() => {
                  if (!capabilities.canViewContactDetails) {
                    addToast('Sign in to chat on WhatsApp', undefined, 'info');
                    navigate('/signin');
                    return;
                  }
                  addToast('Opening WhatsApp chat', `${listing.name} (${listing.whatsapp})`, 'success');
                }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* STICKY TABS */}
      <div className="sticky top-16 md:top-[74px] z-30 bg-[#FFFCF7]/92 backdrop-blur-xl shadow-[0_8px_26px_rgba(23,45,104,0.05)] mt-6">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3">
          <Tabs
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as typeof activeTab)}
            tabs={[
              { id: 'profile', label: 'Profile' },
              { id: 'services', label: 'Services', count: listingServices.length },
              { id: 'jobs', label: 'Jobs', count: listingJobs.length },
              { id: 'events', label: 'Events', count: listingEvents.length },
              { id: 'store', label: 'Store', count: listingProducts.length },
              { id: 'reviews', label: 'Reviews', count: allListingReviews.length },
            ]}
          />
        </div>
      </div>

      {/* TAB PANELS */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 pt-8"
      >
        {/* ================= PROFILE TAB ================= */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* About */}
              <div className="bp-card rounded-[24px] p-6 sm:p-7">
                <h2 className="text-xl font-display font-bold text-[#1E2A5E]">About {listing.name}</h2>
                <p className="mt-3 text-sm text-[#5B6280] leading-relaxed">{listing.about}</p>
                <p className="mt-3 text-sm text-[#5B6280] leading-relaxed">{listing.tagline}</p>

                {/* Amenities */}
                <div className="mt-6 pt-5 border-t border-[#EBE4DA]">
                  <h3 className="text-xs font-display font-bold text-[#1E2A5E] mb-3">Amenities &amp; Highlights</h3>
                  <div className="flex flex-wrap gap-2">
                    {listing.amenities.map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF3E6] text-xs font-semibold text-[#1E2A5E]"
                      >
                        <Wifi className="w-3.5 h-3.5 text-[#E2682B]" />
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gallery (Lightbox + Thumbnails + Video preview) */}
              <div className="bp-card rounded-[24px] p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-display font-bold text-[#1E2A5E]">Photo &amp; Video Gallery</h2>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
                  >
                    Open lightbox ({listing.gallery.length + 1})
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {listing.gallery.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => {
                        setGalleryIdx(i);
                        setLightboxOpen(true);
                      }}
                      className="relative aspect-[4/3] rounded-2xl overflow-hidden group cursor-pointer"
                    >
                      <SafeImage
                        src={img}
                        alt={`${listing.name} gallery ${i + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryIdx(listing.gallery.length);
                      setLightboxOpen(true);
                    }}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#1E2A5E] text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer group"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#E2682B] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                    <span className="text-[11px] font-semibold">Watch Tour</span>
                  </button>
                </div>
              </div>

              {/* Contact Details Block (LOGIN GATED — Blurred for guests) */}
              <div className="bp-card rounded-[24px] p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-display font-bold text-[#1E2A5E]">Contact Details &amp; Location</h2>
                  {!capabilities.canViewContactDetails && <Badge variant="orange">Sign in required</Badge>}
                </div>

                <LockBlurOverlay
                  locked={!capabilities.canViewContactDetails}
                  title="Sign in to view contact details"
                  description="Protect local businesses from spam. Sign in as a User or switch the Demo Panel to view phone, WhatsApp, email, website, and address."
                  ctaLabel="Sign in to unlock"
                  onCta={() => navigate('/signin')}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start gap-3">
                      <Phone className="w-4 h-4 text-[#E2682B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B6280]">Phone</p>
                        <p className="text-sm font-mono-num font-bold text-[#1E2A5E]">{listing.phone}</p>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start gap-3">
                      <MessageCircle className="w-4 h-4 text-[#3E9B6B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B6280]">WhatsApp</p>
                        <p className="text-sm font-mono-num font-bold text-[#1E2A5E]">{listing.whatsapp}</p>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start gap-3">
                      <Mail className="w-4 h-4 text-[#1E2A5E] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B6280]">Email</p>
                        <p className="text-sm font-semibold text-[#1E2A5E] break-all">{listing.email}</p>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start gap-3">
                      <Globe className="w-4 h-4 text-[#E2682B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B6280]">Website</p>
                        <a
                          href={listing.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-[#E2682B] hover:underline inline-flex items-center gap-1"
                        >
                          {listing.website.replace('https://', '')}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#E2682B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B6280]">Full Address</p>
                        <p className="text-sm font-medium text-[#1B2140]">{listing.address}</p>
                      </div>
                    </div>
                  </div>
                  {/* Embedded Map Card */}
                  <div className="mt-4 h-44 rounded-2xl bg-gradient-to-br from-[#FFF3E6] to-[#EEF0FB] border border-[#EBE4DA] relative overflow-hidden flex items-center justify-center">
                    <div className="text-center">
                      <span className="inline-flex w-10 h-10 rounded-full bg-[#E2682B] text-white items-center justify-center shadow-lg">
                        <MapPin className="w-5 h-5" />
                      </span>
                      <p className="mt-2 text-xs font-display font-bold text-[#1E2A5E]">
                        {listing.area}, {listing.city}
                      </p>
                      <p className="text-[11px] text-[#5B6280]">{listing.distanceKm} km from city center</p>
                    </div>
                  </div>
                </LockBlurOverlay>
              </div>
            </div>

            {/* Right Sidebar: Working Hours + Send Inquiry + Socials + Report */}
            <div className="lg:col-span-4 space-y-6">
              {/* Working Hours */}
              <div className="bp-card rounded-[24px] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-display font-bold text-[#1E2A5E] inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#E2682B]" />
                    Working Hours
                  </h3>
                  <Badge variant={listing.isOpenNow ? 'success' : 'danger'}>
                    {listing.isOpenNow ? 'Open now' : 'Closed'}
                  </Badge>
                </div>
                <ul className="space-y-2.5 text-xs">
                  {listing.workingHours.map((wh) => (
                    <li
                      key={wh.day}
                      className="flex items-center justify-between py-1 border-b border-[#EBE4DA]/60 last:border-none"
                    >
                      <span className="font-semibold text-[#1B2140]">{wh.day}</span>
                      {wh.closed ? (
                        <span className="font-bold text-[#C9423B]">Closed</span>
                      ) : (
                        <span className="text-[#5B6280] tabular-nums">
                          {wh.open} – {wh.close}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Send Inquiry Card (Login Gated) */}
              <div id="send-inquiry-card" className="bp-card rounded-[24px] p-6">
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">Send an Inquiry</h3>
                <p className="text-xs text-[#5B6280] mt-1 mb-4">
                  Ask about availability, custom pricing, or bookings directly.
                </p>

                {inqSuccess ? (
                  <div className="py-6 text-center">
                    <LottieSticker kind="success" loop={false} className="w-20 h-20 mx-auto" />
                    <p className="text-sm font-display font-bold text-[#3E9B6B] mt-2">Inquiry sent!</p>
                    <p className="text-xs text-[#5B6280] mt-1">Track vendor replies in your User Dashboard.</p>
                  </div>
                ) : (
                  <LockBlurOverlay
                    locked={!capabilities.canSendInquiry}
                    title="Sign in to send an inquiry"
                    description="Create a free user account or switch role in the Demo Panel to message this vendor directly."
                    ctaLabel="Sign in to inquire"
                    onCta={() => navigate('/signin')}
                  >
                    <form onSubmit={handleSendProfileInquiry} className="space-y-3.5">
                      <Input
                        label="Your name"
                        required
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                      />
                      <Input
                        label="Phone number"
                        required
                        value={inqPhone}
                        onChange={(e) => setInqPhone(e.target.value)}
                      />
                      <Textarea
                        label="Message"
                        required
                        value={inqMessage}
                        onChange={(e) => setInqMessage(e.target.value)}
                        placeholder={`Hi ${listing.name}, I would like to inquire about...`}
                      />
                      <Button type="submit" variant="primary" className="w-full">
                        <Send className="w-4 h-4" />
                        Send Inquiry
                      </Button>
                    </form>
                  </LockBlurOverlay>
                )}
              </div>

              {/* Social Links & Report */}
              <div className="bp-card rounded-[24px] p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <a
                    href={listing.socials.instagram || '#'}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={listing.socials.linkedin || '#'}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="w-9 h-9 rounded-xl bg-[#EEF0FB] text-[#1E2A5E] flex items-center justify-center"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6280] hover:text-[#C9423B] cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Report listing
                </button>
              </div>
            </div>

            {/* Similar Listings */}
            {similarListings.length > 0 && (
              <div className="lg:col-span-12 pt-8 border-t border-[#EBE4DA]">
                <h2 className="text-xl font-display font-bold text-[#1E2A5E] mb-5">Similar Neighborhood Listings</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {similarListings.map((sim) => (
                    <ListingCard key={sim.id} listing={sim} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= SERVICES TAB ================= */}
        {activeTab === 'services' && (
          <div>
            {listingServices.length === 0 ? (
              <EmptyState
                title="No services listed yet"
                description="Send a general inquiry from the Profile tab to ask about custom services."
                actionLabel="Go to Profile"
                onAction={() => setActiveTab('profile')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listingServices.map((srv) => (
                  <article key={srv.id} className="bp-card bp-card-hover rounded-[22px] overflow-hidden flex flex-col justify-between">
                    <div>
                      <SafeImage src={srv.image} alt={srv.title} className="w-full h-44 object-cover" />
                      <div className="p-5">
                        <div className="flex items-center justify-between text-xs text-[#5B6280]">
                          <span className="font-semibold text-[#E2682B]">{srv.category}</span>
                          <span>{srv.duration}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-display font-bold text-[#1E2A5E]">{srv.title}</h3>
                        <p className="mt-2 text-xs text-[#5B6280] leading-relaxed">{srv.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-3 border-t border-[#EBE4DA] flex items-center justify-between">
                      <span className="text-lg font-mono-num font-bold text-[#1E2A5E]">
                        {formatINR(srv.price)}
                      </span>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          if (!capabilities.canSendInquiry) {
                            addToast('Sign in required', 'Sign in to inquire about services.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setItemInquiryModal({ type: 'service', title: srv.title });
                        }}
                      >
                        Enquire
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= JOBS TAB ================= */}
        {activeTab === 'jobs' && (
          <div>
            {listingJobs.length === 0 ? (
              <EmptyState
                title="No open roles right now"
                description="Explore all open neighborhood jobs across BizPot."
                actionLabel="Browse all jobs"
                onAction={() => navigate('/jobs')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {listingJobs.map((job) => (
                  <article key={job.id} className="bp-card rounded-[22px] p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="navy">{job.type}</Badge>
                        <span className="text-xs text-[#5B6280] tabular-nums">Posted {job.postedDate}</span>
                      </div>
                      <h3 className="mt-2.5 text-lg font-display font-bold text-[#1E2A5E]">{job.title}</h3>
                      <p className="mt-1 text-xs text-[#5B6280]">
                        {job.location} · {job.experience} experience
                      </p>
                      <p className="mt-3 text-xs text-[#5B6280] leading-relaxed">{job.description}</p>
                      <p className="mt-3 text-sm font-mono-num font-bold text-[#3E9B6B]">
                        {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)} / month
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 pt-3 border-t border-[#EBE4DA]">
                      <Button variant="secondary" size="sm" onClick={() => setActiveJob(job)}>
                        View details
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          if (!capabilities.canApplyForJob) {
                            addToast('Sign in to apply', 'Please sign in as a User to submit your resume.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setApplyJob(job);
                        }}
                      >
                        <Briefcase className="w-4 h-4" />
                        Apply now
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= EVENTS TAB ================= */}
        {activeTab === 'events' && (
          <div>
            {listingEvents.length === 0 ? (
              <EmptyState
                title="No scheduled events"
                description="Check out all local workshops, bazaars, and acoustic evenings happening near you."
                actionLabel="Explore Events"
                onAction={() => navigate('/events')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {listingEvents.map((ev) => {
                  const interested = interestedEventIds.includes(ev.id);
                  return (
                    <article key={ev.id} className="bp-card rounded-[24px] overflow-hidden flex flex-col sm:flex-row">
                      <div className="sm:w-48 h-44 sm:h-auto relative shrink-0">
                        <SafeImage src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                        <div className="absolute top-3 left-3 rounded-xl bg-white/95 px-3 py-1.5 text-center shadow">
                          <p className="text-[10px] font-bold text-[#E2682B] uppercase">{ev.date.slice(5, 7)}/26</p>
                          <p className="text-lg font-display font-extrabold text-[#1E2A5E] leading-none">{ev.date.slice(8, 10)}</p>
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E2682B]">{ev.category} · {ev.time}</p>
                          <h3 className="mt-1 text-base font-display font-bold text-[#1E2A5E]">{ev.title}</h3>
                          <p className="mt-1 text-xs text-[#5B6280]">{ev.venue}</p>
                          <p className="mt-2 text-xs text-[#5B6280] line-clamp-2">{ev.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-[#EBE4DA]">
                          <span className="text-xs font-bold text-[#3E9B6B] tabular-nums">
                            {ev.price === 0 ? 'Free Entry' : formatINR(ev.price)} · {ev.interestedCount} going
                          </span>
                          <Button
                            size="sm"
                            variant={interested ? 'primary' : 'secondary'}
                            onClick={() => toggleInterestedEvent(ev.id)}
                          >
                            <Heart className={`w-3.5 h-3.5 ${interested ? 'fill-current' : ''}`} />
                            {interested ? 'Interested' : 'Interested?'}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= STORE TAB ================= */}
        {activeTab === 'store' && (
          <div>
            {listingProducts.length === 0 ? (
              <EmptyState
                title="No store products listed"
                description="Discover artisan products from other verified neighborhood makers."
                actionLabel="Browse Products"
                onAction={() => navigate('/products')}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listingProducts.map((prd) => (
                  <article key={prd.id} className="bp-card bp-card-hover rounded-[22px] overflow-hidden flex flex-col justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProduct(prd);
                          setProdImgIdx(0);
                        }}
                        className="relative w-full aspect-[4/3] overflow-hidden block cursor-pointer"
                      >
                        <SafeImage src={prd.images[0]} alt={prd.title} className="w-full h-full object-cover" />
                        <span className="absolute top-3 left-3 rounded-lg bg-[#E2682B] text-white text-[11px] font-bold px-2.5 py-1">
                          {prd.discountPercent}% OFF
                        </span>
                      </button>
                      <div className="p-5">
                        <p className="text-xs text-[#5B6280]">{prd.category}</p>
                        <h3 className="mt-1 text-base font-display font-bold text-[#1E2A5E]">{prd.title}</h3>
                        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                          <span className="text-lg font-mono-num font-bold text-[#1E2A5E]">{formatINR(prd.price)}</span>
                          <span className="text-xs line-through text-[#8E94AC]">{formatINR(prd.originalPrice)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="px-5 pb-5 flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => {
                          setActiveProduct(prd);
                          setProdImgIdx(0);
                        }}
                      >
                        Quick view
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        className="flex-1"
                        onClick={() => {
                          if (!capabilities.canSendInquiry) {
                            addToast('Sign in required', 'Sign in to send product inquiries.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setItemInquiryModal({ type: 'product', title: prd.title });
                        }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Send inquiry
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= REVIEWS TAB (ALL REVIEWS VISIBLE TO EVERYONE) ================= */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Rating Summary + Write a Review (Login Gated) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bp-card rounded-[24px] p-6">
                <p className="text-xs font-semibold text-[#E2682B]">Open community ratings</p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-4xl font-display font-extrabold text-[#1E2A5E] tabular-nums">
                    {listing.rating.toFixed(1)}
                  </span>
                  <div>
                    <Rating value={listing.rating} size="md" />
                    <p className="text-xs text-[#5B6280] mt-0.5 tabular-nums">
                      Based on {allListingReviews.length} customer reviews
                    </p>
                  </div>
                </div>

                {/* Rating Distribution Bars */}
                <div className="mt-5 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = allListingReviews.filter((r) => r.rating === star).length;
                    const pct = allListingReviews.length ? Math.round((count / allListingReviews.length) * 100) : 0;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewFilter(reviewFilter === star ? 0 : star)}
                        className="w-full flex items-center gap-2.5 text-xs cursor-pointer group"
                      >
                        <span className="w-8 text-left font-semibold text-[#1E2A5E] tabular-nums">{star} ★</span>
                        <div className="flex-1 h-2.5 rounded-full bg-[#FFF3E6] overflow-hidden">
                          <div style={{ width: `${pct}%` }} className="h-full rounded-full bg-[#F2B33D]" />
                        </div>
                        <span className="w-8 text-right text-[#5B6280] tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Write a Review Form (Login Gated) */}
              <div className="bp-card rounded-[24px] p-6">
                <h3 className="text-base font-display font-bold text-[#1E2A5E] mb-3">Write a Review</h3>
                <LockBlurOverlay
                  locked={!capabilities.canWriteReview}
                  title="Sign in to write a review"
                  description="Everyone can read all reviews. Sign in to share your own rating, story, and photos."
                  ctaLabel="Sign in to review"
                  onCta={() => navigate('/signin')}
                >
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-[#1B2140] mb-1.5">Your rating</p>
                      <Rating value={revRating} interactive onChange={setRevRating} size="lg" />
                    </div>
                    <Input
                      label="Review headline"
                      required
                      value={revTitle}
                      onChange={(e) => setRevTitle(e.target.value)}
                      placeholder="Summarize your visit"
                    />
                    <Textarea
                      label="Your experience"
                      required
                      value={revText}
                      onChange={(e) => setRevText(e.target.value)}
                      placeholder="What stood out? Share helpful tips for neighbors..."
                    />
                    <button
                      type="button"
                      onClick={() => setRevPhotoAdded((v) => !v)}
                      className={`w-full py-2.5 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                        revPhotoAdded
                          ? 'bg-[#ECF8F1] border-[#3E9B6B] text-[#26734B]'
                          : 'bg-[#FFFBF6] border-[#D8CBB8] text-[#5B6280]'
                      }`}
                    >
                      <Upload className="w-4 h-4" />
                      {revPhotoAdded ? '1 photo attached (click to remove)' : 'Attach visit photo (optional)'}
                    </button>
                    <Button type="submit" variant="primary" className="w-full">
                      Publish Review
                    </Button>
                  </form>
                </LockBlurOverlay>
              </div>
            </div>

            {/* Right: ALL Customer Reviews List (Visible to Guests & Logged-in users) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                  Customer Reviews ({listingReviews.length})
                </h2>
                <div className="flex items-center gap-1.5">
                  {[0, 5, 4].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setReviewFilter(f)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        reviewFilter === f
                          ? 'bg-[#1E2A5E] text-white'
                          : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
                      }`}
                    >
                      {f === 0 ? 'All stars' : `${f} stars`}
                    </button>
                  ))}
                </div>
              </div>

              {listingReviews.length === 0 ? (
                <EmptyState
                  title="No reviews match this filter"
                  description="Clear the star filter to view all customer feedback."
                  actionLabel="Show all reviews"
                  onAction={() => setReviewFilter(0)}
                />
              ) : (
                listingReviews.map((rev) => {
                  const voted = helpfulReviewIds.includes(rev.id);
                  return (
                    <article key={rev.id} className="bp-card rounded-[22px] p-6 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Avatar initials={rev.userAvatar} size="md" color="#1E2A5E" />
                          <div>
                            <p className="text-sm font-display font-bold text-[#1E2A5E]">{rev.userName}</p>
                            <p className="text-xs text-[#5B6280] tabular-nums">{rev.date}</p>
                          </div>
                        </div>
                        <Rating value={rev.rating} size="sm" />
                      </div>
                      <h3 className="text-base font-display font-bold text-[#1B2140]">{rev.title}</h3>
                      <p className="text-sm text-[#5B6280] leading-relaxed">{rev.text}</p>
                      {rev.photos && rev.photos.length > 0 && (
                        <div className="flex gap-2 pt-1">
                          {rev.photos.map((p, idx) => (
                            <SafeImage key={idx} src={p} alt="Review attachment" className="w-24 h-20 rounded-xl object-cover" />
                          ))}
                        </div>
                      )}
                      {rev.vendorReply && (
                        <div className="rounded-2xl bg-[#FFF3E6]/70 border border-[#EBE4DA] p-4 mt-2">
                          <p className="text-xs font-bold text-[#1E2A5E]">
                            Response from {listing.name} · <span className="font-normal text-[#5B6280]">{rev.vendorReply.date}</span>
                          </p>
                          <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">{rev.vendorReply.text}</p>
                        </div>
                      )}
                      <div className="pt-2 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => toggleHelpfulReview(rev.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                            voted
                              ? 'bg-[#EEF0FB] border-[#1E2A5E]/30 text-[#1E2A5E]'
                              : 'bg-white border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E]'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Helpful ({rev.helpfulCount})</span>
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </motion.div>

      {/* LIGHTBOX MODAL */}
      <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)} title={`${listing.name} Gallery`} maxWidth="max-w-3xl">
        <div className="space-y-4">
          {galleryIdx >= listing.gallery.length ? (
            <div className="aspect-video rounded-2xl bg-[#1E2A5E] text-white flex flex-col items-center justify-center p-8 text-center">
              <Play className="w-12 h-12 text-[#F2B33D] mb-3" />
              <p className="font-display font-bold text-lg">{listing.name} — Neighborhood Walkthrough</p>
              <p className="text-xs text-white/75 mt-1">Interactive video preview ready for Phase 2 media streaming.</p>
            </div>
          ) : (
            <SafeImage
              src={listing.gallery[galleryIdx]}
              alt={listing.name}
              className="w-full max-h-[420px] rounded-2xl object-cover"
            />
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {listing.gallery.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setGalleryIdx(i)}
                className={`w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer ${
                  galleryIdx === i ? 'border-[#E2682B]' : 'border-transparent'
                }`}
              >
                <SafeImage src={img} alt="Thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* SHARE MODAL */}
      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title={`Share ${listing.name}`}>
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-white border border-[#EBE4DA] flex items-center justify-between gap-2">
            <span className="text-xs text-[#5B6280] truncate">{window.location.href}</span>
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                addToast('Link copied!', 'Share with friends and neighbors.', 'success');
              }}
            >
              Copy link
            </Button>
          </div>
        </div>
      </Modal>

      {/* REPORT MODAL */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report an issue with this listing">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setReportOpen(false);
            addToast('Report submitted', 'Our moderation team will review within 24 hours.', 'info');
          }}
          className="space-y-4"
        >
          <Textarea
            label="What needs attention?"
            required
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Submit report</Button>
          </div>
        </form>
      </Modal>

      {/* SERVICE / PRODUCT INQUIRY MODAL */}
      <Modal
        open={Boolean(itemInquiryModal)}
        onClose={() => setItemInquiryModal(null)}
        title={`Inquire about ${itemInquiryModal?.title || ''}`}
        subtitle={`Direct inquiry to ${listing.name}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!itemInquiryModal || !itemInqMsg.trim()) return;
            submitInquiry({
              listingId: listing.id,
              subject: itemInquiryModal.title,
              type: itemInquiryModal.type,
              customerName: `${userProfile.firstName} ${userProfile.lastName}`,
              customerPhone: userProfile.phone,
              message: itemInqMsg.trim(),
            });
            setItemInqMsg('');
            setItemInquiryModal(null);
          }}
          className="space-y-4"
        >
          <Textarea
            label="Your inquiry details"
            required
            value={itemInqMsg}
            onChange={(e) => setItemInqMsg(e.target.value)}
            placeholder="Share preferred date, quantity, or questions..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setItemInquiryModal(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Send Inquiry</Button>
          </div>
        </form>
      </Modal>

      {/* JOB DETAIL MODAL */}
      <Modal open={Boolean(activeJob)} onClose={() => setActiveJob(null)} title={activeJob?.title || ''}>
        {activeJob && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <Badge variant="navy">{activeJob.type}</Badge>
              <Badge variant="success">{formatINR(activeJob.salaryMin)} – {formatINR(activeJob.salaryMax)}/mo</Badge>
              <Badge variant="neutral">{activeJob.experience}</Badge>
            </div>
            <p className="text-[#5B6280] leading-relaxed">{activeJob.description}</p>
            <div>
              <p className="text-xs font-bold text-[#1E2A5E] mb-2">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {activeJob.skills.map((s) => (
                  <Badge key={s} variant="orange">{s}</Badge>
                ))}
              </div>
            </div>
            <div className="pt-3 flex justify-end">
              <Button
                variant="primary"
                onClick={() => {
                  const j = activeJob;
                  setActiveJob(null);
                  if (!capabilities.canApplyForJob) {
                    navigate('/signin');
                    return;
                  }
                  setApplyJob(j);
                }}
              >
                Apply for this role
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* JOB APPLY MODAL */}
      <Modal open={Boolean(applyJob)} onClose={() => setApplyJob(null)} title={`Apply: ${applyJob?.title || ''}`} subtitle={applyJob?.companyName}>
        {applySuccess ? (
          <div className="py-8 text-center">
            <LottieSticker kind="success" loop={false} className="w-24 h-24 mx-auto" />
            <h3 className="text-lg font-display font-bold text-[#3E9B6B] mt-2">Application Submitted!</h3>
            <p className="text-xs text-[#5B6280] mt-1">Track your interview timeline in your User Dashboard.</p>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <Input
              label="Resume PDF filename"
              value={resumeFile}
              onChange={(e) => setResumeFile(e.target.value)}
              hint="Mock resume upload for Phase 1 UI"
              required
            />
            <Textarea
              label="Cover note"
              required
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly share your relevant experience and availability..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setApplyJob(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Submit Application</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* PRODUCT DETAIL MODAL WITH CAROUSEL */}
      <Modal open={Boolean(activeProduct)} onClose={() => setActiveProduct(null)} title={activeProduct?.title || ''} maxWidth="max-w-2xl">
        {activeProduct && (
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <SafeImage
                src={activeProduct.images[prodImgIdx] || activeProduct.images[0]}
                alt={activeProduct.title}
                className="w-full aspect-square rounded-2xl object-cover"
              />
              <div className="flex gap-2">
                {activeProduct.images.map((im, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setProdImgIdx(idx)}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer ${
                      prodImgIdx === idx ? 'border-[#E2682B]' : 'border-transparent'
                    }`}
                  >
                    <SafeImage src={im} alt="Product view" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-between gap-4">
              <div>
                <Badge variant="orange">{activeProduct.discountPercent}% OFF</Badge>
                <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-mono-num font-bold text-[#1E2A5E]">
                    {formatINR(activeProduct.price)}
                  </span>
                  <span className="text-sm line-through text-[#8E94AC]">
                    {formatINR(activeProduct.originalPrice)}
                  </span>
                </div>
                <p className="mt-3 text-xs text-[#5B6280] leading-relaxed">{activeProduct.description}</p>
                <p className="mt-3 text-xs font-semibold text-[#3E9B6B]">
                  {activeProduct.inStock ? 'In stock for local pickup & delivery' : 'Currently out of stock'}
                </p>
              </div>
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  const title = activeProduct.title;
                  setActiveProduct(null);
                  if (!capabilities.canSendInquiry) {
                    navigate('/signin');
                    return;
                  }
                  setItemInquiryModal({ type: 'product', title });
                }}
              >
                Send Product Inquiry
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
