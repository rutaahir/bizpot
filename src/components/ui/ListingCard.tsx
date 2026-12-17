import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Crown, GitCompareArrows, MapPin, Star } from 'lucide-react';
import type { Listing } from '../../data/types';
import { useApp } from '../../context/AppContext';
import { getCompanyPath } from '../../utils/bizpotRules';
import { SafeImage } from './Overlays';
import { Tilt3DCard } from '../motion/MotionPrimitives';

export function ListingCard({
  listing,
  view = 'grid',
}: {
  listing: Listing;
  view?: 'grid' | 'list';
}) {
  const { bookmarks, toggleBookmark, compareIds, toggleCompare, categories } = useApp();
  const isBookmarked = bookmarks.includes(listing.id);
  const isCompared = compareIds.includes(listing.id);
  const category = categories.find((c) => c.id === listing.categoryId);
  const companyUrl = getCompanyPath(listing);

  if (view === 'list') {
    return (
      <article className="bp-card bp-card-hover rounded-[22px] overflow-hidden flex flex-col sm:flex-row">
        <Link
          to={companyUrl}
          className="relative sm:w-64 shrink-0 h-48 sm:h-auto overflow-hidden block group"
        >
          <SafeImage
            src={listing.coverImage}
            alt={listing.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E2A5E]/55 via-transparent to-transparent" />
          <span
            className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wide ${
              listing.isOpenNow ? 'bg-[#3E9B6B] text-white' : 'bg-white/95 text-[#C9423B]'
            }`}
          >
            {listing.isOpenNow ? 'OPEN NOW' : 'CLOSED'}
          </span>
        </Link>
        <div className="flex-1 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#5B6280]">
                <span className="font-semibold text-[#E2682B]">{category?.name || 'Local Business'}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {listing.area}, {listing.city}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{listing.distanceKm} km</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCompare(listing.id)}
                  aria-label={`Compare ${listing.name}`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    isCompared
                      ? 'bg-[#1E2A5E] text-white border-[#1E2A5E]'
                      : 'bg-white text-[#5B6280] border-[#EBE4DA] hover:text-[#1E2A5E]'
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(listing.id)}
                  aria-label={`Bookmark ${listing.name}`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#FFF0E6] text-[#E2682B] border-[#E2682B]/40'
                      : 'bg-white text-[#5B6280] border-[#EBE4DA] hover:text-[#E2682B]'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <Link to={companyUrl} className="group inline-flex items-center gap-2 mt-1.5">
              <h3 className="text-lg font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors">
                {listing.name}
              </h3>
              {listing.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" aria-label="Verified vendor" />
              )}
              {listing.isPremium && (
                <Crown className="w-4 h-4 text-[#F2B33D] shrink-0" aria-label="Premium vendor" />
              )}
            </Link>
            <p className="text-sm text-[#5B6280] mt-1 line-clamp-2">{listing.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBE4DA]/80">
            <div className="flex items-center gap-1.5 text-sm tabular-nums">
              <Star className="w-4 h-4 fill-[#F2B33D] text-[#F2B33D]" />
              <span className="font-bold text-[#1B2140]">{listing.rating.toFixed(1)}</span>
              <span className="text-xs text-[#5B6280]">({listing.reviewCount} reviews)</span>
              <span className="text-xs text-[#8E94AC] mx-1">·</span>
              <span className="text-xs font-semibold text-[#5B6280]">{listing.priceTier}</span>
            </div>
            <Link
              to={companyUrl}
              className="text-xs font-semibold text-[#E2682B] hover:text-[#1E2A5E] transition-colors"
            >
              View profile &rarr;
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <Tilt3DCard className="h-full">
      <article className="bp-card bp-card-hover rounded-[22px] overflow-hidden flex flex-col h-full group">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF3E6]">
          <Link to={companyUrl} className="block w-full h-full">
            <SafeImage
              src={listing.coverImage}
              alt={listing.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E2A5E]/55 via-transparent to-transparent pointer-events-none" />

          {/* Top left Open status */}
          <span
            className={`absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-sm ${
              listing.isOpenNow ? 'bg-[#3E9B6B] text-white' : 'bg-white/95 text-[#C9423B]'
            }`}
          >
            {listing.isOpenNow ? 'OPEN' : 'CLOSED'}
          </span>

          {/* Top right quick actions */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleCompare(listing.id)}
              aria-label={`Compare ${listing.name}`}
              title="Compare"
              className={`w-9 h-9 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
                isCompared
                  ? 'bg-[#1E2A5E] text-white'
                  : 'bg-white/90 text-[#1E2A5E] hover:bg-white'
              }`}
            >
              <GitCompareArrows className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(listing.id)}
              aria-label={`Bookmark ${listing.name}`}
              title="Bookmark"
              className={`w-9 h-9 rounded-xl backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
                isBookmarked
                  ? 'bg-[#E2682B] text-white'
                  : 'bg-white/90 text-[#1E2A5E] hover:bg-white hover:text-[#E2682B]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Bottom rating overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
            <span className="inline-flex items-center gap-1 font-medium drop-shadow">
              <MapPin className="w-3.5 h-3.5 text-[#F59E4B]" />
              {listing.city}
            </span>
            <span className="inline-flex items-center gap-1 bg-white/95 text-[#1B2140] px-2 py-0.5 rounded-lg font-bold tabular-nums shadow-sm">
              <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
              {listing.rating.toFixed(1)}
              <span className="text-[#5B6280] font-normal">({listing.reviewCount})</span>
            </span>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#5B6280] flex items-center gap-1.5">
              <span className="text-[#E2682B] font-semibold">{category?.name || 'Local'}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.area}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.priceTier}</span>
            </p>
            <Link to={companyUrl} className="mt-1.5 flex items-center gap-1.5 group/title">
              <h3 className="text-base font-display font-bold text-[#1E2A5E] group-hover/title:text-[#E2682B] transition-colors truncate">
                {listing.name}
              </h3>
              {listing.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0" aria-label="Verified" />
              )}
              {listing.isPremium && (
                <Crown className="w-4 h-4 text-[#F2B33D] shrink-0" aria-label="Featured" />
              )}
            </Link>
            <p className="text-xs text-[#5B6280] mt-1.5 line-clamp-2 leading-relaxed">
              {listing.tagline}
            </p>
          </div>

          <div className="pt-3 border-t border-[#EBE4DA]/70 flex items-center justify-between text-xs">
            <span className="text-[#5B6280] tabular-nums">{listing.distanceKm} km away</span>
            <Link
              to={companyUrl}
              className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] transition-colors"
            >
              Explore &rarr;
            </Link>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}
