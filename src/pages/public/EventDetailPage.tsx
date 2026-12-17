import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, getCompanyPath, isPubliclyVisibleItem } from '../../utils/bizpotRules';
import { Badge, Button } from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Overlays';
import { SocialShareBar } from '../../components/ui/SocialShareBar';

export function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, listings, interestedEventIds, toggleInterestedEvent, addToast } = useApp();

  const event = useMemo(() => events.find((e) => e.id === id), [events, id]);
  const organizerListing = useMemo(
    () => (event ? listings.find((l) => l.id === event.listingId) : undefined),
    [event, listings]
  );

  const galleryImages = useMemo(() => {
    if (!event) return [];
    const list = [event.image, ...(event.images || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [event]);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [bookedDone, setBookedDone] = useState(false);

  if (!event || !isPubliclyVisibleItem(event)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Event not available"
          description="This event may have ended, been removed, or is awaiting approval."
          actionLabel="Browse All Events"
          onAction={() => navigate('/events')}
        />
      </div>
    );
  }

  const isRsvped = interestedEventIds.includes(event.id) || bookedDone;
  const heroSrc = galleryImages[activeImgIdx] || event.image;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Back breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#1E2A5E] hover:text-[#E2682B] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Events
        </button>
        <SocialShareBar
          listing={organizerListing}
          shareTitle={`${event.title} — ${event.city}`}
        />
      </div>

      {/* Hero Split Card */}
      <div className="bp-card rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#EBE4DA]">
        {/* Left: Main Image + Thumbnails */}
        <div className="lg:col-span-7 bg-[#111827] flex flex-col">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src={heroSrc}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <Badge variant="orange">{event.category}</Badge>
              <Badge variant={event.price === 0 ? 'success' : 'navy'}>
                {event.price === 0 ? 'Free Entry' : formatINR(event.price)}
              </Badge>
            </div>
          </div>

          {galleryImages.length > 1 && (
            <div className="p-3 bg-[#161E35] flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeImgIdx
                      ? 'border-[#E2682B] scale-105'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`${event.title} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Event Details & Booking */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white space-y-6">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E2682B]">
                Hosted by {event.organizerName}
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E] mt-1 leading-tight">
                {event.title}
              </h1>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F0EAE1] text-xs sm:text-sm text-[#1B2140]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] text-[#8E94AC] font-semibold">Date</p>
                  <p className="font-bold text-[#1E2A5E]">{event.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] text-[#8E94AC] font-semibold">Time</p>
                  <p className="font-bold text-[#1E2A5E]">{event.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] text-[#8E94AC] font-semibold">Venue &amp; City</p>
                  <p className="font-bold text-[#1E2A5E]">
                    {event.venue}, {event.city}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#1E2A5E] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[11px] text-[#8E94AC] font-semibold">Community Interest</p>
                  <p className="font-bold text-[#1E2A5E]">{event.interestedCount} people interested</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#F0EAE1]">
            <Button
              variant={isRsvped ? 'secondary' : 'primary'}
              className="w-full"
              onClick={() => {
                if (!isRsvped) {
                  toggleInterestedEvent(event.id);
                  setBookedDone(true);
                  addToast('RSVP Confirmed!', `Your spot for ${event.title} is reserved.`, 'success');
                }
              }}
            >
              {isRsvped ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Spot Reserved
                </>
              ) : (
                <>
                  <Ticket className="w-4 h-4" /> {event.price === 0 ? 'RSVP Free Now' : `Book Ticket · ${formatINR(event.price)}`}
                </>
              )}
            </Button>

            {organizerListing && (
              <Link
                to={getCompanyPath(organizerListing)}
                className="block text-center text-xs font-bold text-[#1E2A5E] hover:text-[#E2682B] py-1"
              >
                Visit Organizer Storefront ({organizerListing.name}) &rarr;
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* About Event */}
      <div className="bp-card rounded-[24px] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-display font-bold text-[#1E2A5E] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#E2682B]" /> About This Event
        </h2>
        <p className="text-sm text-[#5B6280] leading-relaxed whitespace-pre-line">
          {event.description || 'Join us for this curated community experience in your city.'}
        </p>
      </div>
    </div>
  );
}
