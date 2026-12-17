import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Bookmark,
  Briefcase,
  Calendar,
  CalendarHeart,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  CornerUpLeft,
  Crown,
  Download,
  ExternalLink,
  Flag,
  Globe,
  Headphones,
  Heart,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Navigation,
  Paperclip,
  PenLine,
  Phone,
  Play,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  ThumbsUp,
  Upload,
  Wifi,
} from 'lucide-react';
import { Instagram, Linkedin } from '../../components/ui/SocialIcons';
import { useApp } from '../../context/AppContext';
import { apiPost } from '../../api/client';
import type { JobItem, ProductItem } from '../../data/types';
import { formatINR, getCompanyPath, isPubliclyVisibleItem, slugifyCompanyName } from '../../utils/bizpotRules';
import { SocialShareBar } from '../../components/ui/SocialShareBar';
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

const REVIEW_EMOJIS = [
  { value: 5, emoji: '😍', label: 'Loved it' },
  { value: 4, emoji: '😎', label: 'Great' },
  { value: 3, emoji: '😊', label: 'Good' },
  { value: 2, emoji: '😮', label: 'Okay' },
  { value: 1, emoji: '😭', label: 'Poor' },
] as const;

const getReviewEmoji = (rating: number) => {
  const rounded = Math.min(5, Math.max(1, Math.round(rating || 5)));
  return REVIEW_EMOJIS.find((e) => e.value === rounded)?.emoji || '😍';
};

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.52-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.45-4.44 9.9-9.9 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function ListingDetailPage() {
  const { id, companySlug } = useParams();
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
    replyToReview,
    trackItemClick,
    submitJobApplication,
    userProfile,
    addToast,
    isBootstrapping,
  } = useApp();

  const paramKey = decodeURIComponent(companySlug || id || '').toLowerCase();
  const matchedListing = paramKey
    ? listings.find(
      (l) =>
        l.id.toLowerCase() === paramKey ||
        (l.slug || '').toLowerCase() === paramKey ||
        slugifyCompanyName(l.name) === paramKey
    )
    : undefined;
  const listing = matchedListing || listings[0];
  const listingId = listing?.id || '';
  const canonicalShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${getCompanyPath(listing)}`
      : getCompanyPath(listing);
  const listingCategoryId = listing?.categoryId || '';
  const listingCity = listing?.city || '';
  const category = categories.find((c) => c.id === listingCategoryId);

  useEffect(() => {
    if (listingId) recordListingView(listingId);
  }, [listingId, recordListingView]);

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
  const [resumeFile, setResumeFile] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [expYears, setExpYears] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [coverNote, setCoverNote] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);
  const [itemInqSuccess, setItemInqSuccess] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);

  // Product detail modal
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [prodImgIdx, setProdImgIdx] = useState(0);

  // Review filter & form
  const [reviewFilter, setReviewFilter] = useState<number>(0);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revText, setRevText] = useState('');
  const [revPhotoAdded, setRevPhotoAdded] = useState(false);
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const listingServices = useMemo(() => services.filter((s) => s.listingId === listingId && isPubliclyVisibleItem(s)), [listingId, services]);
  const listingJobs = useMemo(() => jobs.filter((j) => j.listingId === listingId && isPubliclyVisibleItem(j)), [jobs, listingId]);
  const listingEvents = useMemo(() => events.filter((e) => e.listingId === listingId && isPubliclyVisibleItem(e)), [events, listingId]);
  const listingProducts = useMemo(() => products.filter((p) => p.listingId === listingId && isPubliclyVisibleItem(p)), [listingId, products]);
  const listingReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.listingId === listingId && r.status !== 'hidden')
        .filter((r) => (reviewFilter === 0 ? true : r.rating === reviewFilter)),
    [listingId, reviewFilter, reviews]
  );
  const allListingReviews = useMemo(
    () => reviews.filter((r) => r.listingId === listingId && r.status !== 'hidden'),
    [listingId, reviews]
  );
  const similarListings = useMemo(
    () =>
      listings
        .filter((l) => l.id !== listingId && (l.categoryId === listingCategoryId || l.city === listingCity))
        .slice(0, 3),
    [listingCategoryId, listingCity, listingId, listings]
  );

  const isBookmarked = bookmarks.includes(listingId);

  if (isBootstrapping && !listing) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFF9F0] px-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#E2682B] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-[#1E2A5E] mt-4">Loading business details...</p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFF9F0] px-4 text-center">
        <EmptyState
          title="Business listing not found"
          description="This listing may have been removed or is no longer available."
          actionLabel="Browse all listings"
          onAction={() => navigate('/listings')}
        />
      </div>
    );
  }

  const handleBrochureClick = () => {
    if (!capabilities.isAuthenticated) {
      addToast('Sign in required', 'Please sign in to download this business brochure.', 'warning');
      navigate('/signin');
      return;
    }
    const rawBrochure = ((listing as unknown as { brochureUrl?: string }).brochureUrl || listing.brochureTitle || '').trim();
    if (!rawBrochure) {
      addToast('Brochure unavailable', 'This vendor has not uploaded a brochure yet.', 'info');
      return;
    }
    if (/^(https?:\/\/|\/media\/|data:)/i.test(rawBrochure)) {
      const link = document.createElement('a');
      link.href = rawBrochure;
      link.download = `${listing.name.replace(/\s+/g, '_')}_Brochure.pdf`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast('Downloading brochure', `${listing.name} Brochure`, 'success');
      return;
    }
    // Fallback: generate a downloadable business brochure file when vendor saved a brochure title
    const content = [
      `${listing.name} — Business Brochure`,
      `Title: ${rawBrochure}`,
      `Category: ${category?.name || 'Business'}`,
      `Location: ${listing.address || `${listing.area}, ${listing.city}`}`,
      `Phone: ${listing.phone || 'N/A'}`,
      `WhatsApp: ${listing.whatsapp || listing.phone || 'N/A'}`,
      `Email: ${listing.email || 'N/A'}`,
      `Website: ${listing.website || 'N/A'}`,
      '',
      `About:`,
      listing.about || listing.tagline || '',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${rawBrochure.replace(/\.[^/.]+$/, '').replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast('Brochure downloaded', rawBrochure, 'success');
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
    setTimeout(() => setInqSuccess(false), 8000);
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
    setRevSuccess(true);
    setTimeout(() => setRevSuccess(false), 8000);
  };

  const handleResumeUpload = async (file: File) => {
    setResumeUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      const res = await apiPost<{ url?: string }>('/media/', fd);
      setResumeFile(file.name);
      setResumeUrl(res?.url || '');
      addToast('Resume uploaded', file.name, 'success');
    } catch (err: any) {
      addToast('Failed to upload resume', err?.message || 'Please try again.', 'warning');
    } finally {
      setResumeUploading(false);
    }
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyJob) return;
    if (!capabilities.canApplyForJob) {
      navigate('/signin');
      return;
    }
    if (!resumeFile.trim()) {
      addToast('Please upload your resume (PDF/DOC)', undefined, 'warning');
      return;
    }
    if (!coverNote.trim()) {
      addToast('Please add a short cover note', undefined, 'warning');
      return;
    }
    const metaLines = [
      expYears.trim() ? `Experience: ${expYears.trim()}` : '',
      availability ? `Availability: ${availability}` : '',
      portfolioUrl.trim() ? `Portfolio / LinkedIn: ${portfolioUrl.trim()}` : '',
      resumeUrl ? `Resume File: ${resumeUrl}` : '',
    ].filter(Boolean);
    const finalCoverNote = metaLines.length
      ? `${metaLines.join(' | ')}\n\n${coverNote.trim()}`
      : coverNote.trim();

    submitJobApplication({
      jobId: applyJob.id,
      applicantName: `${userProfile.firstName} ${userProfile.lastName}`,
      applicantEmail: userProfile.email,
      applicantPhone: userProfile.phone,
      resumeName: resumeFile.trim(),
      coverNote: finalCoverNote,
    });
    setApplySuccess(true);
    setResumeFile('');
    setResumeUrl('');
    setExpYears('');
    setPortfolioUrl('');
    setAvailability('Immediate');
    setCoverNote('');
    setTimeout(() => {
      setApplySuccess(false);
      setApplyJob(null);
    }, 8000);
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
          <div className="absolute top-5 left-0 right-0 w-[95%] mx-auto flex flex-wrap items-center justify-between gap-3">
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
          className="w-[95%] mx-auto -mt-28 relative z-10"
        >
          <div className="relative overflow-hidden bg-white/96 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_24px_64px_rgba(23,45,104,0.12)] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <SectionGlow color="orange" position="right" className="opacity-35" />
            <div className="relative z-10 flex items-start sm:items-center gap-4 sm:gap-5">
              {listing.logoUrl ? (
                <img
                  src={listing.logoUrl}
                  alt={listing.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-[22px] object-cover shrink-0 shadow-[0_14px_30px_rgba(23,45,104,0.22)] ring-4 ring-white bg-white"
                />
              ) : (
                <div
                  style={{ backgroundColor: listing.logoColor }}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-[22px] text-white font-display font-extrabold text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-[0_14px_30px_rgba(23,45,104,0.22)] ring-4 ring-white"
                >
                  {listing.logoText}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={listing.isOpenNow ? 'success' : 'danger'}>
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${listing.isOpenNow ? 'bg-[#3E9B6B] animate-pulse' : 'bg-[#C9423B]'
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
                {capabilities.isAuthenticated ? <Download className="w-4 h-4 text-[#F47721]" /> : <Lock className="w-4 h-4 text-[#5B6280]" />}
                <span>Brochure</span>
              </Button>
              <button
                type="button"
                title={`Call ${listing.name}`}
                aria-label={`Call ${listing.name}`}
                className="w-8 h-8 rounded-full bg-[#1E2A5E] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
                onClick={() => {
                  if (!capabilities.isAuthenticated) {
                    addToast('Sign in required', 'Please sign in to view contact details or call this business.', 'info');
                    navigate('/signin');
                    return;
                  }
                  const phoneRaw = (listing.phone || '').trim();
                  const hasPhoneDigits = /\d{6,}/.test(phoneRaw);
                  if (hasPhoneDigits) {
                    window.location.href = `tel:${phoneRaw.replace(/\s+/g, '')}`;
                    addToast('Dialing business', `${listing.name} (${phoneRaw})`, 'success');
                  } else {
                    addToast('Contact details unlocked', 'View phone, email & address below.', 'info');
                  }
                  setActiveTab('profile');
                  setTimeout(() => {
                    document.getElementById('contact-location-card')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
                </svg>
              </button>
              <SocialShareBar listing={listing} shareUrl={canonicalShareUrl} shareTitle={`${listing.name} on BizPot`} compact />
            </div>
          </div>
        </motion.div>
      </section>

      {/* STICKY AESTHETIC TAB BAR */}
      <div className="sticky top-16 md:top-[74px] z-30 bg-[#FFFCF7]/90 backdrop-blur-xl border-y border-[#EBE4DA]/70 shadow-[0_6px_24px_rgba(23,45,104,0.04)] mt-6">
        <div className="w-[95%] mx-auto py-2.5 flex justify-center sm:justify-start">
          <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-2xl bg-[#FFF6EC]/90 border border-[#EBE4DA] shadow-2xs">
            {[
              { id: 'profile', label: 'Profile', icon: Sparkles },
              { id: 'services', label: 'Services', icon: Layers, count: listingServices.length },
              { id: 'jobs', label: 'Jobs', icon: Briefcase, count: listingJobs.length },
              { id: 'events', label: 'Events', icon: CalendarHeart, count: listingEvents.length },
              { id: 'store', label: 'Store', icon: Store, count: listingProducts.length },
              { id: 'reviews', label: 'Reviews', icon: MessageSquare, count: allListingReviews.length },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`relative shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${isActive ? 'text-white' : 'text-[#5B6280] hover:text-[#1E2A5E]'
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="listing-tab-active-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#1E2A5E] to-[#2B3B7E] shadow-[0_4px_12px_rgba(30,42,94,0.22)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#F2B33D]' : 'text-[#E2682B]'}`} />
                    <span>{t.label}</span>
                    {t.count !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none ${isActive ? 'bg-white/20 text-white' : 'bg-white text-[#1E2A5E] border border-[#EBE4DA]'
                          }`}
                      >
                        {t.count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB PANELS */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-[95%] mx-auto pt-8"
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

              {/* Gallery (Lightbox + Thumbnails + Optional Video preview) */}
              {(() => {
                const hasVideo = Boolean(listing.videoUrl && listing.videoUrl.trim());
                const totalMedia = listing.gallery.length + (hasVideo ? 1 : 0);
                return (
                  <div className="bp-card rounded-[24px] p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                          <Camera className="w-4 h-4" />
                        </span>
                        <div>
                          <h2 className="text-xl font-display font-bold text-[#1E2A5E]">
                            {hasVideo ? 'Photo & Video Gallery' : 'Photo Gallery'}
                          </h2>
                          <p className="text-xs text-[#5B6280]">
                            Click any image to view in full-screen gallery
                          </p>
                        </div>
                      </div>
                      {totalMedia > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryIdx(0);
                            setLightboxOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF3E6] text-xs font-semibold text-[#E2682B] hover:bg-[#E2682B] hover:text-white transition-colors cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          View all ({totalMedia})
                        </button>
                      )}
                    </div>

                    {totalMedia === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#EBE4DA] bg-[#FFFBF6] py-10 text-center">
                        <Camera className="w-8 h-8 text-[#D8CBB8] mx-auto mb-2" />
                        <p className="text-xs font-semibold text-[#5B6280]">No gallery photos uploaded yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {listing.gallery.map((img, i) => (
                          <motion.button
                            key={`${img}-${i}`}
                            type="button"
                            whileHover={{ y: -3 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => {
                              setGalleryIdx(i);
                              setLightboxOpen(true);
                            }}
                            className="relative aspect-[4/3] rounded-2xl overflow-hidden group cursor-pointer border border-[#EBE4DA] bg-white shadow-xs hover:shadow-lg hover:border-[#E2682B]/50 transition-all"
                          >
                            <SafeImage
                              src={img}
                              alt={`${listing.name} gallery ${i + 1}`}
                              className="w-full h-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E2A5E]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2.5">
                              <span className="text-[10px] font-bold text-white bg-[#1E2A5E]/80 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                                Photo {i + 1}
                              </span>
                              <span className="text-[10px] font-bold text-white bg-[#E2682B] px-2 py-0.5 rounded-full">
                                Expand
                              </span>
                            </div>
                          </motion.button>
                        ))}
                        {hasVideo && (
                          <motion.button
                            type="button"
                            whileHover={{ y: -3 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => {
                              setGalleryIdx(listing.gallery.length);
                              setLightboxOpen(true);
                            }}
                            className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-[#1E2A5E] to-[#2B3B7E] text-white flex flex-col items-center justify-center gap-2 cursor-pointer group shadow-sm hover:shadow-lg transition-all"
                          >
                            <span className="w-11 h-11 rounded-full bg-[#E2682B] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </span>
                            <span className="text-xs font-semibold">Watch Video Tour</span>
                          </motion.button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Contact Details & Location (Exact SaaS Card) */}
              <div id="contact-location-card" className="rounded-[26px] bg-white border border-[#EBE4DA] shadow-[0_14px_38px_rgba(11,31,82,0.08)] overflow-hidden">
                {/* Navy Hero Banner */}
                <div className="relative bg-gradient-to-r from-[#0B1F52] via-[#132C6E] to-[#1E3B8A] px-6 py-7 text-white overflow-hidden">
                  {listing.coverImage && (
                    <SafeImage
                      src={listing.coverImage}
                      alt={listing.name}
                      className="pointer-events-none absolute right-0 top-0 h-full w-1/2 object-cover opacity-20 mix-blend-luminosity"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1F52] via-[#0B1F52]/85 to-transparent" />
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F47721] to-[#E2682B] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(244,119,33,0.45)] shrink-0">
                        <Headphones className="w-6 h-6" />
                      </span>
                      <div>
                        <h2 className="text-xl font-display font-bold text-white">Get in Touch</h2>
                        <p className="text-xs text-white/80 mt-0.5">We&apos;re here to help you</p>
                      </div>
                    </div>
                    {!capabilities.canViewContactDetails && (
                      <Badge variant="orange">Sign in required</Badge>
                    )}
                  </div>
                </div>

                {/* Overlapping White Card Body */}
                <div className="-mt-4 relative z-10 rounded-t-[24px] bg-white p-5 sm:p-6">
                  <LockBlurOverlay
                    locked={!capabilities.canViewContactDetails}
                    title="Sign in to view contact details"
                    description="Protect local businesses from spam. Sign in as a User or switch the Demo Panel to view phone, WhatsApp, email, website, and address."
                    ctaLabel="Sign in to unlock"
                    onCta={() => navigate('/signin')}
                  >
                    {(() => {
                      const coordsObj = listing.coords as unknown as { lat?: number; lng?: number } | undefined;
                      const hasCoords = Boolean(coordsObj?.lat && coordsObj?.lng);
                      const mapQuery = encodeURIComponent(
                        [listing.name, listing.address, listing.area, listing.city, 'India'].filter(Boolean).join(', ')
                      );
                      const mapEmbedUrl = hasCoords
                        ? `https://maps.google.com/maps?q=${coordsObj?.lat},${coordsObj?.lng}&z=15&output=embed`
                        : `https://maps.google.com/maps?q=${mapQuery}&z=14&output=embed`;
                      const directionsUrl = hasCoords
                        ? `https://www.google.com/maps/search/?api=1&query=${coordsObj?.lat},${coordsObj?.lng}`
                        : `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
                      const firstOpenHour = listing.workingHours?.find((w) => !w.closed);
                      const hoursTimeLabel = firstOpenHour ? `${firstOpenHour.open} – ${firstOpenHour.close}` : '9AM – 7PM';

                      return (
                        <div className="space-y-4">
                          {/* 3-Column Contact Summary Strip */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE4DA] text-center py-2">
                            <div className="px-3 py-2 flex flex-col items-center">
                              <span className="w-8 h-8 rounded-full bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center mb-2">
                                <Phone className="w-4 h-4" />
                              </span>
                              <a
                                href={listing.phone ? `tel:${listing.phone.replace(/\s+/g, '')}` : undefined}
                                className="text-xs sm:text-sm font-display font-bold text-[#1E2A5E] hover:text-[#E2682B] truncate max-w-full"
                              >
                                {listing.phone || 'Not provided'}
                              </a>
                              <p className="text-[11px] text-[#5B6280] mt-0.5">Call Us</p>
                            </div>

                            <div className="px-3 py-2 flex flex-col items-center">
                              <span className="w-8 h-8 rounded-full bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center mb-2">
                                <Mail className="w-4 h-4" />
                              </span>
                              <a
                                href={listing.email ? `mailto:${listing.email}` : undefined}
                                className="text-xs sm:text-sm font-display font-bold text-[#1E2A5E] hover:text-[#E2682B] truncate max-w-full"
                              >
                                {listing.email || 'Not provided'}
                              </a>
                              <p className="text-[11px] text-[#5B6280] mt-0.5">Email Us</p>
                            </div>

                            <div className="px-3 py-2 flex flex-col items-center">
                              <span className="w-8 h-8 rounded-full bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center mb-2">
                                <Clock className="w-4 h-4" />
                              </span>
                              <p className="text-xs sm:text-sm font-display font-bold text-[#1E2A5E]">
                                Mon – Sat
                              </p>
                              <p className="text-[11px] text-[#5B6280] mt-0.5 tabular-nums">{hoursTimeLabel}</p>
                            </div>
                          </div>

                          {/* Secondary Quick Links (WhatsApp & Website) */}
                          {(listing.whatsapp || listing.website) && (
                            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                              {listing.whatsapp && /\d{7,}/.test(listing.whatsapp.replace(/[^0-9]/g, '')) && (
                                <a
                                  href={`https://wa.me/${listing.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${listing.name}, I found you on BizPot!`)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#3E9B6B]/25 text-xs font-semibold text-[#128C7E] hover:bg-[#25D366] hover:text-white transition-colors"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5" />
                                  <span>WhatsApp Chat</span>
                                </a>
                              )}
                              {listing.website && (
                                <a
                                  href={listing.website.startsWith('http') ? listing.website : `https://${listing.website}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F7F8FC] border border-[#E6E9F4] text-xs font-semibold text-[#1E2A5E] hover:border-[#E2682B]/40 transition-colors"
                                >
                                  <Globe className="w-3.5 h-3.5 text-[#E2682B]" />
                                  <span>{listing.website.replace(/^https?:\/\//, '')}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          )}

                          {/* Our Location Card */}
                          <div className="rounded-2xl bg-[#FFFDF9] border border-[#EBE4DA] p-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-10 h-10 rounded-full bg-[#FFF0E6] text-[#E2682B] flex items-center justify-center shrink-0">
                                <MapPin className="w-5 h-5" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-display font-bold text-[#1E2A5E]">Our Location</p>
                                <p className="text-xs text-[#5B6280] mt-0.5">
                                  {listing.address || `${listing.area}, ${listing.city}`}
                                </p>
                              </div>
                            </div>
                            <a
                              href={directionsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1F52] hover:bg-[#E2682B] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
                            >
                              <span>View on Map</span>
                              <span>→</span>
                            </a>
                          </div>

                          {/* Interactive Map Preview */}
                          <div className="rounded-2xl overflow-hidden border border-[#EBE4DA] h-48 relative bg-[#EEF0FB]">
                            <iframe
                              title={`${listing.name} location map`}
                              src={mapEmbedUrl}
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                              className="w-full h-full border-0"
                            />
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                              <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-xs border border-[#EBE4DA] shadow-lg">
                                <MapPin className="w-4 h-4 text-[#E2682B] shrink-0" />
                                <span className="text-xs font-display font-bold text-[#1E2A5E]">
                                  {listing.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </LockBlurOverlay>
                </div>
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
                  {(listing.workingHours && listing.workingHours.length > 0
                    ? listing.workingHours
                    : [
                      { day: 'Monday', open: '09:00 AM', close: '09:00 PM', closed: false },
                      { day: 'Tuesday', open: '09:00 AM', close: '09:00 PM', closed: false },
                      { day: 'Wednesday', open: '09:00 AM', close: '09:00 PM', closed: false },
                      { day: 'Thursday', open: '09:00 AM', close: '09:00 PM', closed: false },
                      { day: 'Friday', open: '09:00 AM', close: '09:00 PM', closed: false },
                      { day: 'Saturday', open: '10:00 AM', close: '10:00 PM', closed: false },
                      { day: 'Sunday', open: '10:00 AM', close: '08:00 PM', closed: false },
                    ]
                  ).map((wh) => (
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
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-6 px-4 text-center rounded-2xl bg-[#ECFDF5] border border-[#3E9B6B]/25"
                  >
                    <LottieSticker kind="success" loop={false} className="w-20 h-20 mx-auto" />
                    <span className="inline-flex items-center gap-1.5 mt-3 px-2.5 py-0.5 rounded-full bg-[#3E9B6B]/15 text-[#236B46] text-[10px] font-bold uppercase tracking-wider">
                      Inquiry Sent
                    </span>
                    <p className="text-sm font-display font-bold text-[#1E2A5E] mt-2">
                      Your inquiry has been sent to {listing.name}!
                    </p>
                    <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">
                      We&apos;ve notified the business. Track vendor replies anytime in your User Dashboard.
                    </p>
                    <button
                      type="button"
                      onClick={() => setInqSuccess(false)}
                      className="mt-3 text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
                    >
                      Send another inquiry
                    </button>
                  </motion.div>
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
                {listingServices.map((srv, idx) => (
                  <motion.article
                    key={srv.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    whileHover={{ y: -4 }}
                    onClick={() => trackItemClick('services', srv.id)}
                    className="bp-card rounded-[24px] overflow-hidden flex flex-col justify-between border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:shadow-xl transition-all group"
                  >
                    <div>
                      <div className="relative h-48 overflow-hidden bg-[#FFF8EE]">
                        <SafeImage
                          src={srv.image}
                          alt={srv.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1E2A5E]/55 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-bold text-[#E2682B] shadow-xs">
                            {srv.category}
                          </span>
                          {srv.duration && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E2A5E]/85 text-white text-[11px] font-semibold backdrop-blur-xs">
                              <Clock className="w-3 h-3 text-[#F2B33D]" />
                              {srv.duration}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="text-lg font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors">
                          {srv.title}
                        </h3>
                        <p className="mt-2 text-xs text-[#5B6280] leading-relaxed line-clamp-3">{srv.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-3.5 border-t border-[#EBE4DA]/80 bg-[#FFFDF9] flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8E94AC]">Starting at</p>
                        <span className="text-lg font-mono-num font-extrabold text-[#1E2A5E]">
                          {formatINR(srv.price)}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="primary"
                        className="rounded-xl bp-btn-sheen shadow-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackItemClick('services', srv.id);
                          if (!capabilities.canSendInquiry) {
                            addToast('Sign in required', 'Sign in to inquire about services.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setItemInquiryModal({ type: 'service', title: srv.title });
                        }}
                      >
                        <Send className="w-3.5 h-3.5" />
                        Enquire Now
                      </Button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= JOBS TAB (SAAS STYLE) ================= */}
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
                {listingJobs.map((job, idx) => (
                  <motion.article
                    key={job.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.04 }}
                    whileHover={{ y: -2 }}
                    className="group relative rounded-[22px] bg-white border border-[#EBE4DA] hover:border-[#1E2A5E]/30 shadow-[0_4px_20px_rgba(30,42,94,0.04)] hover:shadow-[0_14px_34px_rgba(30,42,94,0.09)] transition-all p-5 sm:p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3.5">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFF3E6] to-[#FFE4C8] border border-[#F2D5B8] text-[#E2682B] flex items-center justify-center shrink-0">
                            <Briefcase className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-base sm:text-lg font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors truncate">
                              {job.title}
                            </h3>
                            <p className="text-xs text-[#5B6280] truncate">{job.companyName || listing.name}</p>
                          </div>
                        </div>
                        <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#3E9B6B]/25 text-[11px] font-bold text-[#236B46]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3E9B6B] animate-pulse" />
                          {job.type}
                        </span>
                      </div>

                      {/* Metadata Chips */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#5B6280]">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA] text-[#1E2A5E]">
                          <MapPin className="w-3 h-3 text-[#E2682B]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA] text-[#1E2A5E]">
                          <Clock className="w-3 h-3 text-[#1E2A5E]" />
                          {job.experience}
                        </span>
                        <span className="ml-auto text-[11px] text-[#8E94AC] tabular-nums">
                          Posted {job.postedDate}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-[#5B6280] leading-relaxed line-clamp-2">{job.description}</p>

                      {/* Skills */}
                      {job.skills && job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {job.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-md bg-[#F7F8FC] border border-[#E6E9F4] text-[11px] font-semibold text-[#1E2A5E]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer: Compensation & Actions */}
                    <div className="pt-3.5 border-t border-[#EBE4DA]/80 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8E94AC]">Monthly CTC</p>
                        <p className="text-sm font-mono-num font-extrabold text-[#236B46]">
                          {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="rounded-xl"
                          onClick={() => {
                            trackItemClick('jobs', job.id);
                            setActiveJob(job);
                          }}
                        >
                          Details
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          className="rounded-xl bp-btn-sheen shadow-xs"
                          onClick={() => {
                            trackItemClick('jobs', job.id);
                            if (!capabilities.canApplyForJob) {
                              addToast('Sign in to apply', 'Please sign in as a User to submit your resume.', 'info');
                              navigate('/signin');
                              return;
                            }
                            setApplyJob(job);
                          }}
                        >
                          Apply now
                        </Button>
                      </div>
                    </div>
                  </motion.article>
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
                {listingEvents.map((ev, idx) => {
                  const interested = interestedEventIds.includes(ev.id);
                  return (
                    <motion.article
                      key={ev.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      whileHover={{ y: -3 }}
                      onClick={() => {
                        trackItemClick('events', ev.id);
                        navigate(`/events/${ev.id}`);
                      }}
                      className="bp-card rounded-[24px] overflow-hidden border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:shadow-xl transition-all flex flex-col sm:flex-row group cursor-pointer"
                    >
                      <div className="sm:w-52 h-48 sm:h-auto relative shrink-0 overflow-hidden bg-[#1E2A5E]">
                        <SafeImage
                          src={ev.image}
                          alt={ev.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 rounded-xl bg-white/95 backdrop-blur-xs px-3 py-1.5 text-center shadow-md border border-[#EBE4DA]">
                          <p className="text-[10px] font-bold text-[#E2682B] uppercase tracking-wider">
                            {ev.date.slice(5, 7)}/{ev.date.slice(2, 4)}
                          </p>
                          <p className="text-xl font-display font-extrabold text-[#1E2A5E] leading-none mt-0.5">
                            {ev.date.slice(8, 10)}
                          </p>
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3E6] text-[#E2682B] text-[11px] font-bold">
                              {ev.category}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6280]">
                              <Clock className="w-3 h-3 text-[#E2682B]" />
                              {ev.time}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors">
                            {ev.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#5B6280] inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#E2682B] shrink-0" />
                            <span>{ev.venue}</span>
                          </p>
                          <p className="mt-2 text-xs text-[#5B6280] leading-relaxed line-clamp-2">{ev.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-3.5 border-t border-[#EBE4DA]">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-xs font-bold text-[#236B46] tabular-nums">
                              {ev.price === 0 ? 'Free Entry' : formatINR(ev.price)}
                            </span>
                            <span className="text-[11px] font-medium text-[#5B6280] tabular-nums">
                              {ev.interestedCount} going
                            </span>
                          </div>
                          <Button
                            size="sm"
                            className="rounded-xl"
                            variant={interested ? 'primary' : 'secondary'}
                            onClick={(e) => {
                              e.stopPropagation();
                              trackItemClick('events', ev.id);
                              toggleInterestedEvent(ev.id);
                            }}
                          >
                            <Heart className={`w-3.5 h-3.5 ${interested ? 'fill-current' : ''}`} />
                            {interested ? 'Interested' : 'Interested?'}
                          </Button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= STORE TAB (COMPACT CARDS) ================= */}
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
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {listingProducts.map((prd, idx) => (
                  <motion.article
                    key={prd.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          trackItemClick('products', prd.id);
                          setActiveProduct(prd);
                          setProdImgIdx(0);
                        }}
                        className="relative w-full h-36 overflow-hidden block cursor-pointer bg-[#FFFDF9] border-b border-[#EBE4DA]/70"
                      >
                        <SafeImage
                          src={prd.images[0]}
                          alt={prd.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {prd.discountPercent > 0 && (
                          <span className="absolute top-2 left-2 rounded-full bg-gradient-to-r from-[#E2682B] to-[#F47721] text-white text-[10px] font-bold px-2 py-0.5 shadow-xs">
                            {prd.discountPercent}% OFF
                          </span>
                        )}
                        <span
                          className={`absolute top-2 right-2 rounded-full text-[9px] font-bold px-2 py-0.5 ${prd.inStock
                            ? 'bg-[#ECFDF5] text-[#236B46] border border-[#3E9B6B]/25'
                            : 'bg-[#FDECEC] text-[#C9423B]'
                            }`}
                        >
                          {prd.inStock ? 'In Stock' : 'Out'}
                        </span>
                      </button>
                      <div className="p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E2682B] truncate">
                          {prd.category}
                        </p>
                        <h3 className="mt-1 text-sm font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors line-clamp-1">
                          {prd.title}
                        </h3>
                        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
                          <span className="text-base font-mono-num font-extrabold text-[#1E2A5E]">
                            {formatINR(prd.price)}
                          </span>
                          {prd.originalPrice > prd.price && (
                            <span className="text-[11px] line-through text-[#8E94AC]">
                              {formatINR(prd.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5 flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1 rounded-xl text-xs py-1.5"
                        onClick={() => {
                          trackItemClick('products', prd.id);
                          setActiveProduct(prd);
                          setProdImgIdx(0);
                        }}
                      >
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        className="flex-1 rounded-xl text-xs py-1.5 bp-btn-sheen"
                        onClick={() => {
                          trackItemClick('products', prd.id);
                          if (!capabilities.canSendInquiry) {
                            addToast('Sign in required', 'Sign in to send product inquiries.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setItemInquiryModal({ type: 'product', title: prd.title });
                        }}
                      >
                        <ShoppingBag className="w-3 h-3" />
                        Enquire
                      </Button>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= REVIEWS TAB (ALL REVIEWS VISIBLE TO EVERYONE) ================= */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Overall Rating + Write a Review */}
            <div className="lg:col-span-4 space-y-6">
              {/* Overall Rating Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="relative overflow-hidden rounded-[24px] bg-white border border-[#EBE4DA] shadow-[0_10px_30px_rgba(30,42,94,0.05)] p-6"
              >
                <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-24 rounded-full bg-[#FFF3E6] blur-xl opacity-80" />
                <div className="relative grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5">
                    <div className="flex items-center gap-1.5 text-sm font-display font-bold text-[#1E2A5E]">
                      <Star className="w-4 h-4 text-[#F47721] fill-[#F47721]" />
                      <span>Overall Rating</span>
                    </div>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-display font-extrabold text-[#1E2A5E] tabular-nums tracking-tight">
                        {listing.rating.toFixed(1)}
                      </span>
                      <span className="text-sm font-semibold text-[#8E94AC] tabular-nums">/ 5.0</span>
                    </div>
                    <p className="text-[11px] text-[#5B6280] mt-1.5 tabular-nums">
                      Based on {allListingReviews.length} customer reviews
                    </p>
                  </div>

                  {/* Rating Distribution Bars */}
                  <div className="sm:col-span-7 space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = allListingReviews.filter((r) => r.rating === star).length;
                      const pct = allListingReviews.length ? Math.round((count / allListingReviews.length) * 100) : 0;
                      const isFiltered = reviewFilter === star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewFilter(isFiltered ? 0 : star)}
                          className={`w-full flex items-center gap-2 text-xs cursor-pointer rounded-lg px-1 py-0.5 transition-colors ${isFiltered ? 'bg-[#FFF3E6]' : 'hover:bg-[#FFFBF6]'
                            }`}
                        >
                          <span className="w-7 text-left font-bold text-[#1E2A5E] inline-flex items-center gap-0.5 tabular-nums">
                            {star}
                            <Star className="w-2.5 h-2.5 text-[#F47721] fill-[#F47721]" />
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-[#F3EFE9] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                              className="h-full rounded-full bg-gradient-to-r from-[#F47721] to-[#F7A440]"
                            />
                          </div>
                          <span className="w-4 text-right font-semibold text-[#5B6280] tabular-nums">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* Write a Review Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.06 }}
                className="rounded-[24px] bg-white border border-[#EBE4DA] shadow-[0_10px_30px_rgba(30,42,94,0.05)] p-5"
              >
                <div className="flex items-start gap-2.5 mb-3">
                  <span className="w-7 h-7 rounded-lg bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0 mt-0.5">
                    <PenLine className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Write a Review</h3>
                    <p className="text-[11px] text-[#5B6280]">
                      Your rating and feedback help us grow better!
                    </p>
                  </div>
                </div>

                <LockBlurOverlay
                  locked={!capabilities.canWriteReview}
                  title="Sign in to write a review"
                  description="Everyone can read all reviews. Sign in to share your own rating, story, and photos."
                  ctaLabel="Sign in to review"
                  onCta={() => navigate('/signin')}
                >
                  {revSuccess ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="py-5 px-4 text-center rounded-2xl bg-[#ECFDF5] border border-[#3E9B6B]/25"
                    >
                      <LottieSticker kind="success" loop={false} className="w-16 h-16 mx-auto" />
                      <p className="text-sm font-display font-bold text-[#236B46] mt-2">
                        Thank you for your review!
                      </p>
                      <p className="text-xs text-[#5B6280] mt-1">
                        Your review is now live and helps the community discover great local businesses.
                      </p>
                      <button
                        type="button"
                        onClick={() => setRevSuccess(false)}
                        className="mt-2.5 text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
                      >
                        Write another review
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmitReview} className="space-y-3">
                      {/* Animated Emoji Picker */}
                      <div className="grid grid-cols-5 gap-2">
                        {REVIEW_EMOJIS.map((item) => {
                          const active = revRating === item.value;
                          return (
                            <motion.button
                              key={item.value}
                              type="button"
                              whileHover={{ scale: 1.12, y: -2 }}
                              whileTap={{ scale: 0.92 }}
                              animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                              transition={{ duration: 0.25 }}
                              onClick={() => setRevRating(item.value)}
                              title={item.label}
                              className={`h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all ${active
                                ? 'bg-[#FFF3E6] border-2 border-[#E2682B] shadow-[0_4px_12px_rgba(226,104,43,0.2)]'
                                : 'bg-[#FFFBF6] border border-[#F0E6D8] hover:border-[#E2682B]/40 opacity-80 hover:opacity-100'
                                }`}
                            >
                              <span className="text-xl leading-none select-none">{item.emoji}</span>
                            </motion.button>
                          );
                        })}
                      </div>

                      <Input
                        label="Review headline"
                        required
                        value={revTitle}
                        onChange={(e) => setRevTitle(e.target.value)}
                        placeholder="Summarize your review in a few words..."
                      />

                      <div>
                        <Textarea
                          label="Your experience"
                          required
                          rows={3}
                          maxLength={500}
                          value={revText}
                          onChange={(e) => setRevText(e.target.value)}
                          placeholder="Share your experience, what you liked or suggestions..."
                        />
                        <p className="text-right text-[10px] text-[#8E94AC] mt-0.5 tabular-nums">
                          {revText.length}/500
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setRevPhotoAdded((v) => !v)}
                        className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${revPhotoAdded
                          ? 'bg-[#ECF8F1] border-[#3E9B6B] text-[#26734B]'
                          : 'bg-[#FFFBF6] border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B]/40'
                          }`}
                      >
                        <Paperclip className="w-3.5 h-3.5 text-[#E2682B]" />
                        {revPhotoAdded ? '1 photo attached (click to remove)' : 'Attach your photo (optional)'}
                      </button>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#F47721] to-[#E2682B] hover:from-[#E2682B] hover:to-[#D45A1E] text-white text-xs sm:text-sm font-display font-bold shadow-[0_8px_20px_rgba(244,119,33,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99]"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Publish Review</span>
                      </button>
                    </form>
                  )}
                </LockBlurOverlay>
              </motion.div>
            </div>

            {/* Right Column: Customer Reviews Card */}
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.04 }}
                className="rounded-[24px] bg-white border border-[#EBE4DA] shadow-[0_10px_30px_rgba(30,42,94,0.05)] overflow-hidden"
              >
                {/* Header Row */}
                <div className="px-6 py-4 border-b border-[#EBE4DA] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-display font-bold text-[#1E2A5E]">
                        Customer Reviews ({listingReviews.length})
                      </h2>
                      <p className="text-[11px] text-[#5B6280]">Verified neighborhood experiences &amp; ratings</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[0, 5, 4].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setReviewFilter(f)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${reviewFilter === f
                          ? 'bg-[#1E2A5E] text-white shadow-xs'
                          : 'bg-[#FFFBF6] border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E]'
                          }`}
                      >
                        {f === 0 ? 'All Stars' : `${f} stars`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SaaS Trust Summary Bar */}
                <div className="px-6 py-2.5 bg-[#FFFDF9] border-b border-[#EBE4DA]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5B6280]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3E9B6B]" />
                    100% Verified Customer Feedback
                  </span>
                  <span className="font-semibold text-[#1E2A5E] tabular-nums">
                    {allListingReviews.filter((r) => r.rating >= 4).length} of {allListingReviews.length} customers recommend {listing.name}
                  </span>
                </div>

                {/* Reviews List (Exact Reference Card Style) */}
                <div className="p-5 space-y-4">
                  {listingReviews.length === 0 ? (
                    <EmptyState
                      title="No reviews match this filter"
                      description="Clear the star filter to view all customer feedback."
                      actionLabel="Show all reviews"
                      onAction={() => setReviewFilter(0)}
                    />
                  ) : (
                    listingReviews.map((rev, idx) => {
                      const voted = helpfulReviewIds.includes(rev.id);
                      const isReplying = replyingReviewId === rev.id;
                      return (
                        <motion.article
                          key={rev.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.04 }}
                          className="relative overflow-hidden rounded-2xl bg-white border border-[#EBE4DA] shadow-[0_6px_22px_rgba(30,42,94,0.05)] hover:shadow-[0_10px_28px_rgba(30,42,94,0.08)] transition-all p-5 space-y-3"
                        >
                          {/* Subtle Warm Top-Right Corner Glow */}
                          <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-36 rounded-full bg-gradient-to-bl from-[#FFE6CC] via-[#FFF4E8]/70 to-transparent blur-md opacity-90" />

                          {/* Top Row: Avatar + Name/Date/Verified + 5-Star Rating */}
                          <div className="relative z-10 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative shrink-0">
                                <Avatar initials={rev.userAvatar} size="md" color="#0B1F52" />
                                <span
                                  title="Verified User"
                                  className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#22C55E] text-white flex items-center justify-center ring-2 ring-white"
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                </span>
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">
                                  {rev.userName}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6280] tabular-nums mt-0.5">
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#8E94AC]" />
                                    {rev.date}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold">
                                    <CheckCircle2 className="w-3.5 h-3.5 fill-[#16A34A] text-white" />
                                    Verified User
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0">
                              <Rating value={rev.rating} size="sm" />
                            </div>
                          </div>

                          {/* Quote + Review Content */}
                          <div className="relative z-10 flex items-start gap-2 pt-1">
                            <span className="text-2xl font-serif leading-none text-[#F7B277] select-none shrink-0 mt-0.5">
                              &ldquo;
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs sm:text-sm text-[#1B2140] leading-relaxed">
                                {rev.title && <strong className="font-semibold text-[#1E2A5E] mr-1.5">{rev.title}:</strong>}
                                <span className="text-[#4B5563]">{rev.text}</span>
                              </p>
                            </div>
                          </div>

                          {rev.photos && rev.photos.length > 0 && (
                            <div className="relative z-10 flex gap-2 pl-6">
                              {rev.photos.map((p, pIdx) => (
                                <SafeImage
                                  key={pIdx}
                                  src={p}
                                  alt="Review attachment"
                                  className="w-20 h-16 rounded-lg object-cover border border-[#EBE4DA]"
                                />
                              ))}
                            </div>
                          )}

                          {rev.vendorReply && (
                            <div className="relative z-10 rounded-xl bg-[#FFF6EC] border border-[#EBE4DA] p-3 ml-6">
                              <p className="text-[11px] font-bold text-[#1E2A5E]">
                                Response from {listing.name} · <span className="font-normal text-[#5B6280]">{rev.vendorReply.date}</span>
                              </p>
                              <p className="text-xs text-[#5B6280] mt-0.5 leading-relaxed">{rev.vendorReply.text}</p>
                            </div>
                          )}

                          {/* Inline Dynamic Reply Box */}
                          {isReplying && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!replyDraft.trim()) return;
                                replyToReview(rev.id, replyDraft.trim());
                                setReplyDraft('');
                                setReplyingReviewId(null);
                              }}
                              className="relative z-10 p-3 rounded-xl bg-[#FFFDF9] border border-[#EBE4DA] space-y-2"
                            >
                              <textarea
                                rows={2}
                                required
                                value={replyDraft}
                                onChange={(e) => setReplyDraft(e.target.value)}
                                placeholder={`Write a reply to ${rev.userName}...`}
                                className="w-full text-xs text-[#1B2140] bg-white border border-[#EBE4DA] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#E2682B]/30"
                              />
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingReviewId(null);
                                    setReplyDraft('');
                                  }}
                                  className="px-3 py-1 rounded-full text-xs font-semibold text-[#5B6280] hover:bg-[#FFF3E6] cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1 rounded-full bg-[#0B1F52] hover:bg-[#E2682B] text-white text-xs font-bold cursor-pointer transition-colors"
                                >
                                  Post Reply
                                </button>
                              </div>
                            </form>
                          )}

                          {/* Bottom Row: Red-Fill ThumbsUp (Left) + Reply Pill (Right) */}
                          <div className="relative z-10 pt-1 flex items-center justify-between">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.88 }}
                              onClick={() => toggleHelpfulReview(rev.id)}
                              aria-label="Like review"
                              className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full border transition-all cursor-pointer ${voted
                                ? 'bg-[#FEE2E2] border-[#EF4444]/40 text-[#DC2626] shadow-xs'
                                : 'bg-[#F7F8FC] border-[#E6E9F4] text-[#1E2A5E] hover:border-[#E2682B]/40'
                                }`}
                            >
                              <ThumbsUp
                                className={`w-4 h-4 transition-transform ${voted ? 'fill-[#DC2626] text-[#DC2626] scale-110' : ''
                                  }`}
                              />
                              {rev.helpfulCount > 0 && (
                                <span className="text-xs font-bold tabular-nums">{rev.helpfulCount}</span>
                              )}
                            </motion.button>

                            <button
                              type="button"
                              onClick={() => {
                                if (!capabilities.isAuthenticated) {
                                  addToast('Sign in required', 'Please sign in to reply to this review.', 'info');
                                  navigate('/signin');
                                  return;
                                }
                                setReplyingReviewId(isReplying ? null : rev.id);
                                setReplyDraft(rev.vendorReply?.text || '');
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-[#EBE4DA] hover:border-[#1E2A5E]/40 hover:bg-[#FFFBF6] text-xs font-semibold text-[#1E2A5E] shadow-2xs transition-colors cursor-pointer"
                            >
                              <CornerUpLeft className="w-3.5 h-3.5" />
                              <span>Reply</span>
                            </button>
                          </div>
                        </motion.article>
                      );
                    })
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </motion.div>

      {/* LIGHTBOX MODAL */}
      <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)} title={`${listing.name} Gallery`} maxWidth="max-w-3xl">
        <div className="space-y-4">
          {listing.videoUrl && listing.videoUrl.trim() && galleryIdx >= listing.gallery.length ? (
            <div className="aspect-video rounded-2xl bg-black overflow-hidden">
              <video src={listing.videoUrl} controls autoPlay className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] overflow-hidden flex items-center justify-center">
              <SafeImage
                src={listing.gallery[galleryIdx] || listing.coverImage}
                alt={listing.name}
                className="w-full max-h-[420px] object-contain p-2"
              />
            </div>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {listing.gallery.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setGalleryIdx(i)}
                className={`w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 bg-white cursor-pointer ${galleryIdx === i ? 'border-[#E2682B]' : 'border-transparent'
                  }`}
              >
                <SafeImage src={img} alt="Thumb" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
            {listing.videoUrl && listing.videoUrl.trim() && (
              <button
                type="button"
                onClick={() => setGalleryIdx(listing.gallery.length)}
                className={`w-20 h-14 rounded-xl shrink-0 border-2 bg-[#1E2A5E] text-white flex items-center justify-center cursor-pointer ${galleryIdx >= listing.gallery.length ? 'border-[#E2682B]' : 'border-transparent'
                  }`}
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
            )}
          </div>
        </div>
      </Modal>

      {/* SHARE MODAL */}
      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title={`Share ${listing.name}`}>
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-white border border-[#EBE4DA] flex items-center justify-between gap-2">
            <span className="text-xs text-[#5B6280] truncate">{canonicalShareUrl}</span>
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(canonicalShareUrl);
                addToast('Link copied!', 'Share with friends and neighbors.', 'success');
              }}
            >
              Copy link
            </Button>
          </div>
          <div className="pt-2 border-t border-[#F0EAE1]">
            <SocialShareBar listing={listing} shareUrl={canonicalShareUrl} shareTitle={`${listing.name} on BizPot`} />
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
        onClose={() => {
          setItemInquiryModal(null);
          setItemInqSuccess(false);
        }}
        title={`Inquire about ${itemInquiryModal?.title || ''}`}
        subtitle={`Direct inquiry to ${listing.name}`}
      >
        {itemInqSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-6 px-4 text-center rounded-2xl bg-[#ECFDF5] border border-[#3E9B6B]/25"
          >
            <LottieSticker kind="success" loop={false} className="w-20 h-20 mx-auto" />
            <h3 className="text-base font-display font-bold text-[#1E2A5E] mt-3">
              Your inquiry has been sent!
            </h3>
            <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">
              {listing.name} has received your request for {itemInquiryModal?.title}. Track replies in your User Dashboard.
            </p>
            <div className="mt-4">
              <Button
                variant="primary"
                onClick={() => {
                  setItemInqSuccess(false);
                  setItemInquiryModal(null);
                }}
              >
                Done
              </Button>
            </div>
          </motion.div>
        ) : (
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
              setItemInqSuccess(true);
              setTimeout(() => {
                setItemInqSuccess(false);
                setItemInquiryModal(null);
              }, 8000);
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
              <Button
                variant="secondary"
                onClick={() => {
                  setItemInqSuccess(false);
                  setItemInquiryModal(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">Send Inquiry</Button>
            </div>
          </form>
        )}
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
      <Modal
        open={Boolean(applyJob)}
        onClose={() => {
          setApplyJob(null);
          setApplySuccess(false);
        }}
        title={`Apply: ${applyJob?.title || ''}`}
        subtitle={applyJob?.companyName}
      >
        {applySuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-7 px-4 text-center rounded-2xl bg-[#ECFDF5] border border-[#3E9B6B]/25"
          >
            <LottieSticker kind="success" loop={false} className="w-24 h-24 mx-auto" />
            <span className="inline-flex items-center gap-1.5 mt-3 px-2.5 py-0.5 rounded-full bg-[#3E9B6B]/15 text-[#236B46] text-[10px] font-bold uppercase tracking-wider">
              Application Received
            </span>
            <h3 className="text-lg font-display font-bold text-[#1E2A5E] mt-2">
              Application Submitted!
            </h3>
            <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">
              Your resume and profile have been sent to {applyJob?.companyName}. Track your interview timeline in your User Dashboard.
            </p>
            <div className="mt-4">
              <Button
                variant="primary"
                onClick={() => {
                  setApplySuccess(false);
                  setApplyJob(null);
                }}
              >
                Done
              </Button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">
                Resume / CV (PDF, DOC, DOCX) <span className="text-[#C9423B]">*</span>
              </label>
              <label className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#D8CBB8] bg-[#FFFBF6] hover:border-[#E2682B]/60 px-4 py-4 cursor-pointer transition-colors">
                <Upload className="w-5 h-5 text-[#E2682B]" />
                <span className="text-xs font-semibold text-[#1E2A5E] text-center">
                  {resumeUploading
                    ? 'Uploading resume...'
                    : resumeFile
                      ? resumeFile
                      : 'Click to upload your resume (PDF, DOC, DOCX)'}
                </span>
                <span className="text-[11px] text-[#5B6280]">
                  {resumeFile ? 'Click to replace file' : 'Max 10 MB'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleResumeUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Relevant experience"
                value={expYears}
                onChange={(e) => setExpYears(e.target.value)}
                placeholder="e.g. 2 years"
              />
              <div>
                <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">
                  Availability / Notice period
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#EBE4DA] bg-white text-xs text-[#1B2140] focus:outline-none focus:ring-2 focus:ring-[#E2682B]/30"
                >
                  <option value="Immediate">Immediate</option>
                  <option value="15 days">15 days</option>
                  <option value="30 days">30 days</option>
                  <option value="60 days">60 days</option>
                </select>
              </div>
            </div>

            <Input
              label="Portfolio / LinkedIn URL (optional)"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://linkedin.com/in/yourprofile"
            />

            <Textarea
              label="Cover note"
              required
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly share your relevant experience, key skills, and why you're a great fit..."
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setApplyJob(null);
                  setApplySuccess(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={resumeUploading}>
                {resumeUploading ? 'Uploading...' : 'Submit Application'}
              </Button>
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
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer ${prodImgIdx === idx ? 'border-[#E2682B]' : 'border-transparent'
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
