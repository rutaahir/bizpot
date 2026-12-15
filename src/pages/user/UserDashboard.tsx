import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiDelete, apiPost } from '../../api/client';
import { rankListingsForCity } from '../../utils/bizpotRules';
import { DashboardLayout, type DashboardNavItem } from '../../layouts/DashboardLayout';
import {
  Badge,
  Button,
  Input,
  Rating,
  StatCard,
  Textarea,
  Timeline,
  Toggle,
} from '../../components/ui/Primitives';
import { EmptyState, Modal } from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';

export function UserDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    userProfile,
    updateUserProfile,
    selectedCity,
    listings,
    bookmarks,
    recentlyViewed,
    inquiries,
    setInquiries,
    jobApplications,
    setJobApplications,
    reviews,
    updateReview,
    deleteReview,
    savedAlerts,
    addSavedAlert,
    toggleSavedAlert,
    deleteSavedAlert,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    currentUserId,
    authLogout,
    categories,
    addToast,
  } = useApp();

  const activeTab = section || 'overview';
  const setTab = (id: string) => navigate(id === 'overview' ? '/user' : `/user/${id}`);

  // Profile edit state synced with active user
  const [profileForm, setProfileForm] = useState(userProfile);
  useEffect(() => {
    setProfileForm(userProfile);
  }, [userProfile]);

  // Edit review modal
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editText, setEditText] = useState('');
  const [editRating, setEditRating] = useState(5);
  // Delete account modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  // Resume preview modal
  const [resumePreview, setResumePreview] = useState<{ name: string; url: string; jobTitle: string } | null>(null);
  // Inquiries filter
  const [inqFilter, setInqFilter] = useState<'All' | 'New' | 'Contacted' | 'Closed'>('All');
  // New Search Alert modal
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertForm, setAlertForm] = useState({ name: '', query: '', city: selectedCity === 'All Cities' ? 'Ahmedabad' : selectedCity, category: 'All', frequency: 'Daily' as 'Instant' | 'Daily' | 'Weekly' });
  // Change password state
  const [pwForm, setPwForm] = useState({ current: '', next: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const myInquiries = useMemo(
    () => inquiries.filter((i) => i.userId === currentUserId),
    [currentUserId, inquiries]
  );
  const myApps = useMemo(
    () => jobApplications.filter((a) => a.userId === currentUserId),
    [currentUserId, jobApplications]
  );
  const myReviews = useMemo(
    () => reviews.filter((r) => r.userId === currentUserId),
    [currentUserId, reviews]
  );
  const bookmarkedListings = useMemo(
    () => bookmarks.map((id) => listings.find((l) => l.id === id)).filter(Boolean),
    [bookmarks, listings]
  );
  const recentListings = useMemo(
    () => recentlyViewed.map((id) => listings.find((l) => l.id === id)).filter(Boolean),
    [listings, recentlyViewed]
  );
  const recommended = useMemo(
    () => rankListingsForCity(listings.filter((l) => l.status === 'approved'), selectedCity, 3).items,
    [listings, selectedCity]
  );
  const userNotifs = notifications.filter(
    (n) => (n.audience === 'user' || n.audience === 'all') && (!n.userId || n.userId === currentUserId)
  );

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, badge: bookmarks.length },
    { id: 'history', label: 'Recently Viewed', icon: Clock },
    { id: 'inquiries', label: 'My Inquiries', icon: MessageSquare, badge: myInquiries.length },
    { id: 'applications', label: 'My Job Applications', icon: Briefcase, badge: myApps.length },
    { id: 'reviews', label: 'My Reviews', icon: Star, badge: myReviews.length },
    { id: 'alerts', label: 'Saved Search Alerts', icon: Search, badge: savedAlerts.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: userNotifs.filter((n) => !n.read).length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getTimelineSteps = (status: string, date: string) => {
    if (status === 'Rejected') {
      return [
        { title: 'Submitted', time: date, done: true, active: false },
        { title: 'Under Review', time: 'Completed', done: true, active: false },
        { title: 'Not Selected', time: 'Updated by employer', done: false, active: true },
      ];
    }
    const order = ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Hired'];
    const idx = Math.max(0, order.indexOf(status));
    const steps = idx >= 4 ? order : order.slice(0, 4);
    return steps.map((step, i) => ({
      title: step,
      time: i === 0 ? date : i < idx ? 'Completed' : i === idx ? 'Current Stage' : 'Pending',
      done: i < idx || (status === 'Hired' && i === idx),
      active: i === idx && status !== 'Hired',
    }));
  };

  const parseApplicationMeta = (coverNote: string) => {
    const raw = coverNote || '';
    const [firstLine, ...restLines] = raw.split('\n');
    let resumeUrl = '';
    const chips: string[] = [];
    let body = raw;

    if (firstLine && (firstLine.includes('Resume File:') || firstLine.includes('Experience:') || firstLine.includes('Availability:'))) {
      firstLine.split('|').forEach((part) => {
        const trimmed = part.trim();
        if (trimmed.startsWith('Resume File:')) {
          resumeUrl = trimmed.replace('Resume File:', '').trim();
        } else if (trimmed) {
          chips.push(trimmed);
        }
      });
      body = restLines.join('\n').trim();
    }
    return { resumeUrl, chips, body };
  };

  return (
    <DashboardLayout
      portalTitle="User Portal"
      portalAccent="#1E2A5E"
      portalBadge={userProfile.city}
      navItems={navItems}
      activeId={activeTab}
      onSelect={setTab}
      audience="user"
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-7">
          <div className="rounded-[26px] bg-gradient-to-r from-[#FFF3E6] via-white to-[#EEF0FB] border border-[#EBE4DA] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#E2682B]">Welcome back</p>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E] mt-1">
                Hello, {userProfile.firstName}!
              </h2>
              <p className="text-sm text-[#5B6280] mt-1">
                Exploring {selectedCity} · Track your inquiries, job interviews, reviews, and saved neighborhood favorites.
              </p>
            </div>
            <Button variant="primary" onClick={() => navigate('/listings')}>
              Explore {selectedCity}
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Saved Bookmarks" value={bookmarks.length} icon={<Bookmark className="w-5 h-5" />} />
            <StatCard label="Active Inquiries" value={myInquiries.length} icon={<MessageSquare className="w-5 h-5" />} />
            <StatCard label="Job Applications" value={myApps.length} icon={<Briefcase className="w-5 h-5" />} />
            <StatCard label="Reviews Published" value={myReviews.length} icon={<Star className="w-5 h-5" />} />
          </div>

          {/* Recent Activity + Recommended */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bp-card rounded-[24px] p-6">
              <h3 className="text-base font-display font-bold text-[#1E2A5E] mb-4">Recent Activity</h3>
              <Timeline
                items={[
                  ...myInquiries.slice(0, 2).map((inq) => ({
                    title: `Inquiry to ${inq.listingName}`,
                    subtitle: `${inq.subject} · Status: ${inq.status}`,
                    time: inq.date,
                    done: inq.status === 'Closed',
                    active: inq.status !== 'Closed',
                  })),
                  ...myApps.slice(0, 2).map((app) => ({
                    title: `Applied: ${app.jobTitle}`,
                    subtitle: `${app.vendorName} · ${app.status}`,
                    time: app.appliedDate,
                    active: true,
                  })),
                ]}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">
                  Recommended in {selectedCity}
                </h3>
                <Link to="/listings" className="text-xs font-semibold text-[#E2682B] hover:underline">
                  See more &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommended.slice(0, 2).map((l) => (
                  <ListingCard key={l.id} listing={l} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bp-card rounded-[24px] p-6 sm:p-7">
          <h2 className="text-lg font-display font-bold text-[#1E2A5E] mb-5">Personal Information</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUserProfile(profileForm);
              addToast('Profile saved', 'Your account details have been updated.', 'success');
            }}
            className="space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="First Name" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} required />
              <Input label="Last Name" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Email" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} required />
              <Input label="Phone" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} required />
            </div>
            <Input label="Primary City" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
            <Textarea label="Short Bio" value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
            <Button type="submit" variant="primary">Save Changes</Button>
          </form>
        </div>
      )}

      {/* BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <div>
          {bookmarkedListings.length === 0 ? (
            <EmptyState title="No bookmarks yet" description="Save listings while browsing to find them quickly here." actionLabel="Explore Listings" onAction={() => navigate('/listings')} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {bookmarkedListings.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
            </div>
          )}
        </div>
      )}

      {/* RECENTLY VIEWED */}
      {activeTab === 'history' && (
        <div>
          {recentListings.length === 0 ? (
            <EmptyState
              title="No recently viewed listings"
              description="Businesses you visit will appear here for quick access."
              actionLabel="Browse Listings"
              onAction={() => navigate('/listings')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {recentListings.map((l) => (l ? <ListingCard key={l.id} listing={l} /> : null))}
            </div>
          )}
        </div>
      )}

      {/* MY INQUIRIES */}
      {activeTab === 'inquiries' && (() => {
        const filteredInq = inqFilter === 'All' ? myInquiries : myInquiries.filter((i) => i.status === inqFilter);
        return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(['All', 'New', 'Contacted', 'Closed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setInqFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    inqFilter === st
                      ? 'bg-[#1E2A5E] text-white'
                      : 'bg-white border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#5B6280] tabular-nums">{filteredInq.length} inquiries</span>
          </div>

          {filteredInq.length === 0 ? (
            <EmptyState title="No inquiries found" description="Inquire on any business, service, or product to track replies here." actionLabel="Browse Listings" onAction={() => navigate('/listings')} />
          ) : (
            filteredInq.map((inq) => (
              <div key={inq.id} className="bp-card rounded-[22px] p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link to={`/listings/${inq.listingId}`} className="text-base font-display font-bold text-[#1E2A5E] hover:text-[#E2682B]">
                      {inq.listingName}
                    </Link>
                    <p className="text-xs font-semibold text-[#E2682B]">{inq.subject}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={inq.status === 'Closed' ? 'success' : inq.status === 'Contacted' ? 'navy' : 'orange'}>
                      {inq.status}
                    </Badge>
                    <span className="text-xs text-[#5B6280] tabular-nums">{inq.date}</span>
                    <button
                      type="button"
                      title="Delete inquiry"
                      onClick={async () => {
                        setInquiries((prev) => prev.filter((x) => x.id !== inq.id));
                        await apiDelete(`/directory/inquiries/${inq.id}/`).catch(() => {});
                        addToast('Inquiry removed', undefined, 'info');
                      }}
                      className="p-1.5 rounded-lg text-[#C9423B] hover:bg-[#FDECEC] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#5B6280]">{inq.message}</p>
                {inq.vendorReply && (
                  <div className="rounded-2xl bg-[#ECF8F1] border border-[#3E9B6B]/25 p-4 text-xs text-[#1B2140]">
                    <p className="font-bold text-[#26734B]">Vendor Reply</p>
                    <p className="mt-1">{inq.vendorReply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        );
      })()}

      {/* MY JOB APPLICATIONS (with dynamic status timeline & Resume viewer) */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          {myApps.length === 0 ? (
            <EmptyState title="No job applications yet" description="Explore local and remote openings on BizPot Jobs." actionLabel="Browse Jobs" onAction={() => navigate('/jobs')} />
          ) : (
            myApps.map((app) => {
              const meta = parseApplicationMeta(app.coverNote);
              const statusVariant =
                app.status === 'Hired' || app.status === 'Shortlisted' || app.status === 'Interview Scheduled'
                  ? 'success'
                  : app.status === 'Rejected'
                    ? 'danger'
                    : app.status === 'Under Review'
                      ? 'orange'
                      : 'navy';

              return (
                <div key={app.id} className="bp-card rounded-[24px] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 border border-[#EBE4DA]">
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={statusVariant}>{app.status}</Badge>
                      <span className="text-xs text-[#5B6280] tabular-nums">Applied {app.appliedDate}</span>
                    </div>

                    <div>
                      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{app.jobTitle}</h3>
                      <Link to={`/listings/${app.listingId}`} className="text-xs font-semibold text-[#E2682B] hover:underline inline-flex items-center gap-1 mt-0.5">
                        {app.vendorName}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    {meta.chips.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {meta.chips.map((chip) => (
                          <span key={chip} className="px-2.5 py-1 rounded-lg bg-[#FFF6EC] border border-[#EBE4DA] text-[11px] font-semibold text-[#1E2A5E]">
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Resume Card + View/Download Button */}
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F7F8FC] border border-[#E6E9F4]">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#1E2A5E] shrink-0" />
                        <span className="text-xs font-semibold text-[#1E2A5E] truncate">{app.resumeName || 'Resume'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {meta.resumeUrl ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setResumePreview({ name: app.resumeName, url: meta.resumeUrl, jobTitle: app.jobTitle })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E2A5E] hover:bg-[#E2682B] text-white text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              View Resume
                            </button>
                            <a
                              href={meta.resumeUrl}
                              download={app.resumeName}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B] text-[11px] font-semibold"
                            >
                              <Download className="w-3 h-3" />
                            </a>
                          </>
                        ) : (
                          <span className="text-[11px] text-[#8E94AC]">File attached</span>
                        )}
                      </div>
                    </div>

                    {meta.body && (
                      <p className="text-xs text-[#5B6280] bg-[#FFFBF6] p-3 rounded-xl border border-[#EBE4DA] leading-relaxed">
                        {meta.body}
                      </p>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={async () => {
                          setJobApplications((prev) => prev.filter((x) => x.id !== app.id));
                          await apiDelete(`/directory/job-applications/${app.id}/`).catch(() => {});
                          addToast('Application withdrawn', app.jobTitle, 'info');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C9423B] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Withdraw Application
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 lg:border-l lg:border-[#EBE4DA] lg:pl-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-[#1E2A5E]">Application Progress</p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E9B6B]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Synced with employer
                      </span>
                    </div>
                    <Timeline items={getTimelineSteps(app.status, app.appliedDate)} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MY REVIEWS (Edit / Delete) */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {myReviews.length === 0 ? (
            <EmptyState title="No reviews written yet" description="Share your experience on any visited business profile." actionLabel="Find a Business" onAction={() => navigate('/listings')} />
          ) : (
            myReviews.map((r) => {
              const listing = listings.find((l) => l.id === r.listingId);
              return (
                <div key={r.id} className="bp-card rounded-[22px] p-5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link to={`/listings/${r.listingId}`} className="text-sm font-display font-bold text-[#1E2A5E] hover:text-[#E2682B]">
                        {listing?.name || 'Local Business'}
                      </Link>
                      <div className="mt-1">
                        <Rating value={r.rating} size="sm" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingReviewId(r.id);
                          setEditTitle(r.title);
                          setEditText(r.text);
                          setEditRating(r.rating);
                        }}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteReview(r.id)}>
                        <Trash2 className="w-3.5 h-3.5 text-[#C9423B]" />
                      </Button>
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-[#1B2140]">{r.title}</h4>
                  <p className="text-xs text-[#5B6280] leading-relaxed">{r.text}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SAVED SEARCH ALERTS */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5B6280]">Get notified when new businesses or jobs match your saved searches.</p>
            <Button size="sm" variant="primary" onClick={() => setAlertModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" /> New Search Alert
            </Button>
          </div>
          {savedAlerts.length === 0 ? (
            <EmptyState
              title="No saved search alerts"
              description="Create an alert to track new listings or jobs in your preferred city."
              actionLabel="Create Alert"
              onAction={() => setAlertModalOpen(true)}
            />
          ) : (
            <div className="space-y-3">
              {savedAlerts.map((al) => (
                <div key={al.id} className="bp-card rounded-[22px] p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{al.name}</h3>
                    <p className="text-xs text-[#5B6280] mt-0.5">{al.city} · {al.category} · {al.frequency}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Toggle checked={al.active} onChange={() => toggleSavedAlert(al.id)} />
                    <button type="button" onClick={() => deleteSavedAlert(al.id)} aria-label="Delete alert" className="p-2 text-[#C9423B] cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="space-y-3 max-w-3xl">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5B6280]">{userNotifs.filter((n) => !n.read).length} unread</p>
            {userNotifs.length > 0 && (
              <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer">
                Mark all read
              </button>
            )}
          </div>
          {userNotifs.length === 0 ? (
            <EmptyState title="No notifications yet" description="Application updates, inquiry replies, and alerts will appear here." />
          ) : (
            userNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`bp-card rounded-2xl p-4 cursor-pointer ${n.read ? 'opacity-75' : 'border-[#E2682B]/40'}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{n.title}</h3>
                  <span className="text-xs text-[#5B6280]">{n.time}</span>
                </div>
                <p className="text-xs text-[#5B6280] mt-1">{n.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl space-y-6">
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Notification Preferences</h2>
            <Toggle
              checked={userProfile.emailAlerts}
              onChange={(v) => updateUserProfile({ emailAlerts: v })}
              label="Email alerts for inquiry replies"
              description="Receive instant email updates when a vendor responds."
            />
            <Toggle
              checked={userProfile.whatsappAlerts}
              onChange={(v) => updateUserProfile({ whatsappAlerts: v })}
              label="WhatsApp job application updates"
              description="Get notified when employers shortlist or schedule interviews."
            />
            <Toggle
              checked={userProfile.weeklyDigest}
              onChange={(v) => updateUserProfile({ weeklyDigest: v })}
              label="Weekly neighborhood digest"
              description="Curated new openings and weekend offers in your selected city."
            />
          </div>

          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">Change Password</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!pwForm.current || pwForm.next.length < 6) {
                  addToast('Password must be at least 6 characters', undefined, 'warning');
                  return;
                }
                setPwSaving(true);
                try {
                  await apiPost('/accounts/auth/change-password/', {
                    current_password: pwForm.current,
                    new_password: pwForm.next,
                  });
                  setPwForm({ current: '', next: '' });
                  addToast('Password changed successfully', 'Your new password is active.', 'success');
                } catch (err: any) {
                  addToast('Password update failed', err?.message || 'Check your current password.', 'error');
                } finally {
                  setPwSaving(false);
                }
              }}
              className="space-y-3"
            >
              <Input
                label="Current password"
                type="password"
                required
                value={pwForm.current}
                onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
              />
              <Input
                label="New password"
                type="password"
                required
                value={pwForm.next}
                onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
              />
              <Button type="submit" variant="navy" size="sm" loading={pwSaving}>Update Password</Button>
            </form>
          </div>

          <div className="rounded-[24px] bg-[#FDECEC]/60 border border-[#C9423B]/25 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-display font-bold text-[#B2352E]">Delete Account</h3>
              <p className="text-xs text-[#5B6280] mt-0.5">Permanently remove your profile, bookmarks, and history.</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeleteModalOpen(true)}>
              Delete Account
            </Button>
          </div>
        </div>
      )}

      {/* EDIT REVIEW MODAL */}
      <Modal open={Boolean(editingReviewId)} onClose={() => setEditingReviewId(null)} title="Edit Your Review">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingReviewId) return;
            updateReview(editingReviewId, { rating: editRating, title: editTitle, text: editText });
            setEditingReviewId(null);
          }}
          className="space-y-4"
        >
          <Rating value={editRating} interactive onChange={setEditRating} size="lg" />
          <Input label="Headline" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
          <Textarea label="Review" value={editText} onChange={(e) => setEditText(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditingReviewId(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Review</Button>
          </div>
        </form>
      </Modal>

      {/* DELETE ACCOUNT MODAL */}
      <Modal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Confirm Account Deletion">
        <p className="text-sm text-[#5B6280] mb-5">
          Are you sure? In this Phase 1 demo, confirming will sign you out and switch back to Guest mode.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>Keep Account</Button>
          <Button
            variant="danger"
            onClick={async () => {
              setDeleteModalOpen(false);
              await authLogout();
              navigate('/');
            }}
          >
            Confirm Delete
          </Button>
        </div>
      </Modal>

      {/* RESUME PREVIEW MODAL */}
      <Modal
        open={Boolean(resumePreview)}
        onClose={() => setResumePreview(null)}
        title={resumePreview?.name || 'Uploaded Resume'}
        subtitle={`Submitted for ${resumePreview?.jobTitle || ''}`}
        maxWidth="max-w-3xl"
      >
        {resumePreview && (
          <div className="space-y-4">
            {/\.(pdf)$/i.test(resumePreview.url) ? (
              <iframe
                title={resumePreview.name}
                src={resumePreview.url}
                className="w-full h-[65vh] rounded-2xl border border-[#EBE4DA] bg-white"
              />
            ) : (
              <div className="rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] p-8 text-center space-y-3">
                <FileText className="w-10 h-10 text-[#E2682B] mx-auto" />
                <p className="text-sm font-display font-bold text-[#1E2A5E]">{resumePreview.name}</p>
                <p className="text-xs text-[#5B6280]">Click below to open or download your uploaded resume document.</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setResumePreview(null)}>Close</Button>
              <a
                href={resumePreview.url}
                download={resumePreview.name}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E2682B] text-white text-xs font-bold hover:bg-[#D45A1E]"
              >
                <Download className="w-3.5 h-3.5" />
                Download Resume
              </a>
            </div>
          </div>
        )}
      </Modal>

      {/* NEW SEARCH ALERT MODAL */}
      <Modal open={alertModalOpen} onClose={() => setAlertModalOpen(false)} title="Create Search Alert">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!alertForm.name.trim()) return;
            addSavedAlert({
              name: alertForm.name.trim(),
              query: alertForm.query.trim() || alertForm.name.trim(),
              city: alertForm.city.trim() || 'Ahmedabad',
              category: alertForm.category,
              frequency: alertForm.frequency,
              active: true,
            });
            setAlertModalOpen(false);
            setAlertForm({ name: '', query: '', city: 'Ahmedabad', category: 'All', frequency: 'Daily' });
          }}
          className="space-y-4"
        >
          <Input
            label="Alert Name"
            required
            value={alertForm.name}
            onChange={(e) => setAlertForm({ ...alertForm, name: e.target.value })}
            placeholder="e.g. Cafes in Ahmedabad"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="City"
              value={alertForm.city}
              onChange={(e) => setAlertForm({ ...alertForm, city: e.target.value })}
            />
            <div>
              <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">Category</label>
              <select
                value={alertForm.category}
                onChange={(e) => setAlertForm({ ...alertForm, category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-[#EBE4DA] bg-white text-xs text-[#1B2140]"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAlertModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Alert</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
