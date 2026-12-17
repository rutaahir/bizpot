import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Image as ImageIcon,
  MapPin,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import type {
  ApprovalStatus,
  EventItem,
  JobItem,
  Listing,
  OfferItem,
  ProductItem,
  ServiceItem,
} from '../../data/types';
import { formatINR } from '../../utils/bizpotRules';
import { Badge, Button, StatCard, Textarea } from '../ui/Primitives';
import { Drawer, SafeImage } from '../ui/Overlays';

export type CatalogKind = 'product' | 'service' | 'offer' | 'event' | 'job';

type CatalogItemUnion = ProductItem | ServiceItem | OfferItem | EventItem | JobItem;

interface AdminCatalogModerationProps {
  kind: CatalogKind;
  items: CatalogItemUnion[];
  listings: Listing[];
  onApproveReject: (
    kind: CatalogKind,
    id: string,
    title: string,
    nextStatus: 'approved' | 'rejected',
    rejectionReason?: string
  ) => Promise<void>;
  onDelete: (kind: CatalogKind, id: string, title: string) => Promise<void>;
  onAdd?: () => void;
  onEdit?: (item: any) => void;
}

const KIND_META: Record<
  CatalogKind,
  {
    title: string;
    subtitle: string;
    singular: string;
    icon: React.ReactNode;
    searchPlaceholder: string;
  }
> = {
  product: {
    title: 'Products Moderation',
    subtitle: 'Review vendor storefront products, pricing, and image galleries. Click any row to inspect & approve.',
    singular: 'Product',
    icon: <Package className="w-5 h-5" />,
    searchPlaceholder: 'Search product, category, city, vendor...',
  },
  service: {
    title: 'Services Moderation',
    subtitle: 'Inspect vendor service offerings, pricing, duration, and photos. Click any row to approve or reject.',
    singular: 'Service',
    icon: <Wrench className="w-5 h-5" />,
    searchPlaceholder: 'Search service, category, vendor...',
  },
  offer: {
    title: 'Offers & Deals Moderation',
    subtitle: 'Manage promotional offers, coupon codes, and validity dates. Click any row to view full details.',
    singular: 'Offer',
    icon: <Tag className="w-5 h-5" />,
    searchPlaceholder: 'Search offer title, code, vendor, city...',
  },
  event: {
    title: 'Events Moderation',
    subtitle: 'Approve upcoming vendor events, schedules, venues, and photo galleries before they go live.',
    singular: 'Event',
    icon: <Calendar className="w-5 h-5" />,
    searchPlaceholder: 'Search event, organizer, venue, city...',
  },
  job: {
    title: 'Jobs Moderation',
    subtitle: 'Review job openings, salary bands, skills, and schedules. Click any row to inspect & approve.',
    singular: 'Job',
    icon: <Briefcase className="w-5 h-5" />,
    searchPlaceholder: 'Search job title, company, location, skills...',
  },
};

function getApprovalBadgeVariant(status?: ApprovalStatus): 'success' | 'warning' | 'danger' {
  if (status === 'rejected') return 'danger';
  if (status === 'pending') return 'warning';
  return 'success';
}

function getApprovalLabel(status?: ApprovalStatus): string {
  if (status === 'rejected') return 'Rejected';
  if (status === 'pending') return 'Pending';
  return 'Approved';
}

function getResourceStatus(item: CatalogItemUnion): string {
  if ('status' in item && item.status) return item.status;
  if ('active' in item) return item.active ? 'active' : 'deactive';
  return 'active';
}

function getItemImages(item: CatalogItemUnion): string[] {
  const list: string[] = [];
  if ('image' in item && item.image) list.push(item.image);
  if ('images' in item && Array.isArray(item.images)) {
    item.images.forEach((img) => {
      if (img && !list.includes(img)) list.push(img);
    });
  }
  return list;
}

