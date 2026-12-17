import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  History,
  Image as ImageIcon,
  Layers,
  Link2,
  Lock,
  MapPin,
  MessageSquareQuote,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Upload,
  Users,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../api/client';
import type {
  Category,
  EventItem,
  Listing,
  OfferItem,
  ProductItem,
  ReviewItem,
  ServiceItem,
} from '../../data/types';
import {
  BROCHURE_PLAN_LIMITS,
  BROCHURE_TEMPLATES,
  DEFAULT_SECTIONS_ORDER,
  FONT_PAIRINGS,
} from '../../lib/brochure/config';
import {
  buildOverridesFromProfile,
  computeCompletion,
  createInitialBrochureDoc,
} from '../../lib/brochure/mapper';
import { compressImageFile, exportBrochureToPdf } from '../../lib/brochure/pdf';
import type {
  BrochureDocumentRecord,
  BrochureFontPairingId,
  BrochureLanguage,
  BrochurePageSize,
  BrochurePlanTier,
  BrochureSectionKey,
  BrochureTemplateId,
} from '../../lib/brochure/types';
import { Badge, Button, Input, Select, Textarea, Toggle } from '../ui/Primitives';
import { A4_H, A4_W, buildBrochurePages } from './BrochureTemplates';

interface BrochureStudioProps {
  vendorId: string;
  listing?: Listing;
  category?: Category;
  services: ServiceItem[];
  products: ProductItem[];
  offers: OfferItem[];
  reviews: ReviewItem[];
  events: EventItem[];
  planTier: BrochurePlanTier;
  allowedTemplatesFromPlan?: BrochureTemplateId[];
  brochureDownloadEnabled?: boolean;
  onUpgrade: () => void;
  onToast: (title: string, description?: string, variant?: 'success' | 'error' | 'info' | 'warning') => void;
}

type EditorTabId =
  | 'cover'
  | 'about'
  | 'highlights'
  | 'services'
  | 'products'
  | 'offers'
  | 'gallery'
  | 'testimonials'
  | 'awards'
  | 'team'
  | 'events'
  | 'contact'
  | 'closing'
  | 'design';

const EDITOR_TABS: { id: EditorTabId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'cover', label: 'Cover', icon: BookOpen },
  { id: 'about', label: 'About', icon: FileText },
  { id: 'highlights', label: 'Highlights', icon: Sparkles },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'products', label: 'Products', icon: Store },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'testimonials', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'awards', label: 'Awards', icon: Award },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'contact', label: 'Contact', icon: MapPin },
  { id: 'closing', label: 'Closing', icon: CheckCircle2 },
  { id: 'design', label: 'Design', icon: Palette },
];

const ICON_OPTIONS = [
  { value: 'award', label: 'Award' },
  { value: 'star', label: 'Star' },
  { value: 'shield', label: 'Shield' },
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'heart', label: 'Heart' },
  { value: 'clock', label: 'Clock' },
  { value: 'users', label: 'Users' },
  { value: 'trending', label: 'Trending' },
  { value: 'check', label: 'Check' },
];

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function ImageUploadButton({
  label,
  onUploaded,
  onToast,
  compact = false,
}: {
  label: string;
  onUploaded: (url: string) => void;
  onToast: BrochureStudioProps['onToast'];
  compact?: boolean;
}) {
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    e.target.value = '';
    if (!raw) return;
    if (!raw.type.startsWith('image/')) {
      onToast('Invalid file', 'Please select a JPG, PNG, or WebP image.', 'error');
      return;
    }
    if (raw.size > 12 * 1024 * 1024) {
      onToast('File too large', 'Please choose an image under 12 MB.', 'error');
      return;
    }
    setUploading(true);
    try {
      const { file, lowResWarning } = await compressImageFile(raw);
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', label);
      const res = await apiPost<{ url?: string }>('/media/', fd);
      if (res?.url) {
        onUploaded(res.url);
        if (lowResWarning) {
          onToast('Uploaded (low resolution)', 'Image is under 600×400px and may look soft in print.', 'warning');
        } else {
          onToast('Image uploaded', 'Added to your brochure draft.', 'success');
        }
      }
    } catch (err: any) {
      onToast('Upload failed', err?.message || 'Could not upload image.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <label
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EBE4DA] bg-white hover:border-[#E2682B] text-[#1E2A5E] font-semibold cursor-pointer transition-colors ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
      } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <Upload className="w-3.5 h-3.5 text-[#E2682B]" />
      <span>{uploading ? 'Uploading…' : label}</span>
      <input type="file" accept="image/*" className="hidden" onChange={handleChange} disabled={uploading} />
    </label>
  );
}

