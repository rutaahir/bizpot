import React from 'react';
import {
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  Mail,
  MapPin,
  Phone,
  Shield,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { BROCHURE_LABELS, FONT_PAIRINGS } from '../../lib/brochure/config';
import { getContrastText, hexToRgba } from '../../lib/brochure/mapper';
import type { BrochureDocumentRecord, BrochureSectionKey } from '../../lib/brochure/types';
import { QrCodeSvg } from './QrCodeSvg';

export const A4_W = 794;
export const A4_H = 1123;

function BrochureIcon({ name, color, size = 18 }: { name?: string; color: string; size?: number }) {
  const props = { size, color, strokeWidth: 1.9 };
  switch ((name || '').toLowerCase()) {
    case 'award':
      return <Award {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'star':
      return <Star {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'trending':
      return <TrendingUp {...props} />;
    case 'check':
      return <CheckCircle2 {...props} />;
    default:
      return <Sparkles {...props} />;
  }
}

function SafeBrochureImage({
  src,
  alt,
  fallbackText,
  primary,
  accent,
  className = '',
  style,
}: {
  src?: string;
  alt: string;
  fallbackText?: string;
  primary: string;
  accent: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center font-bold uppercase tracking-widest ${className}`}
        style={{
          background: `linear-gradient(135deg, ${hexToRgba(primary, 0.14)}, ${hexToRgba(accent, 0.22)})`,
          color: primary,
          ...style,
        }}
      >
        <span className="text-xs px-3 text-center opacity-80">{fallbackText || alt}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={`object-cover ${className}`} style={style} crossOrigin="anonymous" />;
}

export interface RenderedBrochurePage {
  id: string;
  label: string;
  node: React.ReactNode;
}

export function buildBrochurePages(
  doc: BrochureDocumentRecord,
  options?: { allowQr?: boolean; allowRemoveBranding?: boolean }
): RenderedBrochurePage[] {
  const { theme, overrides, sectionsOrder } = doc;
  const tpl = theme.templateId || 'royal-heritage';
  const primary = theme.primaryColor || '#1E2A5E';
  const accent = theme.accentColor || '#C99A2E';
  const primaryText = getContrastText(primary);
  const accentText = getContrastText(accent);
  const fonts = FONT_PAIRINGS[theme.fontPairing || 'heritage'] || FONT_PAIRINGS.heritage;
  const t = BROCHURE_LABELS[theme.language || 'en'] || BROCHURE_LABELS.en;
  const showQr = options?.allowQr !== false;
  const showBizpotFooter = !(theme.removeBizpotBranding && options?.allowRemoveBranding);

  const isHeritage = tpl === 'royal-heritage';
  const isMinimal = tpl === 'modern-minimal';
  const isBold = tpl === 'vibrant-bold';

  const pageBg = isHeritage ? '#FDF9F2' : isMinimal ? '#FFFFFF' : '#FFFBF6';
  const inkDark = isMinimal ? '#111827' : '#1B2140';
  const inkMuted = '#5B6280';

  const isEnabled = (key: BrochureSectionKey) =>
    sectionsOrder.find((s) => s.key === key)?.enabled ?? true;

  const pageShell = (
    content: React.ReactNode,
    pageNum: number,
    totalPlaceholder: string,
    sectionTitle?: string
  ) => (
    <div
      className="bp-brochure-print-page relative flex flex-col justify-between overflow-hidden select-none"
      style={{
        width: A4_W,
        height: A4_H,
        backgroundColor: pageBg,
        fontFamily: fonts.body,
        color: inkDark,
        backgroundImage: isHeritage
          ? `radial-gradient(circle at 90% 8%, ${hexToRgba(accent, 0.08)}, transparent 40%), radial-gradient(circle at 10% 92%, ${hexToRgba(primary, 0.06)}, transparent 40%)`
          : isBold
          ? `radial-gradient(circle at 100% 0%, ${hexToRgba(accent, 0.09)}, transparent 36%)`
          : 'none',
      }}
    >
      {/* Top ornamental / header bar */}
      <div
        className="flex items-center justify-between px-14 pt-10 pb-3 shrink-0"
        style={{ borderBottom: `1px solid ${hexToRgba(primary, isMinimal ? 0.14 : 0.12)}` }}
      >
        <span
          className="text-[10px] font-bold uppercase tracking-[0.22em] truncate max-w-[420px]"
          style={{ color: primary }}
        >
          {overrides.cover.businessName}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
          {sectionTitle || overrides.cover.editionLabel}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-14 py-8 overflow-hidden">{content}</div>

      {/* Footer */}
      <div
        className="flex items-center justify-between px-14 py-5 shrink-0 text-[10px]"
        style={{ borderTop: `1px solid ${hexToRgba(primary, 0.1)}`, color: inkMuted }}
      >
        <span className="truncate max-w-[320px]">
          {overrides.cover.tagline} · {overrides.contact.website || 'BizPot Verified'}
        </span>
        {theme.showPageNumbers && (
          <span className="font-bold tracking-widest tabular-nums" style={{ color: primary }}>
            {String(pageNum).padStart(2, '0')} / {totalPlaceholder}
          </span>
        )}
      </div>
    </div>
  );

  const sectionHeading = (num: string, title: string, subtitle?: string) => (
    <div className="mb-7">
      <div className="flex items-center gap-3 mb-2">
        <span
          className="text-[11px] font-bold tracking-[0.25em] uppercase px-2.5 py-1"
          style={{
            backgroundColor: isBold ? primary : isHeritage ? hexToRgba(accent, 0.16) : 'transparent',
            color: isBold ? primaryText : isHeritage ? primary : accent,
            borderRadius: isMinimal ? 0 : 999,
            border: isMinimal ? `1px solid ${accent}` : 'none',
          }}
        >
          {num}
        </span>
        <span className="h-[1px] flex-1" style={{ backgroundColor: hexToRgba(accent, 0.45) }} />
      </div>
      <h2
        className="leading-[1.1] tracking-tight"
        style={{
          fontFamily: fonts.display,
          fontSize: isMinimal ? 42 : 34,
          fontWeight: 700,
          color: primary,
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-xs leading-relaxed max-w-xl" style={{ color: inkMuted }}>
          {subtitle}
        </p>
      )}
    </div>
  );

  const rawPages: { id: string; label: string; isCover?: boolean; sectionTitle?: string; content: React.ReactNode }[] = [];

  // 1. COVER PAGE
  if (isEnabled('cover')) {
    const cover = overrides.cover;
    rawPages.push({
      id: 'cover',
      label: 'Cover',
      isCover: true,
      content: isHeritage ? (
        <div
          className="bp-brochure-print-page relative flex flex-col justify-between overflow-hidden"
          style={{ width: A4_W, height: A4_H, backgroundColor: primary, fontFamily: fonts.body }}
        >
          <SafeBrochureImage
            src={cover.heroImage}
            alt={cover.businessName}
            primary={primary}
            accent={accent}
            className="absolute inset-0 w-full h-full opacity-100"
            style={{ filter: 'contrast(1.06) saturate(1.08)', imageRendering: 'auto' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(16,23,54,0.42) 0%, rgba(16,23,54,0.04) 34%, rgba(16,23,54,0.10) 56%, ${hexToRgba(primary, 0.86)} 100%)`,
            }}
          />
          {/* Ornamental gold inner frame */}
          <div
            className="absolute inset-7 pointer-events-none"
            style={{ border: `1.5px solid ${hexToRgba(accent, 0.75)}` }}
          />
          <div
            className="absolute inset-9 pointer-events-none"
            style={{ border: `0.75px solid ${hexToRgba(accent, 0.35)}` }}
          />

          <div className="relative z-10 flex flex-col items-center pt-24 text-center px-16">
            {cover.logoUrl ? (
              <div className="w-24 h-24 rounded-full bg-white p-2 shadow-2xl border-2" style={{ borderColor: accent }}>
                <img src={cover.logoUrl} alt="Logo" className="w-full h-full object-contain rounded-full" crossOrigin="anonymous" />
              </div>
            ) : (
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold shadow-2xl border-2"
                style={{ backgroundColor: '#FFFFFF', color: primary, borderColor: accent, fontFamily: fonts.display }}
              >
                {(cover.businessName || 'BP').slice(0, 2).toUpperCase()}
              </div>
            )}
            <span
              className="mt-8 px-5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.28em] border"
              style={{ color: accent, borderColor: hexToRgba(accent, 0.65), backgroundColor: hexToRgba('#000000', 0.25) }}
            >
              {cover.category} · Est. {cover.establishedYear}
            </span>
          </div>

          <div className="relative z-10 px-16 pb-24 text-center">
            <div className="mx-auto w-24 h-[2px] mb-8" style={{ backgroundColor: accent }} />
            <h1
              className="leading-[1.04] tracking-tight break-words"
              style={{
                fontFamily: fonts.display,
                fontSize: cover.businessName.length > 26 ? 48 : 60,
                fontWeight: 700,
                color: '#FFFFFF',
                textShadow: '0 4px 20px rgba(0,0,0,0.45)',
              }}
            >
              {cover.businessName}
            </h1>
            <p
              className="mt-5 text-base tracking-wide max-w-lg mx-auto leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.94)', textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
            >
              {cover.tagline}
            </p>
            <div className="mt-10 flex items-center justify-center gap-4 text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: accent }}>
              <span>{cover.editionLabel}</span>
              <span>•</span>
              <span>{overrides.contact.address.split(',').slice(-1)[0]?.trim() || 'India'}</span>
              {cover.priceTier && (
                <>
                  <span>•</span>
                  <span>{cover.priceTier}</span>
                </>
              )}
            </div>
          </div>
        </div>
      ) : isMinimal ? (
        <div
          className="bp-brochure-print-page relative flex flex-col justify-between overflow-hidden bg-white"
          style={{ width: A4_W, height: A4_H, fontFamily: fonts.body }}
        >
          <div className="px-14 pt-14 pb-8 flex items-center justify-between border-b" style={{ borderColor: '#E5E7EB' }}>
            <div className="flex items-center gap-3">
              {cover.logoUrl ? (
                <img src={cover.logoUrl} alt="Logo" className="h-10 w-10 object-contain" crossOrigin="anonymous" />
              ) : (
                <div className="w-9 h-9 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: primary, color: primaryText }}>
                  {(cover.businessName || 'BP').slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="text-[11px] font-bold uppercase tracking-[0.26em]" style={{ color: primary }}>
                {cover.editionLabel}
              </span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
              Est. {cover.establishedYear}
            </span>
          </div>

          <div className="px-14 py-10 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] mb-4" style={{ color: accent }}>
                {cover.category}
              </p>
              <h1
                className="leading-[0.98] tracking-tight break-words"
                style={{ fontFamily: fonts.display, fontSize: cover.businessName.length > 26 ? 54 : 68, fontWeight: 700, color: primary }}
              >
                {cover.businessName}
              </h1>
              <p className="mt-5 text-base max-w-md leading-relaxed" style={{ color: inkMuted }}>
                {cover.tagline}
              </p>
            </div>
            <div className="relative h-[520px] w-full overflow-hidden mt-8">
              <SafeBrochureImage
                src={cover.heroImage}
                alt={cover.businessName}
                primary={primary}
                accent={accent}
                className="w-full h-full"
              />
              <div
                className="absolute bottom-0 right-0 px-6 py-4 text-xs font-bold uppercase tracking-[0.2em]"
                style={{ backgroundColor: accent, color: accentText }}
              >
                {cover.priceTier ? `${cover.priceTier} · ` : ''}Official Profile
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* T3 Vibrant Bold */
        <div
          className="bp-brochure-print-page relative flex flex-col justify-between overflow-hidden"
          style={{ width: A4_W, height: A4_H, backgroundColor: primary, fontFamily: fonts.body }}
        >
          {/* Geometric accent block */}
          <div
            className="absolute -right-24 -top-24 w-[480px] h-[480px] rounded-full opacity-90"
            style={{ backgroundColor: accent }}
          />
          <div className="relative z-10 px-14 pt-14 flex items-center justify-between">
            {cover.logoUrl ? (
              <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-xl">
                <img src={cover.logoUrl} alt="Logo" className="w-full h-full object-contain" crossOrigin="anonymous" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center font-extrabold text-xl shadow-xl" style={{ color: primary }}>
                {(cover.businessName || 'BP').slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="px-4 py-1.5 rounded-full bg-white text-xs font-extrabold uppercase tracking-wider shadow-lg" style={{ color: primary }}>
              {cover.editionLabel}
            </span>
          </div>

          <div className="relative z-10 px-14 my-6">
            <div
              className="w-full h-[460px] overflow-hidden shadow-2xl border-4 border-white"
              style={{ borderRadius: '32px 32px 120px 32px' }}
            >
              <SafeBrochureImage src={cover.heroImage} alt={cover.businessName} primary={primary} accent={accent} className="w-full h-full" />
            </div>
          </div>

          <div className="relative z-10 px-14 pb-16">
            <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] mb-4" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: primaryText }}>
              {cover.category} · Est. {cover.establishedYear}
            </span>
            <h1
              className="leading-[1.02] tracking-tight break-words"
              style={{ fontFamily: fonts.display, fontSize: cover.businessName.length > 26 ? 48 : 58, fontWeight: 800, color: primaryText }}
            >
              {cover.businessName}
            </h1>
            <p className="mt-4 text-base max-w-lg leading-relaxed" style={{ color: primaryText, opacity: 0.92 }}>
              {cover.tagline}
            </p>
          </div>
        </div>
      ),
    });
  }

  // 2. ABOUT US + FOUNDER MESSAGE
  if (isEnabled('about') && (overrides.about.story || overrides.about.ownerQuote || overrides.about.mission)) {
    const ab = overrides.about;
    rawPages.push({
      id: 'about',
      label: 'About',
      sectionTitle: t.about,
      content: (
        <div className="flex flex-col h-full justify-between">
          <div>
            {sectionHeading('01', t.about, ab.headline)}
            <p className="text-[13px] leading-[1.78] whitespace-pre-line" style={{ color: inkDark }}>
              {ab.story || 'Crafting extraordinary neighborhood experiences with care, quality, and authenticity.'}
            </p>

            {(ab.mission || ab.vision) && (
              <div className="grid grid-cols-2 gap-5 mt-8">
                {ab.mission && (
                  <div className="p-5 rounded-2xl" style={{ backgroundColor: hexToRgba(primary, 0.05), borderLeft: `4px solid ${accent}` }}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1.5" style={{ color: accent }}>Mission</p>
                    <p className="text-xs leading-relaxed">{ab.mission}</p>
                  </div>
                )}
                {ab.vision && (
                  <div className="p-5 rounded-2xl" style={{ backgroundColor: hexToRgba(accent, 0.08), borderLeft: `4px solid ${primary}` }}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1.5" style={{ color: primary }}>Vision</p>
                    <p className="text-xs leading-relaxed">{ab.vision}</p>
                  </div>
                )}
              </div>
            )}

            {ab.ownerQuote && (
              <div
                className="mt-8 p-6 rounded-2xl flex items-center gap-5"
                style={{ backgroundColor: primary, color: primaryText }}
              >
                {ab.ownerPhoto ? (
                  <img src={ab.ownerPhoto} alt={ab.ownerName} className="w-20 h-20 rounded-full object-cover border-2 shrink-0" style={{ borderColor: accent }} crossOrigin="anonymous" />
                ) : (
                  <div className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg shrink-0" style={{ backgroundColor: accent, color: accentText }}>
                    {(ab.ownerName || overrides.cover.businessName).slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm italic leading-relaxed" style={{ fontFamily: fonts.display }}>
                    &ldquo;{ab.ownerQuote}&rdquo;
                  </p>
                  <p className="mt-2.5 text-[11px] font-bold uppercase tracking-widest" style={{ color: accent }}>
                    {ab.ownerName || 'Founder'} · {ab.ownerDesignation}
                  </p>
                </div>
              </div>
            )}
          </div>

          {ab.values.length > 0 && (
            <div className="mt-8 pt-6" style={{ borderTop: `1px solid ${hexToRgba(primary, 0.14)}` }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-4" style={{ color: accent }}>Core Values</p>
              <div className="grid grid-cols-2 gap-4">
                {ab.values.slice(0, 4).map((val) => (
                  <div key={val.id} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: hexToRgba(accent, 0.14) }}>
                      <BrochureIcon name={val.icon} color={primary} size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: primary }}>{val.title}</p>
                      <p className="text-[11px] leading-snug mt-0.5" style={{ color: inkMuted }}>{val.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    });
  }

  // 3. HIGHLIGHTS & STATS
  if (isEnabled('highlights') && (overrides.highlights.items.length > 0 || overrides.highlights.stats.length > 0)) {
    const hl = overrides.highlights;
    rawPages.push({
      id: 'highlights',
      label: 'Highlights',
      sectionTitle: t.highlights,
      content: (
        <div>
          {sectionHeading('02', t.highlights, 'The trust, craftsmanship, and numbers that define our brand.')}

          {hl.stats.length > 0 && (
            <div
              className="grid grid-cols-2 gap-5 p-8 rounded-3xl mb-8"
              style={{ backgroundColor: primary, color: primaryText }}
            >
              {hl.stats.slice(0, 4).map((st) => (
                <div key={st.id} className="border-l-2 pl-5" style={{ borderColor: accent }}>
                  <p className="text-4xl font-extrabold tabular-nums leading-none" style={{ fontFamily: fonts.display, color: accent }}>
                    {st.value}
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] mt-2 opacity-85">{st.label}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-5">
            {hl.items.slice(0, 6).map((item, idx) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white"
                style={{ border: `1px solid ${hexToRgba(primary, 0.12)}`, boxShadow: '0 8px 24px rgba(0,0,0,0.04)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: hexToRgba(accent, 0.16) }}>
                    <BrochureIcon name={item.icon} color={primary} size={18} />
                  </div>
                  <span className="text-[11px] font-bold opacity-35 tabular-nums">0{idx + 1}</span>
                </div>
                <h3 className="text-sm font-bold" style={{ color: primary }}>{item.title}</h3>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: inkMuted }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // 4. SERVICES
  if (isEnabled('services') && overrides.services.length > 0) {
    rawPages.push({
      id: 'services',
      label: 'Services',
      sectionTitle: t.services,
      content: (
        <div>
          {sectionHeading('03', t.services, 'Curated experiences and professional services tailored for you.')}
          <div className="grid grid-cols-2 gap-5">
            {overrides.services.slice(0, 8).map((srv) => (
              <div
                key={srv.id}
                className="rounded-2xl overflow-hidden bg-white flex flex-col"
                style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}
              >
                <div className="relative h-28 overflow-hidden">
                  <SafeBrochureImage src={srv.image} alt={srv.title} primary={primary} accent={accent} className="w-full h-full" />
                  {srv.popular && (
                    <span
                      className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: accent, color: accentText }}
                    >
                      Popular
                    </span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold leading-snug line-clamp-1" style={{ color: primary }}>{srv.title}</h3>
                    <p className="text-[11px] mt-1 leading-relaxed line-clamp-2" style={{ color: inkMuted }}>{srv.description}</p>
                  </div>
                  {srv.price !== undefined && srv.price > 0 && (
                    <p className="text-xs font-extrabold mt-2.5 tabular-nums" style={{ color: accent }}>
                      From ₹{srv.price.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // 5. PRODUCTS / CATALOG
  if (isEnabled('products') && overrides.products.length > 0) {
    rawPages.push({
      id: 'products',
      label: 'Products',
      sectionTitle: t.products,
      content: (
        <div>
          {sectionHeading('04', t.products, `Explore our curated catalog · Price tier ${overrides.cover.priceTier}`)}
          <div className="grid grid-cols-3 gap-4">
            {overrides.products.slice(0, 9).map((prd) => (
              <div
                key={prd.id}
                className="rounded-2xl overflow-hidden bg-white flex flex-col"
                style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}
              >
                <div className="h-28 overflow-hidden">
                  <SafeBrochureImage src={prd.image} alt={prd.title} primary={primary} accent={accent} className="w-full h-full" />
                </div>
                <div className="p-3.5">
                  {prd.category && (
                    <p className="text-[9px] font-bold uppercase tracking-wider truncate" style={{ color: accent }}>{prd.category}</p>
                  )}
                  <h3 className="text-xs font-bold mt-0.5 line-clamp-1" style={{ color: primary }}>{prd.title}</h3>
                  <p className="text-[10px] mt-1 line-clamp-2 leading-snug" style={{ color: inkMuted }}>{prd.description}</p>
                  {prd.price !== undefined && prd.price > 0 && (
                    <p className="text-xs font-extrabold mt-2 tabular-nums" style={{ color: primary }}>
                      ₹{prd.price.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // 6. SPECIAL OFFERS
  if (isEnabled('offers') && overrides.offers.length > 0) {
    rawPages.push({
      id: 'offers',
      label: 'Offers',
      sectionTitle: t.offers,
      content: (
        <div>
          {sectionHeading('05', t.offers, 'Limited-time privileges crafted for our brochure readers.')}
          <div className="space-y-5">
            {overrides.offers.slice(0, 3).map((off) => (
              <div
                key={off.id}
                className="rounded-3xl p-7 flex items-center justify-between gap-6"
                style={{
                  background: `linear-gradient(135deg, ${primary}, ${hexToRgba(primary, 0.88)})`,
                  color: primaryText,
                  border: `2px dashed ${hexToRgba(accent, 0.75)}`,
                }}
              >
                <div className="space-y-2 max-w-[420px]">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: accent }}>
                    <Tag size={12} />
                    Exclusive Offer
                  </span>
                  <h3 className="text-2xl font-bold leading-tight" style={{ fontFamily: fonts.display }}>{off.title}</h3>
                  <p className="text-xs opacity-85 leading-relaxed">{off.terms}</p>
                  <p className="text-[11px] opacity-75">Valid until: {off.validity}</p>
                </div>
                <div className="text-center shrink-0 px-6 py-4 rounded-2xl bg-white" style={{ color: primary }}>
                  <p className="text-2xl font-extrabold leading-none" style={{ color: accent, fontFamily: fonts.display }}>{off.discount}</p>
                  <p className="text-[9px] uppercase tracking-[0.2em] mt-2 opacity-60">Use Code</p>
                  <p className="text-sm font-extrabold font-mono mt-0.5">{off.code}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // 7. GALLERY MOSAIC
  if (isEnabled('gallery') && overrides.gallery.length > 0) {
    const imgs = overrides.gallery.slice(0, 9);
    rawPages.push({
      id: 'gallery',
      label: 'Gallery',
      sectionTitle: t.gallery,
      content: (
        <div>
          {sectionHeading('06', t.gallery, 'A visual glimpse into our spaces, craft, and memorable moments.')}
          <div className="grid grid-cols-3 gap-3.5">
            {imgs.map((img, i) => (
              <div
                key={img.id}
                className={`relative overflow-hidden bg-white ${i === 0 ? 'col-span-2 row-span-2 h-[330px]' : 'h-[158px]'}`}
                style={{
                  borderRadius: isMinimal ? 0 : isHeritage ? 18 : 24,
                  border: `1px solid ${hexToRgba(primary, 0.1)}`,
                }}
              >
                <SafeBrochureImage src={img.url} alt={img.caption} primary={primary} accent={accent} className="w-full h-full" />
                {img.caption && (
                  <div className="absolute inset-x-0 bottom-0 px-3 py-2 text-[10px] font-medium text-white truncate" style={{ background: 'linear-gradient(0deg, rgba(0,0,0,0.68), transparent)' }}>
                    {img.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  // 8. TESTIMONIALS & AWARDS
  if (isEnabled('testimonials') && (overrides.testimonials.items.length > 0 || overrides.awards.items.length > 0 || overrides.awards.clients.length > 0)) {
    rawPages.push({
      id: 'testimonials',
      label: 'Reviews & Awards',
      sectionTitle: t.testimonials,
      content: (
        <div>
          {sectionHeading('07', t.testimonials, `Rated ${overrides.testimonials.avgRating.toFixed(1)} / 5.0 by our valued community.`)}

          {overrides.testimonials.items.length > 0 && (
            <div className="grid grid-cols-2 gap-4 mb-7">
              {overrides.testimonials.items.slice(0, 4).map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-white flex flex-col justify-between"
                  style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}
                >
                  <div>
                    <div className="flex items-center gap-0.5 mb-2.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          fill={i < rev.rating ? accent : 'transparent'}
                          color={i < rev.rating ? accent : '#D1D5DB'}
                        />
                      ))}
                    </div>
                    <p className="text-xs italic leading-relaxed line-clamp-4" style={{ color: inkDark }}>
                      &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>
                  <p className="text-[11px] font-bold mt-3 pt-2.5" style={{ color: primary, borderTop: `1px solid ${hexToRgba(primary, 0.08)}` }}>
                    — {rev.name}
                  </p>
                </div>
              ))}
            </div>
          )}

          {isEnabled('awards') && overrides.awards.items.length > 0 && (
            <div className="mt-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-3" style={{ color: accent }}>Certifications &amp; Awards</p>
              <div className="grid grid-cols-2 gap-3.5">
                {overrides.awards.items.slice(0, 4).map((aw) => (
                  <div key={aw.id} className="p-4 rounded-xl flex items-center gap-3" style={{ backgroundColor: hexToRgba(accent, 0.1) }}>
                    <Award size={20} color={primary} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate" style={{ color: primary }}>{aw.name}</p>
                      <p className="text-[10px] truncate" style={{ color: inkMuted }}>{aw.issuer} · {aw.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isEnabled('awards') && overrides.awards.clients.length > 0 && (
            <div className="mt-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-3" style={{ color: accent }}>Trusted Partners</p>
              <div className="flex flex-wrap gap-2.5">
                {overrides.awards.clients.slice(0, 8).map((cl) => (
                  <span key={cl.id} className="px-4 py-2 rounded-xl bg-white text-xs font-bold" style={{ border: `1px solid ${hexToRgba(primary, 0.14)}`, color: primary }}>
                    {cl.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    });
  }

  // 9. TEAM & EVENTS (only if filled)
  const hasTeam = isEnabled('team') && overrides.team.length > 0;
  const hasEvents = isEnabled('events') && overrides.events.length > 0;
  if (hasTeam || hasEvents) {
    rawPages.push({
      id: 'team-events',
      label: hasTeam && hasEvents ? 'Team & Events' : hasTeam ? 'Team' : 'Events',
      sectionTitle: hasTeam ? t.team : t.events,
      content: (
        <div className="space-y-8">
          {hasTeam && (
            <div>
              {sectionHeading('08', t.team, 'The dedicated people behind our quality and service.')}
              <div className="grid grid-cols-3 gap-4">
                {overrides.team.slice(0, 6).map((m) => (
                  <div key={m.id} className="text-center p-4 rounded-2xl bg-white" style={{ border: `1px solid ${hexToRgba(primary, 0.1)}` }}>
                    <SafeBrochureImage src={m.photo} alt={m.name} primary={primary} accent={accent} className="w-20 h-20 rounded-full mx-auto mb-3" />
                    <p className="text-xs font-bold" style={{ color: primary }}>{m.name}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: accent }}>{m.role}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {hasEvents && (
            <div>
              {!hasTeam && sectionHeading('08', t.events, 'Upcoming gatherings, workshops, and showcases.')}
              {hasTeam && (
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-3" style={{ color: accent }}>{t.events}</p>
              )}
              <div className="space-y-3">
                {overrides.events.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="p-4 rounded-2xl bg-white flex items-center gap-4" style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}>
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                      <SafeBrochureImage src={ev.image} alt={ev.title} primary={primary} accent={accent} className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold truncate" style={{ color: primary }}>{ev.title}</h4>
                      <p className="text-[10px] mt-1 flex items-center gap-2" style={{ color: inkMuted }}>
                        <Calendar size={11} color={accent} /> {ev.date} · {ev.time} · {ev.venue}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold shrink-0" style={{ backgroundColor: hexToRgba(accent, 0.15), color: primary }}>
                      {ev.price === 0 ? 'Free' : `₹${ev.price}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    });
  }

  // 10. CONTACT & CLOSING PAGE
  if (isEnabled('contact') || isEnabled('closing')) {
    const ct = overrides.contact;
    const cl = overrides.closing;
    rawPages.push({
      id: 'contact-closing',
      label: 'Contact & Closing',
      sectionTitle: t.contact,
      content: (
        <div className="flex flex-col h-full justify-between">
          <div>
            {sectionHeading('09', t.contact, 'We would love to welcome you, answer questions, or plan your next visit.')}

            <div className="grid grid-cols-12 gap-5 items-stretch">
              <div className="col-span-7 space-y-3.5">
                <div className="p-5 rounded-2xl bg-white space-y-3" style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}>
                  {ct.address && (
                    <div className="flex items-start gap-2.5 text-xs">
                      <MapPin size={15} color={accent} className="shrink-0 mt-0.5" />
                      <span>{ct.address}</span>
                    </div>
                  )}
                  {ct.phone && (
                    <div className="flex items-center gap-2.5 text-xs font-semibold">
                      <Phone size={15} color={accent} className="shrink-0" />
                      <span>{ct.phone}{ct.phone2 ? ` / ${ct.phone2}` : ''}</span>
                    </div>
                  )}
                  {ct.email && (
                    <div className="flex items-center gap-2.5 text-xs">
                      <Mail size={15} color={accent} className="shrink-0" />
                      <span>{ct.email}</span>
                    </div>
                  )}
                  {ct.website && (
                    <div className="flex items-center gap-2.5 text-xs">
                      <Globe size={15} color={accent} className="shrink-0" />
                      <span>{ct.website}</span>
                    </div>
                  )}
                  {ct.instagram && (
                    <div className="flex items-center gap-2.5 text-xs">
                      <Camera size={15} color={accent} className="shrink-0" />
                      <span className="truncate">{ct.instagram}</span>
                    </div>
                  )}
                </div>

                {ct.workingHours.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white" style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2" style={{ color: accent }}>Working Hours</p>
                    <div className="space-y-1 text-[10px]">
                      {ct.workingHours.map((w) => (
                        <div key={w.day} className="flex justify-between">
                          <span className="font-semibold">{w.day}</span>
                          <span style={{ color: w.closed ? '#C9423B' : inkMuted }}>
                            {w.closed ? 'Closed' : `${w.open} – ${w.close}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="col-span-5 flex flex-col gap-3.5">
                {showQr && (
                  <div
                    className="p-5 rounded-2xl bg-white flex flex-col items-center text-center"
                    style={{ border: `1.5px solid ${hexToRgba(accent, 0.5)}` }}
                  >
                    <QrCodeSvg value={ct.qrUrl} size={130} color={primary} />
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] mt-3" style={{ color: primary }}>
                      {t.scanToBook}
                    </p>
                  </div>
                )}

                {ct.amenities.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white flex-1" style={{ border: `1px solid ${hexToRgba(primary, 0.12)}` }}>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2.5" style={{ color: accent }}>Amenities</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ct.amenities.slice(0, 8).map((am) => (
                        <span
                          key={am}
                          className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                          style={{ backgroundColor: hexToRgba(primary, 0.07), color: primary }}
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Closing CTA Band */}
          {isEnabled('closing') && (
            <div
              className="mt-6 rounded-3xl p-8 text-center"
              style={{ backgroundColor: primary, color: primaryText }}
            >
              <h3 className="text-2xl font-bold" style={{ fontFamily: fonts.display, color: '#FFFFFF' }}>
                {cl.ctaHeadline}
              </h3>
              <p className="text-xs mt-2 max-w-md mx-auto opacity-85 leading-relaxed">{cl.ctaSubtext}</p>
              <div
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest"
                style={{ backgroundColor: accent, color: accentText }}
              >
                {cl.ctaActionLabel}
              </div>
              {showBizpotFooter && (
                <p className="mt-5 text-[10px] tracking-[0.22em] uppercase opacity-65">
                  Powered by BizPot · One Platform. Endless Possibilities.
                </p>
              )}
            </div>
          )}
        </div>
      ),
    });
  }

  const totalStr = String(rawPages.length).padStart(2, '0');
  return rawPages.map((p, idx) => ({
    id: p.id,
    label: p.label,
    node: p.isCover ? p.content : pageShell(p.content, idx + 1, totalStr, p.sectionTitle),
  }));
}