export function AdminCatalogModeration({
  kind,
  items,
  listings,
  onApproveReject,
  onDelete,
  onAdd,
  onEdit,
}: AdminCatalogModerationProps) {
  const meta = KIND_META[kind];
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [rejectionNote, setRejectionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset local filter/drawer state when switching between Products/Services/Offers/Events/Jobs
  useEffect(() => {
    setSearch('');
    setApprovalFilter('all');
    setSelectedId(null);
    setActiveImageIndex(0);
    setRejectionNote('');
  }, [kind]);

  const listingMap = useMemo(() => {
    const map = new Map<string, Listing>();
    listings.forEach((l) => map.set(l.id, l));
    return map;
  }, [listings]);

  const selectedItem = useMemo(
    () => items.find((it) => it.id === selectedId) || null,
    [items, selectedId]
  );

  useEffect(() => {
    setActiveImageIndex(0);
    setRejectionNote(selectedItem?.rejectionReason || '');
  }, [selectedId, selectedItem?.rejectionReason]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    items.forEach((it) => {
      if (it.approvalStatus === 'pending') pending += 1;
      else if (it.approvalStatus === 'rejected') rejected += 1;
      else approved += 1;
    });
    return { total: items.length, pending, approved, rejected };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((it) => {
        const eff: ApprovalStatus = it.approvalStatus || 'approved';
        if (approvalFilter !== 'all' && eff !== approvalFilter) return false;
        if (!q) return true;
        const listing = listingMap.get(it.listingId);
        const haystack = [
          it.title,
          listing?.name || '',
          listing?.city || '',
          'category' in it ? it.category : '',
          'city' in it ? it.city : '',
          'vendorName' in it ? it.vendorName : '',
          'organizerName' in it ? it.organizerName : '',
          'companyName' in it ? it.companyName : '',
          'location' in it ? it.location : '',
          'code' in it ? it.code : '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        // Surface pending items first
        const aPending = a.approvalStatus === 'pending' ? 0 : 1;
        const bPending = b.approvalStatus === 'pending' ? 0 : 1;
        return aPending - bPending;
      });
  }, [items, approvalFilter, search, listingMap]);

  const handleDecision = async (item: CatalogItemUnion, nextStatus: 'approved' | 'rejected') => {
    setSubmitting(true);
    try {
      await onApproveReject(
        kind,
        item.id,
        item.title,
        nextStatus,
        nextStatus === 'rejected' ? rejectionNote.trim() : ''
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedImages = selectedItem ? getItemImages(selectedItem) : [];
  const selectedListing = selectedItem ? listingMap.get(selectedItem.listingId) : undefined;

  return (
    <motion.div
      key={kind}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header & Search */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-[#1E2A5E]">{meta.title}</h2>
          <p className="text-sm text-[#5B6280] mt-0.5">{meta.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-[#8E94AC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={meta.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EBE4DA] text-xs text-[#1E2A5E] focus:border-[#E2682B] outline-none shadow-xs"
            />
          </div>
          {onAdd && (
            <Button size="sm" variant="primary" onClick={onAdd}>
              <Plus className="w-4 h-4" /> Add {meta.singular}
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={`Total ${meta.singular}s`} value={counts.total} icon={meta.icon} />
        <StatCard label="Approved & Live" value={counts.approved} icon={<ShieldCheck className="w-5 h-5" />} />
        <StatCard label="Pending Approval" value={counts.pending} icon={<Sparkles className="w-5 h-5" />} />
        <StatCard label="Rejected" value={counts.rejected} icon={<XCircle className="w-5 h-5" />} />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: `All (${counts.total})` },
            { id: 'pending', label: `Pending (${counts.pending})` },
            { id: 'approved', label: `Approved (${counts.approved})` },
            { id: 'rejected', label: `Rejected (${counts.rejected})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setApprovalFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                approvalFilter === tab.id
                  ? 'bg-[#1E2A5E] text-white shadow-sm'
                  : 'bg-white border border-[#EBE4DA] text-[#5B6280] hover:border-[#E2682B]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#5B6280]">
          Showing <strong>{filteredItems.length}</strong> {meta.singular.toLowerCase()}
          {filteredItems.length === 1 ? '' : 's'}
        </p>
      </div>

      {/* Interactive Table */}
      <div className="bp-card rounded-[24px] overflow-hidden border border-[#EBE4DA] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-gradient-to-r from-[#FFF3E6]/80 to-[#EEF0FB]/60 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                <th className="py-4 px-5">{meta.singular}</th>
                <th className="py-4 px-4">Vendor / Business</th>
                {kind === 'product' && (
                  <>
                    <th className="py-4 px-4">Price &amp; Stock</th>
                    <th className="py-4 px-4">City</th>
                  </>
                )}
                {kind === 'service' && (
                  <>
                    <th className="py-4 px-4">Price &amp; Duration</th>
                    <th className="py-4 px-4">Category</th>
                  </>
                )}
                {kind === 'offer' && (
                  <>
                    <th className="py-4 px-4">Offer &amp; Code</th>
                    <th className="py-4 px-4">City &amp; Valid Until</th>
                  </>
                )}
                {kind === 'event' && (
                  <>
                    <th className="py-4 px-4">Date &amp; Venue</th>
                    <th className="py-4 px-4">Entry Price</th>
                  </>
                )}
                {kind === 'job' && (
                  <>
                    <th className="py-4 px-4">Salary &amp; Type</th>
                    <th className="py-4 px-4">Location &amp; Applicants</th>
                  </>
                )}
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4DA] bg-white">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-5 text-center text-[#5B6280]">
                    No {meta.singular.toLowerCase()}s match your current filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  const listing = listingMap.get(item.listingId);
                  const imgs = getItemImages(item);
                  const thumb = imgs[0];
                  const resStatus = getResourceStatus(item);
                  const isPending = item.approvalStatus === 'pending';

                  return (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.2) }}
                      onClick={() => setSelectedId(item.id)}
                      className={`hover:bg-[#FFFBF6] transition-colors cursor-pointer group ${
                        selectedId === item.id ? 'bg-[#FFF5EC]' : ''
                      }`}
                    >
                      {/* Primary Column */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 max-w-[280px]">
                          {kind !== 'job' ? (
                            <div className="relative shrink-0">
                              <SafeImage
                                src={thumb}
                                alt={item.title}
                                className="w-11 h-11 rounded-xl object-cover border border-[#EBE4DA] shadow-xs group-hover:scale-105 transition-transform"
                              />
                              {imgs.length > 1 && (
                                <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#1E2A5E] text-white text-[9px] font-bold">
                                  +{imgs.length - 1}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-[#EEF0FB] text-[#1E2A5E] flex items-center justify-center shrink-0">
                              <Briefcase className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#1E2A5E] text-sm truncate group-hover:text-[#E2682B] transition-colors">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#5B6280] truncate">
                              {'category' in item && item.category
                                ? item.category
                                : 'experience' in item
                                ? `Exp: ${item.experience}`
                                : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Vendor / Business */}
                      <td className="py-3.5 px-4 text-[#5B6280]">
                        <p className="font-semibold text-[#1B2140] truncate max-w-[180px]">
                          {('vendorName' in item && item.vendorName) ||
                            ('organizerName' in item && item.organizerName) ||
                            ('companyName' in item && item.companyName) ||
                            listing?.name ||
                            'Vendor'}
                        </p>
                        <p className="text-[11px] truncate max-w-[180px]">
                          {listing ? `${listing.area}, ${listing.city}` : item.listingId}
                        </p>
                      </td>

                      {/* Kind-Specific Columns */}
                      {kind === 'product' && (() => {
                        const p = item as ProductItem;
                        return (
                          <>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#1E2A5E] font-mono-num">{formatINR(p.price)}</p>
                              <p className="text-[11px] text-[#5B6280]">
                                {p.discountPercent > 0 ? `${p.discountPercent}% off · ` : ''}
                                <span className={p.inStock ? 'text-[#2B7A50]' : 'text-[#C9423B]'}>
                                  {p.inStock ? 'In Stock' : 'Out of Stock'}
                                </span>
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-[#5B6280] font-medium">{p.city || listing?.city || '—'}</td>
                          </>
                        );
                      })()}

                      {kind === 'service' && (() => {
                        const s = item as ServiceItem;
                        return (
                          <>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#1E2A5E] font-mono-num">{formatINR(s.price)}</p>
                              <p className="text-[11px] text-[#5B6280]">{s.duration || 'Standard'}</p>
                            </td>
                            <td className="py-3.5 px-4 text-[#5B6280] font-medium">{s.category}</td>
                          </>
                        );
                      })()}

                      {kind === 'offer' && (() => {
                        const o = item as OfferItem;
                        return (
                          <>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#E2682B]">{o.badge || o.discountText}</p>
                              <p className="text-[11px] font-mono-num text-[#1E2A5E]">Code: {o.code || '—'}</p>
                            </td>
                            <td className="py-3.5 px-4 text-[#5B6280]">
                              <p className="font-medium text-[#1B2140]">{o.city}</p>
                              <p className="text-[11px]">Valid: {o.validUntil}</p>
                            </td>
                          </>
                        );
                      })()}

                      {kind === 'event' && (() => {
                        const ev = item as EventItem;
                        return (
                          <>
                            <td className="py-3.5 px-4 text-[#5B6280]">
                              <p className="font-semibold text-[#1B2140]">{ev.date} · {ev.time}</p>
                              <p className="text-[11px] truncate max-w-[180px]">{ev.venue}, {ev.city}</p>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#1E2A5E] font-mono-num">
                              {ev.price === 0 ? 'Free' : formatINR(ev.price)}
                            </td>
                          </>
                        );
                      })()}

                      {kind === 'job' && (() => {
                        const j = item as JobItem;
                        return (
                          <>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#1E2A5E] font-mono-num">
                                {formatINR(j.salaryMin)}–{formatINR(j.salaryMax)}
                              </p>
                              <p className="text-[11px] text-[#5B6280]">{j.type}</p>
                            </td>
                            <td className="py-3.5 px-4 text-[#5B6280]">
                              <p className="font-medium text-[#1B2140]">{j.location}</p>
                              <p className="text-[11px]">{j.applicantsCount} applicants</p>
                            </td>
                          </>
                        );
                      })()}

                      {/* Resource Status */}
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            resStatus === 'active' || resStatus === 'upcoming'
                              ? 'navy'
                              : resStatus === 'schedule'
                              ? 'orange'
                              : 'neutral'
                          }
                        >
                          {resStatus}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {(item.approvalStatus || 'approved') === 'approved' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold text-[11px] bg-[#ECF8F1] text-[#2B7A50] border border-[#BDE4CD]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                            </span>
                          )}
                          {item.approvalStatus === 'rejected' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold text-[11px] bg-[#FDF0EF] text-[#C9423B] border border-[#F5C6C3]">
                              <XCircle className="w-3.5 h-3.5" /> Rejected
                            </span>
                          )}
                          {item.approvalStatus === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onApproveReject(kind, item.id, item.title, 'approved', '')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold text-[11px] bg-[#ECF8F1] text-[#2B7A50] border border-[#BDE4CD] hover:bg-[#DCF3E6] cursor-pointer transition-all"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => onApproveReject(kind, item.id, item.title, 'rejected', '')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-bold text-[11px] bg-[#FDF0EF] text-[#C9423B] border border-[#F5C6C3] hover:bg-[#FCE2E0] cursor-pointer transition-all"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right-Side Detail Inspection Sidebar (Drawer) */}
      <Drawer
        open={Boolean(selectedItem)}
        onClose={() => setSelectedId(null)}
        title={selectedItem?.title || ''}
        subtitle={`${meta.singular} Details & Super Admin Review`}
      >
        {selectedItem && (() => {
          const prev = (selectedItem as any).previousData as Record<string, any> | undefined;
          const hasPrev = Boolean(prev && Object.keys(prev).length > 0);
          const isChanged = (key: string) => {
            if (!hasPrev || !(key in prev!)) return false;
            return JSON.stringify(prev![key]) !== JSON.stringify((selectedItem as any)[key]);
          };
          const anyFieldEdited = hasPrev && Object.keys(prev!).some((k) => isChanged(k));
          const prevImageSet = new Set<string>(
            hasPrev
              ? [prev!.image, ...(Array.isArray(prev!.images) ? prev!.images : [])].filter(Boolean)
              : []
          );
          const isImageEdited = (img: string) => hasPrev && !prevImageSet.has(img);
          const cardCls = (edited: boolean) =>
            edited
              ? 'p-3 rounded-xl bg-[#FFF4EB] border border-[#E2682B] ring-2 ring-[#E2682B]/15'
              : 'p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA]';
          const descCls = (edited: boolean) =>
            edited
              ? 'p-3.5 rounded-xl bg-[#FFF4EB] border border-[#E2682B] ring-2 ring-[#E2682B]/15'
              : 'p-3.5 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA]';
          const EditedPill = ({ was }: { was?: React.ReactNode }) => (
            <>
              <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded bg-[#E2682B] text-white text-[9px] font-bold uppercase tracking-wider">
                Edited
              </span>
              {was !== undefined && was !== '' && (
                <p className="text-[11px] text-[#B45309] mt-1 line-through opacity-85">Was: {was}</p>
              )}
            </>
          );

          const activeImg = selectedImages[Math.min(activeImageIndex, Math.max(0, selectedImages.length - 1))];
          const activeImgEdited = Boolean(activeImg && isImageEdited(activeImg));

          return (
          <div className="space-y-5 text-sm">
            {/* Status Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{meta.singular}</Badge>
              <Badge variant={getApprovalBadgeVariant(selectedItem.approvalStatus)}>
                Approval: {getApprovalLabel(selectedItem.approvalStatus)}
              </Badge>
              <Badge variant="neutral">Status: {getResourceStatus(selectedItem)}</Badge>
              {anyFieldEdited && (
                <Badge variant="orange">
                  <Edit3 className="w-3 h-3" /> Edited Submission
                </Badge>
              )}
            </div>

            {anyFieldEdited && (
              <div className="p-3 rounded-xl bg-[#FFF4EB] border border-[#E2682B]/40 text-xs text-[#9A3412] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#E2682B] shrink-0" />
                <span>
                  <strong>Edit Review:</strong> Highlighted fields and images were modified since last approval.
                </span>
              </div>
            )}

            {isChanged('title') && (
              <div className={cardCls(true)}>
                <p className="text-[#8E94AC] text-xs flex items-center">
                  Title <EditedPill />
                </p>
                <p className="font-bold text-[#1E2A5E] mt-0.5">{selectedItem.title}</p>
                <p className="text-[11px] text-[#B45309] mt-0.5 line-through opacity-85">Was: {prev!.title}</p>
              </div>
            )}

            {/* Images Gallery */}
            {selectedImages.length > 0 ? (
              <div className="space-y-2.5">
                <div
                  className={`relative rounded-2xl overflow-hidden bg-[#FFFBF6] aspect-[16/10] border-2 ${
                    activeImgEdited ? 'border-[#E2682B] ring-2 ring-[#E2682B]/25' : 'border-[#EBE4DA]'
                  }`}
                >
                  <SafeImage
                    src={activeImg}
                    alt={selectedItem.title}
                    className="w-full h-full object-cover"
                  />
                  {activeImgEdited && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#E2682B] text-white text-[10px] font-bold uppercase tracking-wider shadow">
                      Edited / New Image
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold inline-flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    {Math.min(activeImageIndex, selectedImages.length - 1) + 1} / {selectedImages.length}
                  </span>
                </div>
                {selectedImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {selectedImages.map((img, i) => {
                      const thumbEdited = isImageEdited(img);
                      return (
                        <button
                          key={`${img}-${i}`}
                          type="button"
                          onClick={() => setActiveImageIndex(i)}
                          className={`relative w-16 h-12 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                            i === activeImageIndex
                              ? 'border-[#E2682B] ring-2 ring-[#E2682B]/20'
                              : thumbEdited
                              ? 'border-[#E2682B]/80'
                              : 'border-[#EBE4DA] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <SafeImage src={img} alt={`${selectedItem.title} ${i + 1}`} className="w-full h-full object-cover" />
                          {thumbEdited && (
                            <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#E2682B] ring-1 ring-white" title="Edited / New Image" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              kind !== 'job' && (
                <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-dashed border-[#EBE4DA] text-xs text-[#8E94AC] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> No images uploaded for this {meta.singular.toLowerCase()}.
                </div>
              )
            )}

            {/* Vendor / Business Card */}
            <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1E2A5E] text-white flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8E94AC]">Vendor / Business</p>
                <p className="font-bold text-[#1E2A5E] truncate">
                  {('vendorName' in selectedItem && selectedItem.vendorName) ||
                    ('organizerName' in selectedItem && selectedItem.organizerName) ||
                    ('companyName' in selectedItem && selectedItem.companyName) ||
                    selectedListing?.name ||
                    selectedItem.vendorId}
                </p>
                {selectedListing && (
                  <p className="text-xs text-[#5B6280] truncate">
                    {selectedListing.area}, {selectedListing.city}
                  </p>
                )}
              </div>
            </div>

            {/* Type-Specific Details Grid */}
            {kind === 'product' && (() => {
              const p = selectedItem as ProductItem;
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={cardCls(isChanged('price'))}>
                      <p className="text-[#8E94AC]">Selling Price {isChanged('price') && <EditedPill />}</p>
                      <p className="font-bold text-[#1E2A5E] text-base font-mono-num mt-0.5">{formatINR(p.price)}</p>
                      {isChanged('price') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {formatINR(prev!.price)}</p>}
                    </div>
                    <div className={cardCls(isChanged('originalPrice'))}>
                      <p className="text-[#8E94AC]">Original Price {isChanged('originalPrice') && <EditedPill />}</p>
                      <p className="font-bold text-[#5B6280] text-base font-mono-num mt-0.5">
                        {formatINR(p.originalPrice)} ({p.discountPercent}% off)
                      </p>
                      {isChanged('originalPrice') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {formatINR(prev!.originalPrice)}</p>}
                    </div>
                    <div className={cardCls(isChanged('category'))}>
                      <p className="text-[#8E94AC]">Category {isChanged('category') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{p.category}</p>
                      {isChanged('category') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.category}</p>}
                    </div>
                    <div className={cardCls(isChanged('city') || isChanged('inStock'))}>
                      <p className="text-[#8E94AC]">Stock &amp; City {(isChanged('city') || isChanged('inStock')) && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">
                        {p.inStock ? 'In Stock' : 'Out of Stock'} · {p.city || selectedListing?.city || '—'}
                      </p>
                      {(isChanged('city') || isChanged('inStock')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">
                          Was: {prev!.inStock ? 'In Stock' : 'Out of Stock'} · {prev!.city || '—'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={descCls(isChanged('description'))}>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-1">Description {isChanged('description') && <EditedPill />}</p>
                    <p className="text-xs text-[#5B6280] leading-relaxed whitespace-pre-line">
                      {p.description || 'No description provided.'}
                    </p>
                    {isChanged('description') && (
                      <p className="text-[11px] text-[#B45309] mt-1.5 line-through">Was: {prev!.description || '—'}</p>
                    )}
                  </div>
                </div>
              );
            })()}

            {kind === 'service' && (() => {
              const s = selectedItem as ServiceItem;
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={cardCls(isChanged('price'))}>
                      <p className="text-[#8E94AC]">Service Price {isChanged('price') && <EditedPill />}</p>
                      <p className="font-bold text-[#1E2A5E] text-base font-mono-num mt-0.5">{formatINR(s.price)}</p>
                      {isChanged('price') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {formatINR(prev!.price)}</p>}
                    </div>
                    <div className={cardCls(isChanged('duration'))}>
                      <p className="text-[#8E94AC]">Duration {isChanged('duration') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{s.duration || 'Standard'}</p>
                      {isChanged('duration') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.duration}</p>}
                    </div>
                    <div className={`${cardCls(isChanged('category'))} col-span-2`}>
                      <p className="text-[#8E94AC]">Category {isChanged('category') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{s.category}</p>
                      {isChanged('category') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.category}</p>}
                    </div>
                  </div>
                  <div className={descCls(isChanged('description'))}>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-1">Description {isChanged('description') && <EditedPill />}</p>
                    <p className="text-xs text-[#5B6280] leading-relaxed whitespace-pre-line">
                      {s.description || 'No description provided.'}
                    </p>
                    {isChanged('description') && (
                      <p className="text-[11px] text-[#B45309] mt-1.5 line-through">Was: {prev!.description || '—'}</p>
                    )}
                  </div>
                </div>
              );
            })()}

            {kind === 'offer' && (() => {
              const o = selectedItem as OfferItem;
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={cardCls(isChanged('badge') || isChanged('discountText'))}>
                      <p className="text-[#8E94AC]">Badge / Discount {(isChanged('badge') || isChanged('discountText')) && <EditedPill />}</p>
                      <p className="font-bold text-[#E2682B] mt-0.5">{o.badge} · {o.discountText}</p>
                      {(isChanged('badge') || isChanged('discountText')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.badge} · {prev!.discountText}</p>
                      )}
                    </div>
                    <div className={cardCls(isChanged('code'))}>
                      <p className="text-[#8E94AC]">Promo Code {isChanged('code') && <EditedPill />}</p>
                      <p className="font-bold text-[#1E2A5E] font-mono-num mt-0.5">{o.code || '—'}</p>
                      {isChanged('code') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.code || '—'}</p>}
                    </div>
                    <div className={cardCls(isChanged('validUntil'))}>
                      <p className="text-[#8E94AC]">Valid Until {isChanged('validUntil') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{o.validUntil}</p>
                      {isChanged('validUntil') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.validUntil}</p>}
                    </div>
                    <div className={cardCls(isChanged('city') || isChanged('category'))}>
                      <p className="text-[#8E94AC]">City &amp; Category {(isChanged('city') || isChanged('category')) && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{o.city} · {o.category}</p>
                      {(isChanged('city') || isChanged('category')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.city} · {prev!.category}</p>
                      )}
                    </div>
                  </div>
                  <div className={descCls(isChanged('subtitle'))}>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-1">Offer Details {isChanged('subtitle') && <EditedPill />}</p>
                    <p className="text-xs text-[#5B6280] leading-relaxed whitespace-pre-line">
                      {o.subtitle || 'No subtitle details provided.'}
                    </p>
                    {isChanged('subtitle') && (
                      <p className="text-[11px] text-[#B45309] mt-1.5 line-through">Was: {prev!.subtitle || '—'}</p>
                    )}
                  </div>
                </div>
              );
            })()}

            {kind === 'event' && (() => {
              const ev = selectedItem as EventItem;
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={cardCls(isChanged('date') || isChanged('time'))}>
                      <p className="text-[#8E94AC]">Date &amp; Time {(isChanged('date') || isChanged('time')) && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#E2682B]" /> {ev.date} · {ev.time}
                      </p>
                      {(isChanged('date') || isChanged('time')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.date} · {prev!.time}</p>
                      )}
                    </div>
                    <div className={cardCls(isChanged('price'))}>
                      <p className="text-[#8E94AC]">Entry Price {isChanged('price') && <EditedPill />}</p>
                      <p className="font-bold text-[#1E2A5E] font-mono-num mt-0.5">
                        {ev.price === 0 ? 'Free Entry' : formatINR(ev.price)}
                      </p>
                      {isChanged('price') && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">
                          Was: {prev!.price === 0 ? 'Free Entry' : formatINR(prev!.price)}
                        </p>
                      )}
                    </div>
                    <div className={`${cardCls(isChanged('venue') || isChanged('city'))} col-span-2`}>
                      <p className="text-[#8E94AC]">Venue &amp; City {(isChanged('venue') || isChanged('city')) && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#E2682B]" /> {ev.venue}, {ev.city}
                      </p>
                      {(isChanged('venue') || isChanged('city')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.venue}, {prev!.city}</p>
                      )}
                    </div>
                    <div className={cardCls(isChanged('category'))}>
                      <p className="text-[#8E94AC]">Category {isChanged('category') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{ev.category}</p>
                      {isChanged('category') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.category}</p>}
                    </div>
                    <div className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA]">
                      <p className="text-[#8E94AC]">Interested</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#1E2A5E]" /> {ev.interestedCount} people
                      </p>
                    </div>
                  </div>
                  {(ev.scheduledStart || ev.scheduledEnd) && (
                    <div className="p-3 rounded-xl bg-[#FFF3E6] border border-[#F2D5BC] text-xs text-[#1E2A5E]">
                      <strong>Schedule Window:</strong> {ev.scheduledStart || 'Immediate'} → {ev.scheduledEnd || 'Open-ended'}
                    </div>
                  )}
                  <div className={descCls(isChanged('description'))}>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-1">Description {isChanged('description') && <EditedPill />}</p>
                    <p className="text-xs text-[#5B6280] leading-relaxed whitespace-pre-line">
                      {ev.description || 'No description provided.'}
                    </p>
                    {isChanged('description') && (
                      <p className="text-[11px] text-[#B45309] mt-1.5 line-through">Was: {prev!.description || '—'}</p>
                    )}
                  </div>
                </div>
              );
            })()}

            {kind === 'job' && (() => {
              const j = selectedItem as JobItem;
              return (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className={cardCls(isChanged('salaryMin') || isChanged('salaryMax'))}>
                      <p className="text-[#8E94AC]">Salary Range {(isChanged('salaryMin') || isChanged('salaryMax')) && <EditedPill />}</p>
                      <p className="font-bold text-[#1E2A5E] font-mono-num mt-0.5">
                        {formatINR(j.salaryMin)} – {formatINR(j.salaryMax)}
                      </p>
                      {(isChanged('salaryMin') || isChanged('salaryMax')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">
                          Was: {formatINR(prev!.salaryMin)} – {formatINR(prev!.salaryMax)}
                        </p>
                      )}
                    </div>
                    <div className={cardCls(isChanged('type') || isChanged('experience'))}>
                      <p className="text-[#8E94AC]">Job Type &amp; Exp {(isChanged('type') || isChanged('experience')) && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{j.type} · {j.experience}</p>
                      {(isChanged('type') || isChanged('experience')) && (
                        <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.type} · {prev!.experience}</p>
                      )}
                    </div>
                    <div className={cardCls(isChanged('location'))}>
                      <p className="text-[#8E94AC]">Location {isChanged('location') && <EditedPill />}</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">{j.location}</p>
                      {isChanged('location') && <p className="text-[11px] text-[#B45309] mt-0.5 line-through">Was: {prev!.location}</p>}
                    </div>
                    <div className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA]">
                      <p className="text-[#8E94AC]">Posted / Applicants</p>
                      <p className="font-semibold text-[#1E2A5E] mt-0.5">
                        {j.postedDate} · {j.applicantsCount} applicants
                      </p>
                    </div>
                  </div>
                  {(j.scheduledStart || j.scheduledEnd) && (
                    <div className="p-3 rounded-xl bg-[#FFF3E6] border border-[#F2D5BC] text-xs text-[#1E2A5E]">
                      <strong>Schedule Window:</strong> {j.scheduledStart || 'Immediate'} → {j.scheduledEnd || 'Open-ended'}
                    </div>
                  )}
                  {j.skills && j.skills.length > 0 && (
                    <div className={isChanged('skills') ? 'p-3 rounded-xl bg-[#FFF4EB] border border-[#E2682B]' : ''}>
                      <p className="text-xs font-bold text-[#1E2A5E] mb-1.5">
                        Required Skills {isChanged('skills') && <EditedPill />}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {j.skills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-1 rounded-full bg-[#EEF0FB] text-[#1E2A5E] text-[11px] font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className={descCls(isChanged('description'))}>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-1">Job Description {isChanged('description') && <EditedPill />}</p>
                    <p className="text-xs text-[#5B6280] leading-relaxed whitespace-pre-line">
                      {j.description || 'No description provided.'}
                    </p>
                    {isChanged('description') && (
                      <p className="text-[11px] text-[#B45309] mt-1.5 line-through">Was: {prev!.description || '—'}</p>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Super Admin Approval / Rejection Controls */}
            <div className="pt-3 border-t border-[#EBE4DA] space-y-3">
              <Textarea
                label="Rejection Reason / Review Note (optional)"
                rows={2}
                value={rejectionNote}
                onChange={(e) => setRejectionNote(e.target.value)}
                placeholder="Explain why this item was rejected (visible to vendor if rejected)..."
              />

              <div className="flex flex-wrap items-center gap-2">
                {(selectedItem.approvalStatus || 'approved') === 'approved' && (
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={submitting}
                    onClick={() => handleDecision(selectedItem, 'rejected')}
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4" />
                    Suspend
                  </Button>
                )}
                {selectedItem.approvalStatus === 'rejected' && (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={submitting}
                    onClick={() => handleDecision(selectedItem, 'approved')}
                    className="flex-1"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve &amp; Publish
                  </Button>
                )}
                {selectedItem.approvalStatus === 'pending' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleDecision(selectedItem, 'approved')}
                      className="flex-1"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve &amp; Publish
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleDecision(selectedItem, 'rejected')}
                      className="flex-1"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </Button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {onEdit ? (
                  <Button variant="secondary" size="sm" onClick={() => onEdit(selectedItem)}>
                    <Edit3 className="w-3.5 h-3.5" /> Edit {meta.singular}
                  </Button>
                ) : (
                  <span />
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await onDelete(kind, selectedItem.id, selectedItem.title);
                    setSelectedId(null);
                  }}
                  className="text-[#C9423B] hover:bg-[#FDF0EF]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </div>
          </div>
          );
        })()}
      </Drawer>
    </motion.div>
  );
}