export function BrochureStudio({
  vendorId,
  listing,
  category,
  services,
  products,
  offers,
  reviews,
  events,
  planTier,
  allowedTemplatesFromPlan,
  brochureDownloadEnabled = true,
  onUpgrade,
  onToast,
}: BrochureStudioProps) {
  const baseLimits = BROCHURE_PLAN_LIMITS[planTier] || BROCHURE_PLAN_LIMITS.free;
  const effectiveAllowedTemplates = useMemo(() => {
    if (!brochureDownloadEnabled || planTier === 'free') return [] as BrochureTemplateId[];
    if (Array.isArray(allowedTemplatesFromPlan)) return allowedTemplatesFromPlan;
    return baseLimits.allowedTemplates;
  }, [brochureDownloadEnabled, planTier, allowedTemplatesFromPlan, baseLimits.allowedTemplates]);

  const limits = useMemo(
    () => ({
      ...baseLimits,
      allowedTemplates: effectiveAllowedTemplates,
    }),
    [baseLimits, effectiveAllowedTemplates]
  );
  const isLocked = planTier === 'free' || !brochureDownloadEnabled;

  const initialFallback = useMemo(
    () =>
      createInitialBrochureDoc({
        vendorId,
        listing,
        category,
        services,
        products,
        offers,
        reviews,
        events,
      }),
    [vendorId, listing?.id]
  );

  const [doc, setDoc] = useState<BrochureDocumentRecord>(initialFallback);
  const [loading, setLoading] = useState(!isLocked);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty' | 'error'>('saved');
  const [activeTab, setActiveTab] = useState<EditorTabId>('cover');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(0.5);
  const [showChecklist, setShowChecklist] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [amenityDraft, setAmenityDraft] = useState('');

  const printContainerRef = useRef<HTMLDivElement | null>(null);
  const autosaveTimerRef = useRef<number | null>(null);
  const hasLoadedRef = useRef(false);

  // Load existing brochure document from backend
  useEffect(() => {
    if (isLocked) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    apiGet<any>(`/directory/brochures/${vendorId}/`)
      .then((res) => {
        if (cancelled) return;
        const data = res?.brochure || res;
        if (data && data.overrides && Object.keys(data.overrides).length > 0) {
          const base = createInitialBrochureDoc({
            vendorId,
            listing,
            category,
            services,
            products,
            offers,
            reviews,
            events,
            slug: data.slug,
          });
          setDoc({
            ...base,
            id: data.id,
            vendorId: data.vendorId || vendorId,
            listingId: data.listingId || listing?.id,
            slug: data.slug || base.slug,
            templateId: data.templateId || data.theme?.templateId || base.templateId,
            theme: { ...base.theme, ...(data.theme || {}) },
            sectionsOrder:
              Array.isArray(data.sectionsOrder) && data.sectionsOrder.length > 0
                ? data.sectionsOrder
                : DEFAULT_SECTIONS_ORDER.map((s) => ({ ...s })),
            overrides: {
              ...base.overrides,
              ...data.overrides,
              cover: { ...base.overrides.cover, ...(data.overrides.cover || {}) },
              about: { ...base.overrides.about, ...(data.overrides.about || {}) },
              highlights: { ...base.overrides.highlights, ...(data.overrides.highlights || {}) },
              testimonials: { ...base.overrides.testimonials, ...(data.overrides.testimonials || {}) },
              awards: { ...base.overrides.awards, ...(data.overrides.awards || {}) },
              contact: { ...base.overrides.contact, ...(data.overrides.contact || {}) },
              closing: { ...base.overrides.closing, ...(data.overrides.closing || {}) },
            },
            status: data.status || 'draft',
            generationHistory: Array.isArray(data.generationHistory) ? data.generationHistory : [],
            pdfGenerationCount: data.pdfGenerationCount || 0,
            lastGeneratedAt: data.lastGeneratedAt || null,
            updatedAt: data.updatedAt,
          });
        } else {
          setDoc(
            createInitialBrochureDoc({
              vendorId,
              listing,
              category,
              services,
              products,
              offers,
              reviews,
              events,
            })
          );
        }
        hasLoadedRef.current = true;
        setSaveState('saved');
      })
      .catch(() => {
        if (!cancelled) {
          hasLoadedRef.current = true;
          setSaveState('saved');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [vendorId, isLocked]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState === 'dirty' || saveState === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [saveState]);

  const persistDoc = useCallback(
    async (next: BrochureDocumentRecord, silent = true) => {
      if (isLocked) return;
      setSaveState('saving');
      try {
        const res = await apiPut<any>(`/directory/brochures/${vendorId}/`, {
          listingId: next.listingId || listing?.id || '',
          slug: next.slug || listing?.slug || vendorId,
          templateId: next.theme.templateId,
          theme: next.theme,
          sectionsOrder: next.sectionsOrder,
          overrides: next.overrides,
          status: next.status || 'draft',
        });
        const saved = res?.brochure || res;
        if (saved?.updatedAt) {
          setDoc((prev) => ({ ...prev, id: saved.id || prev.id, updatedAt: saved.updatedAt }));
        }
        setSaveState('saved');
        if (!silent) onToast('Draft saved', 'Your brochure overrides are safely stored.', 'success');
      } catch (err: any) {
        setSaveState('error');
        if (!silent) onToast('Save failed', err?.message || 'Could not save brochure draft.', 'error');
      }
    },
    [isLocked, vendorId, listing?.id, listing?.slug, onToast]
  );

  // Debounced autosave
  const scheduleAutosave = useCallback(
    (next: BrochureDocumentRecord) => {
      if (!hasLoadedRef.current || isLocked) return;
      setSaveState('dirty');
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = window.setTimeout(() => {
        persistDoc(next, true);
      }, 1500);
    },
    [isLocked, persistDoc]
  );

  const updateDoc = useCallback(
    (updater: (prev: BrochureDocumentRecord) => BrochureDocumentRecord) => {
      setDoc((prev) => {
        const next = updater(prev);
        scheduleAutosave(next);
        return next;
      });
    },
    [scheduleAutosave]
  );

  const renderedPages = useMemo(
    () =>
      buildBrochurePages(doc, {
        allowQr: limits.allowQrCode,
        allowRemoveBranding: limits.allowRemoveBranding,
      }),
    [doc, limits.allowQrCode, limits.allowRemoveBranding]
  );

  useEffect(() => {
    if (pageIdx >= renderedPages.length) setPageIdx(Math.max(0, renderedPages.length - 1));
  }, [renderedPages.length, pageIdx]);

  // If the vendor's plan restricts brochure templates, ensure active template is permitted
  useEffect(() => {
    if (
      !isLocked &&
      effectiveAllowedTemplates.length > 0 &&
      !effectiveAllowedTemplates.includes(doc.theme.templateId)
    ) {
      const fallbackId = effectiveAllowedTemplates[0];
      const meta = BROCHURE_TEMPLATES.find((t) => t.id === fallbackId);
      setDoc((prev) => ({
        ...prev,
        templateId: fallbackId,
        theme: {
          ...prev.theme,
          templateId: fallbackId,
          primaryColor: meta?.defaultPrimary || prev.theme.primaryColor,
          accentColor: meta?.defaultAccent || prev.theme.accentColor,
          fontPairing: meta?.defaultFontPairing || prev.theme.fontPairing,
        },
      }));
    }
  }, [isLocked, effectiveAllowedTemplates, doc.theme.templateId]);

  const completion = useMemo(() => computeCompletion(doc), [doc]);

  const handleSelectTemplate = (tplId: BrochureTemplateId) => {
    if (!limits.allowedTemplates.includes(tplId)) {
      onToast('Template locked', 'Upgrade your plan to unlock this luxury template.', 'warning');
      return;
    }
    const meta = BROCHURE_TEMPLATES.find((t) => t.id === tplId);
    if (!meta) return;
    updateDoc((prev) => ({
      ...prev,
      templateId: tplId,
      theme: {
        ...prev.theme,
        templateId: tplId,
        primaryColor: limits.allowCustomColors ? prev.theme.primaryColor : meta.defaultPrimary,
        accentColor: limits.allowCustomColors ? prev.theme.accentColor : meta.defaultAccent,
        fontPairing: meta.defaultFontPairing,
      },
    }));
  };

  const handleApplyTemplatePresetColors = (tplId: BrochureTemplateId) => {
    const meta = BROCHURE_TEMPLATES.find((t) => t.id === tplId);
    if (!meta) return;
    updateDoc((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        primaryColor: meta.defaultPrimary,
        accentColor: meta.defaultAccent,
        fontPairing: meta.defaultFontPairing,
      },
    }));
  };

  const handleSyncFromProfile = () => {
    const fresh = buildOverridesFromProfile({
      listing,
      category,
      services,
      products,
      offers,
      reviews,
      events,
    });
    updateDoc((prev) => ({
      ...prev,
      overrides: {
        ...fresh,
        // Preserve custom editorial copy the vendor added in the studio
        about: {
          ...fresh.about,
          ownerName: prev.overrides.about.ownerName || fresh.about.ownerName,
          ownerDesignation: prev.overrides.about.ownerDesignation || fresh.about.ownerDesignation,
          ownerPhoto: prev.overrides.about.ownerPhoto || fresh.about.ownerPhoto,
          ownerQuote: prev.overrides.about.ownerQuote || fresh.about.ownerQuote,
          mission: prev.overrides.about.mission || fresh.about.mission,
          vision: prev.overrides.about.vision || fresh.about.vision,
          values: prev.overrides.about.values.length ? prev.overrides.about.values : fresh.about.values,
        },
        awards: prev.overrides.awards,
        team: prev.overrides.team,
        highlights: prev.overrides.highlights.items.length ? prev.overrides.highlights : fresh.highlights,
      },
    }));
    onToast('Synced from profile', 'Latest services, products, offers, gallery & contact info pulled.', 'success');
  };

  const handleResetToProfile = () => {
    const fresh = createInitialBrochureDoc({
      vendorId,
      listing,
      category,
      services,
      products,
      offers,
      reviews,
      events,
      slug: doc.slug,
    });
    updateDoc(() => ({ ...fresh, generationHistory: doc.generationHistory }));
    onToast('Reset complete', 'Brochure reset to match your Business Profile.', 'info');
  };

  const handleDownloadPdf = async () => {
    if (!printContainerRef.current) return;
    setExporting(true);
    try {
      const safeName = (doc.overrides.cover.businessName || 'Business')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/(^-|-$)/g, '');
      const filename = `${safeName}-Brochure-${new Date().getFullYear()}.pdf`;
      await persistDoc(doc, true);
      await exportBrochureToPdf({
        containerEl: printContainerRef.current,
        filename,
        pageSize: doc.theme.pageSize || 'A4',
        showBleedMarks: limits.allowBleedMarks && doc.theme.showBleedMarks,
      });
      const logRes = await apiPost<any>(`/directory/brochures/${vendorId}/generate/`, {
        filename,
        format: doc.theme.pageSize || 'A4',
      }).catch(() => null);
      if (logRes?.generationHistory) {
        setDoc((prev) => ({
          ...prev,
          status: 'published',
          generationHistory: logRes.generationHistory,
          pdfGenerationCount: logRes.pdfGenerationCount ?? (prev.pdfGenerationCount || 0) + 1,
          lastGeneratedAt: logRes.lastGeneratedAt || new Date().toISOString(),
        }));
      }
      onToast('Print dialog opened', `Save as PDF to download ${filename}`, 'success');
    } catch (err: any) {
      onToast('Export failed', err?.message || 'Could not prepare PDF export.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/brochure/${doc.slug || vendorId}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      onToast('Share link copied', shareUrl, 'success');
    } catch {
      onToast('Share URL', shareUrl, 'info');
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= doc.sectionsOrder.length) return;
    updateDoc((prev) => {
      const next = [...prev.sectionsOrder];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, sectionsOrder: next };
    });
  };

  const toggleSection = (key: BrochureSectionKey) => {
    if (key === 'cover') return;
    updateDoc((prev) => ({
      ...prev,
      sectionsOrder: prev.sectionsOrder.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s)),
    }));
  };

  const removePreviewPage = (pageId: string, label: string) => {
    const PAGE_SECTION_MAP: Record<string, BrochureSectionKey[]> = {
      about: ['about'],
      highlights: ['highlights'],
      services: ['services'],
      products: ['products'],
      offers: ['offers'],
      gallery: ['gallery'],
      testimonials: ['testimonials', 'awards'],
      'team-events': ['team', 'events'],
      'contact-closing': ['contact', 'closing'],
    };
    if (pageId === 'cover') {
      onToast('Cover page is required', 'You can edit the cover image & text in the Cover tab.', 'info');
      return;
    }
    const keys = PAGE_SECTION_MAP[pageId] || [];
    if (keys.length === 0) return;
    updateDoc((prev) => ({
      ...prev,
      sectionsOrder: prev.sectionsOrder.map((s) => (keys.includes(s.key) ? { ...s, enabled: false } : s)),
    }));
    onToast(`Removed "${label}" page`, 'Re-enable anytime from the Design tab or section switch.', 'info');
  };

  const isSectionEnabled = (key: BrochureSectionKey) =>
    doc.sectionsOrder.find((s) => s.key === key)?.enabled !== false;

  // ===================== LOCKED PREVIEW (FREE / EXPIRED) =====================
  if (isLocked) {
    const samplePages = renderedPages.slice(0, 2);
    return (
      <div className="space-y-6">
        <div className="relative rounded-[28px] border border-[#EBE4DA] bg-[#FFFBF6] overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 blur-[6px] opacity-60 pointer-events-none select-none">
            {samplePages.map((pg) => (
              <div
                key={pg.id}
                className="rounded-2xl overflow-hidden shadow-lg bg-white mx-auto"
                style={{ width: A4_W * 0.42, height: A4_H * 0.42 }}
              >
                <div style={{ width: A4_W, height: A4_H, transform: 'scale(0.42)', transformOrigin: 'top left' }}>
                  {pg.node}
                </div>
              </div>
            ))}
          </div>

          <div className="absolute inset-0 bg-gradient-to-b from-[#1E2A5E]/35 via-[#1E2A5E]/55 to-[#1E2A5E]/80 flex items-center justify-center p-6">
            <div className="max-w-lg w-full rounded-[28px] bg-white/95 backdrop-blur-md p-8 text-center shadow-2xl border border-white/60">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center mb-4">
                <Lock className="w-7 h-7" />
              </div>
              <Badge variant="gold" className="mb-3">
                <Crown className="w-3 h-3 mr-1" /> Pro Feature
              </Badge>
              <h2 className="text-2xl font-display font-bold text-[#1E2A5E]">
                Unlock BizPot Brochure Studio
              </h2>
              <p className="text-sm text-[#5B6280] mt-2 leading-relaxed">
                Generate agency-grade, print-ready A4 digital brochures auto-filled from your Business Profile — complete with 3 luxury templates, QR codes, custom brand colors, and shareable links.
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-left text-xs text-[#1E2A5E] mt-5 bg-[#FFF9F2] rounded-2xl p-4 border border-[#F2E7D8]">
                {[
                  '3 Luxury Print Templates',
                  'Auto-Sync Profile Data',
                  'A4 / A5 / DL Vector PDF',
                  'Scannable QR & Share Link',
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#E2682B] shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" onClick={onUpgrade}>
                  <Crown className="w-4 h-4" /> Upgrade Plan to Unlock
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-[24px] border border-[#EBE4DA] bg-white p-10 text-center space-y-3">
        <div className="w-9 h-9 mx-auto rounded-full border-3 border-[#E2682B] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-[#1E2A5E]">Loading Brochure Studio…</p>
      </div>
    );
  }

  const currentPage = renderedPages[pageIdx] || renderedPages[0];
  const o = doc.overrides;

  return (
    <div className="space-y-4">
      {/* ================= TOP STUDIO TOOLBAR ================= */}
      <div className="bp-card rounded-[24px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1E2A5E] text-[#F2B33D] flex items-center justify-center shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-display font-bold text-[#1E2A5E]">Brochure Studio</h1>
                <Badge variant="gold">{limits.label}</Badge>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    saveState === 'saved'
                      ? 'bg-[#E9F7EF] text-[#1E7E4E]'
                      : saveState === 'saving'
                      ? 'bg-[#FFF3E6] text-[#C85A17]'
                      : saveState === 'error'
                      ? 'bg-[#FDECEC] text-[#B91C1C]'
                      : 'bg-[#EEF2FF] text-[#3730A3]'
                  }`}
                >
                  {saveState === 'saved'
                    ? 'Saved'
                    : saveState === 'saving'
                    ? 'Saving…'
                    : saveState === 'error'
                    ? 'Save error'
                    : 'Unsaved'}
                </span>
              </div>
              <p className="text-xs text-[#5B6280]">
                Edits stay separate from your Business Profile. {renderedPages.length} pages ready.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Completion meter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowChecklist((v) => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EBE4DA] bg-[#FFFBF6] hover:border-[#E2682B] transition-colors"
              >
                <div className="w-16 h-2 rounded-full bg-[#EBE4DA] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E2682B] transition-all"
                    style={{ width: `${completion.percent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#1E2A5E]">
                  {completion.percent}% complete
                </span>
              </button>
              {showChecklist && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#EBE4DA] shadow-xl p-4 z-40">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-[#1E2A5E]">Completion Checklist</p>
                    <button
                      type="button"
                      className="text-[11px] text-[#8E94AC] hover:text-[#1E2A5E]"
                      onClick={() => setShowChecklist(false)}
                    >
                      Close
                    </button>
                  </div>
                  {completion.missing.length === 0 ? (
                    <p className="text-xs text-[#1E7E4E] font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Everything looks print-ready!
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {completion.missing.map((m, i) => (
                        <li key={`${m.key}-${i}`}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab(m.key as EditorTabId);
                              setShowChecklist(false);
                            }}
                            className="w-full text-left text-xs text-[#5B6280] hover:text-[#E2682B] flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E2682B] shrink-0" />
                            <span>{m.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Button variant="secondary" size="sm" onClick={handleSyncFromProfile}>
              <RefreshCw className="w-3.5 h-3.5" /> Sync from profile
            </Button>
            <Button variant="secondary" size="sm" onClick={handleResetToProfile}>
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
            <Button variant="secondary" size="sm" onClick={() => persistDoc(doc, false)}>
              <Save className="w-3.5 h-3.5" /> Save Draft
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCopyShareLink}>
              <Share2 className="w-3.5 h-3.5" /> Share
            </Button>

            {/* Recent downloads */}
            <div className="relative">
              <Button variant="secondary" size="sm" onClick={() => setShowHistory((v) => !v)}>
                <History className="w-3.5 h-3.5" /> History
              </Button>
              {showHistory && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-[#EBE4DA] shadow-xl p-4 z-40">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-[#1E2A5E]">Recent Downloads</p>
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-semibold text-[#E2682B] inline-flex items-center gap-1"
                    >
                      Open public <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {doc.generationHistory.length === 0 ? (
                    <p className="text-xs text-[#8E94AC]">No exports yet. Download your first PDF!</p>
                  ) : (
                    <ul className="space-y-2 max-h-56 overflow-auto">
                      {doc.generationHistory.map((h) => (
                        <li
                          key={h.id}
                          className="text-[11px] p-2.5 rounded-xl bg-[#FFFBF6] border border-[#F2E7D8] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#1E2A5E] truncate">{h.filename}</p>
                            <p className="text-[#8E94AC]">
                              {h.templateName} · {h.format} · {new Date(h.date).toLocaleDateString()}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Button variant="primary" size="sm" onClick={handleDownloadPdf} disabled={exporting}>
              <Download className="w-3.5 h-3.5" />
              {exporting ? 'Preparing…' : 'Download Brochure (PDF)'}
            </Button>
          </div>
        </div>

        {/* Template Strip + Colors + Fonts */}
        <div className="pt-3 border-t border-[#F0EAE1] flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {BROCHURE_TEMPLATES.map((tpl) => {
              const active = doc.theme.templateId === tpl.id;
              const unlocked = limits.allowedTemplates.includes(tpl.id);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#E2682B] bg-[#FFF3E6] text-[#1E2A5E] shadow-xs'
                      : 'border-[#EBE4DA] bg-white text-[#5B6280] hover:border-[#1E2A5E]/30'
                  } ${!unlocked ? 'opacity-65' : ''}`}
                >
                  <span className="flex -space-x-1">
                    {tpl.swatch.slice(0, 2).map((c) => (
                      <span
                        key={c}
                        className="w-3 h-3 rounded-full border border-white"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span>
                    {tpl.code} {tpl.name}
                  </span>
                  {!unlocked && <Lock className="w-3 h-3 text-[#8E94AC]" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            <label
              className={`flex items-center gap-1.5 text-[11px] font-semibold text-[#5B6280] ${
                !limits.allowCustomColors ? 'opacity-50 pointer-events-none' : ''
              }`}
              title={limits.allowCustomColors ? 'Primary color' : 'Custom colors available on Gold+'}
            >
              <span>Primary</span>
              <input
                type="color"
                value={doc.theme.primaryColor}
                disabled={!limits.allowCustomColors}
                onChange={(e) =>
                  updateDoc((p) => ({ ...p, theme: { ...p.theme, primaryColor: e.target.value } }))
                }
                className="w-7 h-7 rounded-lg border border-[#EBE4DA] cursor-pointer p-0"
              />
            </label>
            <label
              className={`flex items-center gap-1.5 text-[11px] font-semibold text-[#5B6280] ${
                !limits.allowCustomColors ? 'opacity-50 pointer-events-none' : ''
              }`}
              title={limits.allowCustomColors ? 'Accent color' : 'Custom colors available on Gold+'}
            >
              <span>Accent</span>
              <input
                type="color"
                value={doc.theme.accentColor}
                disabled={!limits.allowCustomColors}
                onChange={(e) =>
                  updateDoc((p) => ({ ...p, theme: { ...p.theme, accentColor: e.target.value } }))
                }
                className="w-7 h-7 rounded-lg border border-[#EBE4DA] cursor-pointer p-0"
              />
            </label>
            <select
              value={doc.theme.fontPairing}
              onChange={(e) =>
                updateDoc((p) => ({
                  ...p,
                  theme: { ...p.theme, fontPairing: e.target.value as BrochureFontPairingId },
                }))
              }
              className="text-xs font-semibold text-[#1E2A5E] bg-white border border-[#EBE4DA] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#E2682B]"
            >
              {Object.entries(FONT_PAIRINGS).map(([id, f]) => (
                <option key={id} value={id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mobile pane switch */}
      <div className="flex lg:hidden gap-2">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border ${
            mobilePane === 'editor'
              ? 'bg-[#1E2A5E] text-white border-[#1E2A5E]'
              : 'bg-white text-[#5B6280] border-[#EBE4DA]'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border ${
            mobilePane === 'preview'
              ? 'bg-[#1E2A5E] text-white border-[#1E2A5E]'
              : 'bg-white text-[#5B6280] border-[#EBE4DA]'
          }`}
        >
          Live Preview ({renderedPages.length})
        </button>
      </div>

      {/* ================= TWO-PANE WORKSPACE ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT (60% -> 7/12): TABBED EDITOR */}
        <div className={`lg:col-span-7 space-y-4 ${mobilePane === 'preview' ? 'hidden lg:block' : ''}`}>
          {/* Section tabs */}
          <div className="bp-card rounded-[20px] p-2 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {EDITOR_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1E2A5E] text-white shadow-xs'
                      : 'text-[#5B6280] hover:bg-[#FFF5EB] hover:text-[#1E2A5E]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active section form card */}
          <div className="bp-card rounded-[24px] p-5 sm:p-6 space-y-5">
            {/* Include toggle for toggleable sections */}
            {activeTab !== 'design' && activeTab !== 'cover' && (
              <div className="flex items-center justify-between pb-3 border-b border-[#F0EAE1]">
                <div>
                  <h2 className="text-sm font-display font-bold text-[#1E2A5E] capitalize">
                    {EDITOR_TABS.find((t) => t.id === activeTab)?.label} Section
                  </h2>
                  <p className="text-[11px] text-[#8E94AC]">
                    Empty or disabled sections are automatically skipped so pages stay tight.
                  </p>
                </div>
                <Toggle
                  checked={isSectionEnabled(activeTab as BrochureSectionKey)}
                  onChange={() => toggleSection(activeTab as BrochureSectionKey)}
                  label="Include in brochure"
                />
              </div>
            )}

            {/* A. COVER */}
            {activeTab === 'cover' && (
              <div className="space-y-4">
                <h2 className="text-sm font-display font-bold text-[#1E2A5E]">Cover Page</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2.5">
                    <p className="text-xs font-bold text-[#1E2A5E]">Logo</p>
                    <div className="flex items-center gap-3">
                      {o.cover.logoUrl ? (
                        <img
                          src={o.cover.logoUrl}
                          alt="Logo"
                          className="w-14 h-14 rounded-xl object-contain bg-white border border-[#EBE4DA] p-1"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-white border border-dashed border-[#D8CFC3] flex items-center justify-center text-[10px] text-[#8E94AC]">
                          Logo
                        </div>
                      )}
                      <ImageUploadButton
                        label="Upload Logo"
                        onToast={onToast}
                        compact
                        onUploaded={(url) =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, cover: { ...p.overrides.cover, logoUrl: url } },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2.5">
                    <p className="text-xs font-bold text-[#1E2A5E]">Hero Cover Image</p>
                    <div className="flex items-center gap-3">
                      {o.cover.heroImage ? (
                        <img
                          src={o.cover.heroImage}
                          alt="Hero"
                          className="w-20 h-14 rounded-xl object-cover border border-[#EBE4DA]"
                        />
                      ) : (
                        <div className="w-20 h-14 rounded-xl bg-white border border-dashed border-[#D8CFC3] flex items-center justify-center text-[10px] text-[#8E94AC]">
                          Hero
                        </div>
                      )}
                      <ImageUploadButton
                        label="Upload Hero"
                        onToast={onToast}
                        compact
                        onUploaded={(url) =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, cover: { ...p.overrides.cover, heroImage: url } },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Business Name"
                    value={o.cover.businessName}
                    maxLength={80}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, cover: { ...p.overrides.cover, businessName: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Category"
                    value={o.cover.category}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, cover: { ...p.overrides.cover, category: e.target.value } },
                      }))
                    }
                  />
                </div>
                <Input
                  label="Tagline"
                  value={o.cover.tagline}
                  maxLength={120}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, cover: { ...p.overrides.cover, tagline: e.target.value } },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Established Year"
                    value={o.cover.establishedYear}
                    maxLength={4}
                    placeholder="2016"
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, cover: { ...p.overrides.cover, establishedYear: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Edition Label"
                    value={o.cover.editionLabel}
                    placeholder="Brochure 2026"
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, cover: { ...p.overrides.cover, editionLabel: e.target.value } },
                      }))
                    }
                  />
                  <Select
                    label="Price Tier"
                    value={o.cover.priceTier}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, cover: { ...p.overrides.cover, priceTier: e.target.value } },
                      }))
                    }
                    options={[
                      { value: '₹', label: '₹ Budget' },
                      { value: '₹₹', label: '₹₹ Moderate' },
                      { value: '₹₹₹', label: '₹₹₹ Premium' },
                    ]}
                  />
                </div>
              </div>
            )}

            {/* B. ABOUT & FOUNDER */}
            {activeTab === 'about' && (
              <div className="space-y-4">
                <Input
                  label="Section Headline"
                  value={o.about.headline}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, about: { ...p.overrides.about, headline: e.target.value } },
                    }))
                  }
                />
                <div>
                  <Textarea
                    label={`Brand Story (${o.about.story.length}/900)`}
                    rows={5}
                    maxLength={900}
                    value={o.about.story}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, about: { ...p.overrides.about, story: e.target.value } },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Mission"
                    value={o.about.mission}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, about: { ...p.overrides.about, mission: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Vision"
                    value={o.about.vision}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, about: { ...p.overrides.about, vision: e.target.value } },
                      }))
                    }
                  />
                </div>
                <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-3">
                  <p className="text-xs font-bold text-[#1E2A5E]">Founder / Owner Message</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Name"
                      value={o.about.ownerName}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: { ...p.overrides, about: { ...p.overrides.about, ownerName: e.target.value } },
                        }))
                      }
                    />
                    <Input
                      label="Designation"
                      value={o.about.ownerDesignation}
                      onChange={(e) =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            about: { ...p.overrides.about, ownerDesignation: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <Textarea
                    label="Quote / Personal Note"
                    rows={2}
                    value={o.about.ownerQuote}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, about: { ...p.overrides.about, ownerQuote: e.target.value } },
                      }))
                    }
                  />
                  <div className="flex items-center gap-3">
                    {o.about.ownerPhoto && (
                      <img
                        src={o.about.ownerPhoto}
                        alt="Founder"
                        className="w-12 h-12 rounded-full object-cover border border-[#EBE4DA]"
                      />
                    )}
                    <ImageUploadButton
                      label="Upload Owner Photo"
                      compact
                      onToast={onToast}
                      onUploaded={(url) =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: { ...p.overrides, about: { ...p.overrides.about, ownerPhoto: url } },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#1E2A5E]">Core Values ({o.about.values.length}/4)</p>
                    {o.about.values.length < 4 && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              about: {
                                ...p.overrides.about,
                                values: [
                                  ...p.overrides.about.values,
                                  { id: uid('val'), icon: 'award', title: 'New Value', text: 'One line description' },
                                ],
                              },
                            },
                          }))
                        }
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Value
                      </Button>
                    )}
                  </div>
                  {o.about.values.map((val, idx) => (
                    <div key={val.id} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-3">
                        <select
                          value={val.icon}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.about.values];
                              arr[idx] = { ...arr[idx], icon: e.target.value };
                              return { ...p, overrides: { ...p.overrides, about: { ...p.overrides.about, values: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2 py-2 bg-white"
                        >
                          {ICON_OPTIONS.map((ic) => (
                            <option key={ic.value} value={ic.value}>{ic.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-4">
                        <input
                          value={val.title}
                          placeholder="Title"
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.about.values];
                              arr[idx] = { ...arr[idx], title: e.target.value };
                              return { ...p, overrides: { ...p.overrides, about: { ...p.overrides.about, values: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2"
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          value={val.text}
                          placeholder="Short line"
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.about.values];
                              arr[idx] = { ...arr[idx], text: e.target.value };
                              return { ...p, overrides: { ...p.overrides, about: { ...p.overrides.about, values: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              about: {
                                ...p.overrides.about,
                                values: p.overrides.about.values.filter((v) => v.id !== val.id),
                              },
                            },
                          }))
                        }
                        className="col-span-1 text-[#B91C1C] hover:bg-[#FDECEC] rounded-lg p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* C. HIGHLIGHTS & STATS */}
            {activeTab === 'highlights' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#1E2A5E]">
                      Why Choose Us ({o.highlights.items.length}/6)
                    </p>
                    {o.highlights.items.length < 6 && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              highlights: {
                                ...p.overrides.highlights,
                                items: [
                                  ...p.overrides.highlights.items,
                                  { id: uid('hl'), icon: 'sparkles', title: 'Highlight', text: 'Short supporting benefit' },
                                ],
                              },
                            },
                          }))
                        }
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </Button>
                    )}
                  </div>
                  {o.highlights.items.map((item, idx) => (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-[#FFFBF6] border border-[#F0EAE1]">
                      <div className="col-span-3">
                        <select
                          value={item.icon}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.highlights.items];
                              arr[idx] = { ...arr[idx], icon: e.target.value };
                              return { ...p, overrides: { ...p.overrides, highlights: { ...p.overrides.highlights, items: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2 py-2 bg-white"
                        >
                          {ICON_OPTIONS.map((ic) => (
                            <option key={ic.value} value={ic.value}>{ic.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-4">
                        <input
                          value={item.title}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.highlights.items];
                              arr[idx] = { ...arr[idx], title: e.target.value };
                              return { ...p, overrides: { ...p.overrides, highlights: { ...p.overrides.highlights, items: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          value={item.text}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.highlights.items];
                              arr[idx] = { ...arr[idx], text: e.target.value };
                              return { ...p, overrides: { ...p.overrides, highlights: { ...p.overrides.highlights, items: arr } } };
                            })
                          }
                          className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              highlights: {
                                ...p.overrides.highlights,
                                items: p.overrides.highlights.items.filter((x) => x.id !== item.id),
                              },
                            },
                          }))
                        }
                        className="col-span-1 text-[#B91C1C] p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#1E2A5E]">Key Stats ({o.highlights.stats.length}/5)</p>
                    {o.highlights.stats.length < 5 && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              highlights: {
                                ...p.overrides.highlights,
                                stats: [...p.overrides.highlights.stats, { id: uid('st'), value: '100+', label: 'Metric' }],
                              },
                            },
                          }))
                        }
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Stat
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {o.highlights.stats.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-2 p-2 rounded-xl bg-[#FFFBF6] border border-[#F0EAE1]">
                        <input
                          value={st.value}
                          placeholder="10+"
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.highlights.stats];
                              arr[idx] = { ...arr[idx], value: e.target.value };
                              return { ...p, overrides: { ...p.overrides, highlights: { ...p.overrides.highlights, stats: arr } } };
                            })
                          }
                          className="w-20 text-xs font-bold border border-[#EBE4DA] rounded-lg px-2 py-1.5 bg-white"
                        />
                        <input
                          value={st.label}
                          placeholder="Years"
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.highlights.stats];
                              arr[idx] = { ...arr[idx], label: e.target.value };
                              return { ...p, overrides: { ...p.overrides, highlights: { ...p.overrides.highlights, stats: arr } } };
                            })
                          }
                          className="flex-1 text-xs border border-[#EBE4DA] rounded-lg px-2 py-1.5 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDoc((p) => ({
                              ...p,
                              overrides: {
                                ...p.overrides,
                                highlights: {
                                  ...p.overrides.highlights,
                                  stats: p.overrides.highlights.stats.filter((x) => x.id !== st.id),
                                },
                              },
                            }))
                          }
                          className="text-[#B91C1C] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* D. SERVICES */}
            {activeTab === 'services' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Services ({o.services.length}/8)</p>
                  {o.services.length < 8 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            services: [
                              ...p.overrides.services,
                              { id: uid('srv'), title: 'New Service', description: '', price: 0, popular: false },
                            ],
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Service
                    </Button>
                  )}
                </div>
                {o.services.map((srv, idx) => (
                  <div key={srv.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        value={srv.title}
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.services];
                            arr[idx] = { ...arr[idx], title: e.target.value };
                            return { ...p, overrides: { ...p.overrides, services: arr } };
                          })
                        }
                        className="flex-1 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        type="number"
                        value={srv.price ?? ''}
                        placeholder="Price ₹"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.services];
                            arr[idx] = { ...arr[idx], price: Number(e.target.value) || 0 };
                            return { ...p, overrides: { ...p.overrides, services: arr } };
                          })
                        }
                        className="w-24 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, services: p.overrides.services.filter((x) => x.id !== srv.id) },
                          }))
                        }
                        className="text-[#B91C1C] p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={srv.description}
                      placeholder="Short description..."
                      onChange={(e) =>
                        updateDoc((p) => {
                          const arr = [...p.overrides.services];
                          arr[idx] = { ...arr[idx], description: e.target.value };
                          return { ...p, overrides: { ...p.overrides, services: arr } };
                        })
                      }
                      className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {srv.image && (
                          <img src={srv.image} alt={srv.title} className="w-10 h-10 rounded-lg object-cover border" />
                        )}
                        <ImageUploadButton
                          label="Photo"
                          compact
                          onToast={onToast}
                          onUploaded={(url) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.services];
                              arr[idx] = { ...arr[idx], image: url };
                              return { ...p, overrides: { ...p.overrides, services: arr } };
                            })
                          }
                        />
                      </div>
                      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1E2A5E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(srv.popular)}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.services];
                              arr[idx] = { ...arr[idx], popular: e.target.checked };
                              return { ...p, overrides: { ...p.overrides, services: arr } };
                            })
                          }
                        />
                        Popular
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* E. PRODUCTS */}
            {activeTab === 'products' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Products / Catalog ({o.products.length}/12)</p>
                  {o.products.length < 12 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            products: [
                              ...p.overrides.products,
                              { id: uid('prd'), title: 'New Item', description: '', price: 0, category: '' },
                            ],
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </Button>
                  )}
                </div>
                {o.products.map((prd, idx) => (
                  <div key={prd.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2.5">
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        value={prd.title}
                        placeholder="Item name"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.products];
                            arr[idx] = { ...arr[idx], title: e.target.value };
                            return { ...p, overrides: { ...p.overrides, products: arr } };
                          })
                        }
                        className="col-span-5 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        value={prd.category || ''}
                        placeholder="Category"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.products];
                            arr[idx] = { ...arr[idx], category: e.target.value };
                            return { ...p, overrides: { ...p.overrides, products: arr } };
                          })
                        }
                        className="col-span-3 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        type="number"
                        value={prd.price ?? ''}
                        placeholder="₹"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.products];
                            arr[idx] = { ...arr[idx], price: Number(e.target.value) || 0 };
                            return { ...p, overrides: { ...p.overrides, products: arr } };
                          })
                        }
                        className="col-span-3 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, products: p.overrides.products.filter((x) => x.id !== prd.id) },
                          }))
                        }
                        className="col-span-1 text-[#B91C1C] p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        value={prd.description}
                        placeholder="Short description"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.products];
                            arr[idx] = { ...arr[idx], description: e.target.value };
                            return { ...p, overrides: { ...p.overrides, products: arr } };
                          })
                        }
                        className="flex-1 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      {prd.image && <img src={prd.image} alt={prd.title} className="w-9 h-9 rounded-lg object-cover border" />}
                      <ImageUploadButton
                        label="Photo"
                        compact
                        onToast={onToast}
                        onUploaded={(url) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.products];
                            arr[idx] = { ...arr[idx], image: url };
                            return { ...p, overrides: { ...p.overrides, products: arr } };
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* F. OFFERS */}
            {activeTab === 'offers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Special Offers ({o.offers.length}/3)</p>
                  {o.offers.length < 3 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            offers: [
                              ...p.overrides.offers,
                              { id: uid('ofr'), title: 'Exclusive Offer', discount: '20% OFF', validity: 'Dec 2026', terms: 'Valid on direct bookings', code: 'BIZPOT20' },
                            ],
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Offer
                    </Button>
                  )}
                </div>
                {o.offers.map((ofr, idx) => (
                  <div key={ofr.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2.5">
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        value={ofr.title}
                        placeholder="Offer title"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.offers];
                            arr[idx] = { ...arr[idx], title: e.target.value };
                            return { ...p, overrides: { ...p.overrides, offers: arr } };
                          })
                        }
                        className="col-span-7 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        value={ofr.discount}
                        placeholder="25% OFF"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.offers];
                            arr[idx] = { ...arr[idx], discount: e.target.value };
                            return { ...p, overrides: { ...p.overrides, offers: arr } };
                          })
                        }
                        className="col-span-4 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, offers: p.overrides.offers.filter((x) => x.id !== ofr.id) },
                          }))
                        }
                        className="col-span-1 text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={ofr.code}
                        placeholder="Coupon code"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.offers];
                            arr[idx] = { ...arr[idx], code: e.target.value };
                            return { ...p, overrides: { ...p.overrides, offers: arr } };
                          })
                        }
                        className="text-xs font-mono border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        value={ofr.validity}
                        placeholder="Valid until"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.offers];
                            arr[idx] = { ...arr[idx], validity: e.target.value };
                            return { ...p, overrides: { ...p.overrides, offers: arr } };
                          })
                        }
                        className="text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                    </div>
                    <input
                      value={ofr.terms}
                      placeholder="Terms & conditions"
                      onChange={(e) =>
                        updateDoc((p) => {
                          const arr = [...p.overrides.offers];
                          arr[idx] = { ...arr[idx], terms: e.target.value };
                          return { ...p, overrides: { ...p.overrides, offers: arr } };
                        })
                      }
                      className="w-full text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* G. GALLERY */}
            {activeTab === 'gallery' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Gallery ({o.gallery.length}/12)</p>
                  {o.gallery.length < 12 && (
                    <ImageUploadButton
                      label="Add Photo"
                      onToast={onToast}
                      onUploaded={(url) =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            gallery: [
                              ...p.overrides.gallery,
                              { id: uid('gal'), url, caption: '', isHero: p.overrides.gallery.length === 0 },
                            ],
                          },
                        }))
                      }
                    />
                  )}
                </div>
                <div className="space-y-2.5">
                  {o.gallery.map((img, idx) => (
                    <div key={img.id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1]">
                      <img src={img.url} alt={img.caption || 'Gallery'} className="w-16 h-12 rounded-xl object-cover border shrink-0" />
                      <input
                        value={img.caption}
                        placeholder="Caption..."
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.gallery];
                            arr[idx] = { ...arr[idx], caption: e.target.value };
                            return { ...p, overrides: { ...p.overrides, gallery: arr } };
                          })
                        }
                        className="flex-1 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white min-w-0"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              cover: { ...p.overrides.cover, heroImage: img.url },
                              gallery: p.overrides.gallery.map((g) => ({ ...g, isHero: g.id === img.id })),
                            },
                          }))
                        }
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                          img.isHero
                            ? 'bg-[#E2682B] text-white border-[#E2682B]'
                            : 'bg-white text-[#5B6280] border-[#EBE4DA]'
                        }`}
                      >
                        {img.isHero ? 'Hero' : 'Set Hero'}
                      </button>
                      <div className="flex flex-col">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.gallery];
                              [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                              return { ...p, overrides: { ...p.overrides, gallery: arr } };
                            })
                          }
                          className="text-[#5B6280] disabled:opacity-25"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === o.gallery.length - 1}
                          onClick={() =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.gallery];
                              [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                              return { ...p, overrides: { ...p.overrides, gallery: arr } };
                            })
                          }
                          className="text-[#5B6280] disabled:opacity-25"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, gallery: p.overrides.gallery.filter((x) => x.id !== img.id) },
                          }))
                        }
                        className="text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* H. TESTIMONIALS */}
            {activeTab === 'testimonials' && (
              <div className="space-y-3">
                <p className="text-xs text-[#5B6280]">
                  Select up to 4 customer reviews from your BizPot profile. Average rating:{' '}
                  <strong className="text-[#1E2A5E]">{o.testimonials.avgRating.toFixed(1)}★</strong>
                </p>
                {reviews.length === 0 && (
                  <p className="text-xs text-[#8E94AC] bg-[#FFFBF6] p-4 rounded-xl border border-[#F0EAE1]">
                    No reviews synced yet.
                  </p>
                )}
                {reviews.map((rev) => {
                  const selected = o.testimonials.selectedIds.includes(rev.id);
                  return (
                    <button
                      key={rev.id}
                      type="button"
                      onClick={() =>
                        updateDoc((p) => {
                          const exists = p.overrides.testimonials.selectedIds.includes(rev.id);
                          let nextIds = exists
                            ? p.overrides.testimonials.selectedIds.filter((id) => id !== rev.id)
                            : [...p.overrides.testimonials.selectedIds, rev.id].slice(0, 4);
                          const items = reviews
                            .filter((r) => nextIds.includes(r.id))
                            .map((r) => ({ id: r.id, name: r.userName, rating: r.rating, text: r.text || r.title, date: r.date }));
                          const avgRating = items.length
                            ? Number((items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1))
                            : listing?.rating || 0;
                          return {
                            ...p,
                            overrides: { ...p.overrides, testimonials: { selectedIds: nextIds, items, avgRating } },
                          };
                        })
                      }
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                        selected ? 'border-[#E2682B] bg-[#FFF3E6]' : 'border-[#EBE4DA] bg-white hover:border-[#1E2A5E]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1E2A5E]">{rev.userName}</span>
                        <span className="text-xs font-bold text-[#E2682B] flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-current" /> {rev.rating}
                          {selected && <Check className="w-3.5 h-3.5 text-[#1E7E4E] ml-1" />}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B6280] mt-1 line-clamp-2">{rev.text || rev.title}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* I. AWARDS & CLIENTS */}
            {activeTab === 'awards' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#1E2A5E]">Certifications & Awards ({o.awards.items.length})</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            awards: {
                              ...p.overrides.awards,
                              items: [...p.overrides.awards.items, { id: uid('awd'), name: 'Award Title', issuer: 'Issuer', year: '2026' }],
                            },
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Award
                    </Button>
                  </div>
                  {o.awards.items.map((awd, idx) => (
                    <div key={awd.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        value={awd.name}
                        placeholder="Award name"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.awards.items];
                            arr[idx] = { ...arr[idx], name: e.target.value };
                            return { ...p, overrides: { ...p.overrides, awards: { ...p.overrides.awards, items: arr } } };
                          })
                        }
                        className="col-span-5 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2"
                      />
                      <input
                        value={awd.issuer}
                        placeholder="Issuer"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.awards.items];
                            arr[idx] = { ...arr[idx], issuer: e.target.value };
                            return { ...p, overrides: { ...p.overrides, awards: { ...p.overrides.awards, items: arr } } };
                          })
                        }
                        className="col-span-4 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2"
                      />
                      <input
                        value={awd.year}
                        placeholder="2026"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.awards.items];
                            arr[idx] = { ...arr[idx], year: e.target.value };
                            return { ...p, overrides: { ...p.overrides, awards: { ...p.overrides.awards, items: arr } } };
                          })
                        }
                        className="col-span-2 text-xs border border-[#EBE4DA] rounded-xl px-2 py-2"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              awards: { ...p.overrides.awards, items: p.overrides.awards.items.filter((x) => x.id !== awd.id) },
                            },
                          }))
                        }
                        className="col-span-1 text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#1E2A5E]">Clients & Partners ({o.awards.clients.length}/8)</p>
                    {o.awards.clients.length < 8 && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: {
                              ...p.overrides,
                              awards: {
                                ...p.overrides.awards,
                                clients: [...p.overrides.awards.clients, { id: uid('cli'), name: 'Partner Name' }],
                              },
                            },
                          }))
                        }
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Partner
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {o.awards.clients.map((cli, idx) => (
                      <div key={cli.id} className="flex items-center gap-2 p-2 rounded-xl bg-[#FFFBF6] border border-[#F0EAE1]">
                        <input
                          value={cli.name}
                          onChange={(e) =>
                            updateDoc((p) => {
                              const arr = [...p.overrides.awards.clients];
                              arr[idx] = { ...arr[idx], name: e.target.value };
                              return { ...p, overrides: { ...p.overrides, awards: { ...p.overrides.awards, clients: arr } } };
                            })
                          }
                          className="flex-1 text-xs border border-[#EBE4DA] rounded-lg px-2 py-1.5 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDoc((p) => ({
                              ...p,
                              overrides: {
                                ...p.overrides,
                                awards: { ...p.overrides.awards, clients: p.overrides.awards.clients.filter((x) => x.id !== cli.id) },
                              },
                            }))
                          }
                          className="text-[#B91C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* J. TEAM */}
            {activeTab === 'team' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Team Members ({o.team.length}/6)</p>
                  {o.team.length < 6 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            team: [...p.overrides.team, { id: uid('tm'), name: 'Team Member', role: 'Role' }],
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Member
                    </Button>
                  )}
                </div>
                {o.team.map((tm, idx) => (
                  <div key={tm.id} className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1]">
                    {tm.photo ? (
                      <img src={tm.photo} alt={tm.name} className="w-10 h-10 rounded-full object-cover border shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-white border border-dashed border-[#D8CFC3] shrink-0" />
                    )}
                    <input
                      value={tm.name}
                      placeholder="Full name"
                      onChange={(e) =>
                        updateDoc((p) => {
                          const arr = [...p.overrides.team];
                          arr[idx] = { ...arr[idx], name: e.target.value };
                          return { ...p, overrides: { ...p.overrides, team: arr } };
                        })
                      }
                      className="flex-1 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white min-w-0"
                    />
                    <input
                      value={tm.role}
                      placeholder="Role"
                      onChange={(e) =>
                        updateDoc((p) => {
                          const arr = [...p.overrides.team];
                          arr[idx] = { ...arr[idx], role: e.target.value };
                          return { ...p, overrides: { ...p.overrides, team: arr } };
                        })
                      }
                      className="flex-1 text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white min-w-0"
                    />
                    <ImageUploadButton
                      label="Photo"
                      compact
                      onToast={onToast}
                      onUploaded={(url) =>
                        updateDoc((p) => {
                          const arr = [...p.overrides.team];
                          arr[idx] = { ...arr[idx], photo: url };
                          return { ...p, overrides: { ...p.overrides, team: arr } };
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: { ...p.overrides, team: p.overrides.team.filter((x) => x.id !== tm.id) },
                        }))
                      }
                      className="text-[#B91C1C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* K. EVENTS */}
            {activeTab === 'events' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1E2A5E]">Upcoming Events ({o.events.length}/4)</p>
                  {o.events.length < 4 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            events: [
                              ...p.overrides.events,
                              { id: uid('evt'), title: 'New Event', date: '2026-12-25', time: '7:00 PM', venue: o.contact.address || 'Main Venue', price: 0 },
                            ],
                          },
                        }))
                      }
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Event
                    </Button>
                  )}
                </div>
                {o.events.map((evt, idx) => (
                  <div key={evt.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        value={evt.title}
                        placeholder="Event title"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.events];
                            arr[idx] = { ...arr[idx], title: e.target.value };
                            return { ...p, overrides: { ...p.overrides, events: arr } };
                          })
                        }
                        className="flex-1 text-xs font-bold border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDoc((p) => ({
                            ...p,
                            overrides: { ...p.overrides, events: p.overrides.events.filter((x) => x.id !== evt.id) },
                          }))
                        }
                        className="text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={evt.date}
                        placeholder="Date"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.events];
                            arr[idx] = { ...arr[idx], date: e.target.value };
                            return { ...p, overrides: { ...p.overrides, events: arr } };
                          })
                        }
                        className="text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        value={evt.time}
                        placeholder="Time"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.events];
                            arr[idx] = { ...arr[idx], time: e.target.value };
                            return { ...p, overrides: { ...p.overrides, events: arr } };
                          })
                        }
                        className="text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                      <input
                        type="number"
                        value={evt.price}
                        placeholder="₹"
                        onChange={(e) =>
                          updateDoc((p) => {
                            const arr = [...p.overrides.events];
                            arr[idx] = { ...arr[idx], price: Number(e.target.value) || 0 };
                            return { ...p, overrides: { ...p.overrides, events: arr } };
                          })
                        }
                        className="text-xs border border-[#EBE4DA] rounded-xl px-2.5 py-2 bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* L. CONTACT & LOCATION */}
            {activeTab === 'contact' && (
              <div className="space-y-4">
                <Textarea
                  label="Full Address"
                  rows={2}
                  value={o.contact.address}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, contact: { ...p.overrides.contact, address: e.target.value } },
                    }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Phone"
                    value={o.contact.phone}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, phone: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="WhatsApp"
                    value={o.contact.whatsapp}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, whatsapp: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Email"
                    value={o.contact.email}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, email: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Website"
                    value={o.contact.website}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, website: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Instagram Handle / URL"
                    value={o.contact.instagram}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, instagram: e.target.value } },
                      }))
                    }
                  />
                  <Input
                    label="Public QR Target URL"
                    value={o.contact.qrUrl}
                    disabled={!limits.allowQrCode}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        overrides: { ...p.overrides, contact: { ...p.overrides.contact, qrUrl: e.target.value } },
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#1E2A5E]">Amenities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {o.contact.amenities.map((am) => (
                      <span
                        key={am}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3E6] text-[#1E2A5E] text-xs font-semibold"
                      >
                        {am}
                        <button
                          type="button"
                          onClick={() =>
                            updateDoc((p) => ({
                              ...p,
                              overrides: {
                                ...p.overrides,
                                contact: {
                                  ...p.overrides.contact,
                                  amenities: p.overrides.contact.amenities.filter((x) => x !== am),
                                },
                              },
                            }))
                          }
                          className="text-[#E2682B]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={amenityDraft}
                      placeholder="Add amenity (e.g. Valet Parking)"
                      onChange={(e) => setAmenityDraft(e.target.value)}
                      className="flex-1 text-xs border border-[#EBE4DA] rounded-xl px-3 py-2"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const val = amenityDraft.trim();
                        if (!val) return;
                        updateDoc((p) => ({
                          ...p,
                          overrides: {
                            ...p.overrides,
                            contact: { ...p.overrides.contact, amenities: [...p.overrides.contact.amenities, val] },
                          },
                        }));
                        setAmenityDraft('');
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* M. CLOSING */}
            {activeTab === 'closing' && (
              <div className="space-y-4">
                <Input
                  label="Closing CTA Headline"
                  value={o.closing.ctaHeadline}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, closing: { ...p.overrides.closing, ctaHeadline: e.target.value } },
                    }))
                  }
                />
                <Textarea
                  label="Subtext"
                  rows={2}
                  value={o.closing.ctaSubtext}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, closing: { ...p.overrides.closing, ctaSubtext: e.target.value } },
                    }))
                  }
                />
                <Input
                  label="CTA Button Label"
                  value={o.closing.ctaActionLabel}
                  onChange={(e) =>
                    updateDoc((p) => ({
                      ...p,
                      overrides: { ...p.overrides, closing: { ...p.overrides.closing, ctaActionLabel: e.target.value } },
                    }))
                  }
                />
                <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#1E2A5E]">Remove "Powered by BizPot" footer</p>
                    <p className="text-[11px] text-[#8E94AC]">
                      {limits.allowRemoveBranding ? 'Included in your Platinum plan.' : 'Available on Platinum plan.'}
                    </p>
                  </div>
                  <Toggle
                    checked={limits.allowRemoveBranding && doc.theme.removeBizpotBranding}
                    disabled={!limits.allowRemoveBranding}
                    onChange={(checked) =>
                      updateDoc((p) => ({ ...p, theme: { ...p.theme, removeBizpotBranding: checked } }))
                    }
                  />
                </div>
              </div>
            )}

            {/* N. DESIGN & SECTION ORDER */}
            {activeTab === 'design' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select
                    label="Page Size"
                    value={doc.theme.pageSize}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        theme: { ...p.theme, pageSize: e.target.value as BrochurePageSize },
                      }))
                    }
                    options={[
                      { value: 'A4', label: 'A4 (210 × 297 mm)' },
                      { value: 'A5', label: 'A5 (148 × 210 mm)' },
                      { value: 'DL', label: 'DL Tri-fold (99 × 210 mm)' },
                    ]}
                  />
                  <Select
                    label="Color Mode"
                    value={doc.theme.colorMode}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        theme: { ...p.theme, colorMode: e.target.value as 'rgb' | 'print' },
                      }))
                    }
                    options={[
                      { value: 'rgb', label: 'RGB (Digital / Screen)' },
                      { value: 'print', label: 'Print-Ready' },
                    ]}
                  />
                  <Select
                    label="Language"
                    value={doc.theme.language}
                    disabled={!limits.allowMultiLanguage}
                    onChange={(e) =>
                      updateDoc((p) => ({
                        ...p,
                        theme: { ...p.theme, language: e.target.value as BrochureLanguage },
                      }))
                    }
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'hi', label: 'Hindi (Platinum)' },
                      { value: 'gu', label: 'Gujarati (Platinum)' },
                    ]}
                  />
                </div>

                <div className="flex flex-wrap gap-5 p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1]">
                  <Toggle
                    checked={doc.theme.showPageNumbers}
                    onChange={(checked) => updateDoc((p) => ({ ...p, theme: { ...p.theme, showPageNumbers: checked } }))}
                    label="Show page numbers"
                  />
                  <Toggle
                    checked={limits.allowBleedMarks && doc.theme.showBleedMarks}
                    disabled={!limits.allowBleedMarks}
                    onChange={(checked) => updateDoc((p) => ({ ...p, theme: { ...p.theme, showBleedMarks: checked } }))}
                    label="3 mm bleed & crop marks"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleApplyTemplatePresetColors(doc.theme.templateId)}
                  >
                    Restore Template Colors
                  </Button>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#1E2A5E]">Section Order & Visibility</p>
                  {doc.sectionsOrder.map((sec, idx) => (
                    <div
                      key={sec.key}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#FFFBF6] border border-[#F0EAE1]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-[#8E94AC] w-5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-semibold text-[#1E2A5E]">{sec.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0 || sec.key === 'cover'}
                          onClick={() => moveSection(idx, -1)}
                          className="p-1 text-[#5B6280] disabled:opacity-25 hover:text-[#1E2A5E]"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === doc.sectionsOrder.length - 1 || sec.key === 'cover'}
                          onClick={() => moveSection(idx, 1)}
                          className="p-1 text-[#5B6280] disabled:opacity-25 hover:text-[#1E2A5E]"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <Toggle
                          checked={sec.enabled}
                          disabled={sec.key === 'cover'}
                          onChange={() => toggleSection(sec.key)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (40% -> 5/12): STICKY LIVE PREVIEW */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-24 space-y-3 ${
            mobilePane === 'editor' ? 'hidden lg:block' : ''
          }`}
        >
          <div className="bp-card rounded-[24px] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pageIdx <= 0}
                  onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-lg border border-[#EBE4DA] bg-white disabled:opacity-35 hover:border-[#E2682B]"
                >
                  <ChevronLeft className="w-4 h-4 text-[#1E2A5E]" />
                </button>
                <span className="text-xs font-bold text-[#1E2A5E] px-2">
                  Page {pageIdx + 1} / {renderedPages.length}
                </span>
                <button
                  type="button"
                  disabled={pageIdx >= renderedPages.length - 1}
                  onClick={() => setPageIdx((i) => Math.min(renderedPages.length - 1, i + 1))}
                  className="p-1.5 rounded-lg border border-[#EBE4DA] bg-white disabled:opacity-35 hover:border-[#E2682B]"
                >
                  <ChevronRight className="w-4 h-4 text-[#1E2A5E]" />
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.08).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[#EBE4DA] bg-white hover:border-[#E2682B]"
                >
                  <ZoomOut className="w-3.5 h-3.5 text-[#1E2A5E]" />
                </button>
                <span className="text-[11px] font-mono text-[#5B6280] w-10 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(0.85, Number((z + 0.08).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[#EBE4DA] bg-white hover:border-[#E2682B]"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-[#1E2A5E]" />
                </button>
              </div>
            </div>

            {/* Scaled A4 frame */}
            <div className="rounded-2xl bg-[#EAE4DC] p-4 flex items-center justify-center overflow-auto max-h-[680px]">
              {currentPage && (
                <div
                  className="relative shadow-2xl bg-white overflow-hidden rounded-sm shrink-0 group"
                  style={{ width: A4_W * zoom, height: A4_H * zoom }}
                >
                  <button
                    type="button"
                    onClick={() => removePreviewPage(currentPage.id, currentPage.label)}
                    title={currentPage.id === 'cover' ? 'Cover page is required' : `Remove ${currentPage.label} page`}
                    className={`absolute top-2.5 right-2.5 z-20 p-1.5 rounded-full shadow-md border transition-all ${
                      currentPage.id === 'cover'
                        ? 'bg-white/75 text-[#8E94AC] border-[#EBE4DA] opacity-60 cursor-not-allowed'
                        : 'bg-white/95 text-[#B91C1C] border-[#FECACA] hover:bg-[#B91C1C] hover:text-white'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div
                    style={{
                      width: A4_W,
                      height: A4_H,
                      transform: `scale(${zoom})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    {currentPage.node}
                  </div>
                </div>
              )}
            </div>

            {/* Page thumbnails */}
            <div className="flex items-center gap-2.5 overflow-x-auto pt-2 pr-2 pb-1 no-scrollbar">
              {renderedPages.map((pg, idx) => (
                <div key={pg.id} className="relative shrink-0 group">
                  <button
                    type="button"
                    onClick={() => setPageIdx(idx)}
                    className={`block rounded-lg overflow-hidden border-2 transition-all ${
                      idx === pageIdx ? 'border-[#E2682B] shadow-md' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                    title={pg.label}
                  >
                    <div className="bg-white" style={{ width: A4_W * 0.075, height: A4_H * 0.075 }}>
                      <div
                        style={{
                          width: A4_W,
                          height: A4_H,
                          transform: 'scale(0.075)',
                          transformOrigin: 'top left',
                          pointerEvents: 'none',
                        }}
                      >
                        {pg.node}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePreviewPage(pg.id, pg.label);
                    }}
                    title={pg.id === 'cover' ? 'Cover page is required' : `Remove ${pg.label} page`}
                    className={`absolute -top-1.5 -right-1.5 z-10 w-5 h-5 rounded-full flex items-center justify-center shadow border transition-all ${
                      pg.id === 'cover'
                        ? 'bg-white text-[#9CA3AF] border-[#E5E7EB] opacity-50 cursor-not-allowed'
                        : 'bg-white text-[#B91C1C] border-[#FECACA] hover:bg-[#B91C1C] hover:text-white'
                    }`}
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Off-screen full-resolution WYSIWYG container used for crisp vector PDF export */}
      <div
        ref={printContainerRef}
        aria-hidden="true"
        style={{ position: 'fixed', left: '-99999px', top: 0, width: A4_W, pointerEvents: 'none' }}
      >
        {renderedPages.map((pg) => (
          <div key={pg.id} className="bp-brochure-print-page">
            {pg.node}
          </div>
        ))}
      </div>
    </div>
  );
}
