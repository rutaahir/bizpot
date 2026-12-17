import React from 'react';
import type { Listing } from '../../data/types';
import { getCompanyPath } from '../../utils/bizpotRules';

interface SocialShareBarProps {
  listing?: Listing;
  shareUrl?: string;
  shareTitle?: string;
  compact?: boolean;
}

function normalizeUrl(val?: string): string {
  const s = (val || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

export function SocialShareBar({
  listing,
  shareUrl,
  shareTitle,
  compact = false,
}: SocialShareBarProps) {
  if (!listing) return null;
  const socials = listing.socials || {};
  const targetUrl =
    shareUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${getCompanyPath(listing)}`
      : `https://bizpot.in${getCompanyPath(listing)}`);
  const titleText = shareTitle || `${listing.name} on BizPot`;
  const encodedUrl = encodeURIComponent(targetUrl);
  const encodedText = encodeURIComponent(`${titleText} — ${targetUrl}`);

  const whatsappNum = (listing.whatsapp || '').replace(/[^\d]/g, '');
  const telegramVal = (socials.telegram || '').trim();
  const facebookVal = (socials.facebook || '').trim();
  const instagramVal = (socials.instagram || '').trim();
  const twitterVal = (socials.twitter || '').trim();

  const items: {
    key: string;
    label: string;
    href: string;
    bg: string;
    svg: React.ReactNode;
  }[] = [];

  if (whatsappNum) {
    items.push({
      key: 'whatsapp',
      label: 'Share on WhatsApp',
      href: `https://wa.me/?text=${encodedText}`,
      bg: '#25D366',
      svg: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.05-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.25.6.86 2.1.93 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.32-.13.63.18.3.78 1.29 1.68 2.09 1.15 1.02 2.12 1.34 2.43 1.49.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.75.83 2.05.98.3.15.5.23.58.35.08.13.08.73-.16 1.41z" />
        </svg>
      ),
    });
  }

  if (facebookVal) {
    items.push({
      key: 'facebook',
      label: 'Share on Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bg: '#1877F2',
      svg: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.8v3h2.6v8h3.1z" />
        </svg>
      ),
    });
  }

  if (instagramVal) {
    items.push({
      key: 'instagram',
      label: 'Visit Instagram',
      href: normalizeUrl(
        instagramVal.startsWith('@')
          ? `https://instagram.com/${instagramVal.slice(1)}`
          : instagramVal.includes('instagram.com')
          ? instagramVal
          : `https://instagram.com/${instagramVal}`
      ),
      bg: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
      svg: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      ),
    });
  }

  if (twitterVal) {
    items.push({
      key: 'twitter',
      label: 'Share on X (Twitter)',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(titleText)}&url=${encodedUrl}`,
      bg: '#111827',
      svg: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    });
  }

  if (telegramVal) {
    items.push({
      key: 'telegram',
      label: 'Share on Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(titleText)}`,
      bg: '#229ED9',
      svg: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
        </svg>
      ),
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && <span className="text-xs font-bold text-[#5B6280] mr-1">Share:</span>}
      {items.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          title={item.label}
          aria-label={item.label}
          className="w-9 h-9 rounded-full text-white flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
          style={{ background: item.bg }}
        >
          {item.svg}
        </a>
      ))}
    </div>
  );
}
