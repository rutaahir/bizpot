import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Mail } from 'lucide-react';
import { Facebook, Instagram, Twitter, Youtube } from '../ui/SocialIcons';
import { BIZPOT_LOGO } from '../../data/media';
import { apiPost } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Primitives';
import {
  BackgroundParticles,
  FloatingGradientOrbs,
} from '../motion/BackgroundSystem';

export function Footer() {
  const { addToast, siteSettings } = useApp();
  const [email, setEmail] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      addToast('Enter a valid email', 'We will only send neighborhood highlights.', 'warning');
      return;
    }
    try {
      await apiPost('/cms/newsletter/', { email: email.trim() });
      setEmail('');
      addToast('Subscribed to BizPot Digest!', 'Weekly offers, local openings, and events are on the way.', 'success');
    } catch (err: any) {
      addToast('Subscription failed', err?.message || 'Please try again.', 'error');
    }
  };

  return (
    <footer className="relative overflow-hidden mt-16 pb-24 md:pb-10">
      <FloatingGradientOrbs tone="peach" />
      <BackgroundParticles variant="warm" count={4} />
      <div className="relative z-10 w-[95%] mx-auto pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#EBE4DA]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <img src={BIZPOT_LOGO} alt="BizPot — One Platform, Endless Possibilities" className="h-16 sm:h-20 w-auto object-contain" />
            </Link>
            <p className="text-sm text-[#5B6280] leading-relaxed max-w-sm">
              {siteSettings.footer_description || 'One Platform, Endless Possibilities — connecting residents across India with verified local businesses, trusted services, artisan stores, events, and career openings.'}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'Facebook', Icon: Facebook, href: 'https://facebook.com' },
                { label: 'Instagram', Icon: Instagram, href: 'https://instagram.com' },
                { label: 'Twitter / X', Icon: Twitter, href: 'https://x.com' },
                { label: 'YouTube', Icon: Youtube, href: 'https://youtube.com' },
              ].map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-white border border-[#EBE4DA] text-[#1E2A5E] hover:text-[#E2682B] hover:border-[#E2682B]/40 flex items-center justify-center transition-colors shadow-sm"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#5B6280]">
              <li><Link to="/categories" className="hover:text-[#E2682B] transition-colors">Categories</Link></li>
              <li><Link to="/listings" className="hover:text-[#E2682B] transition-colors">All Listings</Link></li>
              <li><Link to="/add-listing" className="hover:text-[#E2682B] transition-colors">Add Listing</Link></li>
              <li><Link to="/bookmarks" className="hover:text-[#E2682B] transition-colors">Bookmarks</Link></li>
              <li><Link to="/offers" className="hover:text-[#E2682B] transition-colors">Offers &amp; Deals</Link></li>
              <li><Link to="/events" className="hover:text-[#E2682B] transition-colors">Local Events</Link></li>
            </ul>
          </div>

          {/* Vendor */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Vendor</h3>
            <ul className="space-y-2.5 text-sm text-[#5B6280]">
              <li><Link to="/vendor" className="hover:text-[#E2682B] transition-colors">Dashboard</Link></li>
              <li><Link to="/vendor/profile" className="hover:text-[#E2682B] transition-colors">Business Profile</Link></li>
              <li><Link to="/vendor/subscription" className="hover:text-[#E2682B] transition-colors">Subscriptions</Link></li>
              <li><Link to="/vendor/reviews" className="hover:text-[#E2682B] transition-colors">Reviews</Link></li>
              <li><Link to="/pricing" className="hover:text-[#E2682B] transition-colors">Vendor Pricing</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Company</h3>
            <ul className="space-y-2.5 text-sm text-[#5B6280]">
              <li><Link to="/about" className="hover:text-[#E2682B] transition-colors">About</Link></li>
              <li><Link to="/terms" className="hover:text-[#E2682B] transition-colors">Terms</Link></li>
              <li><Link to="/privacy" className="hover:text-[#E2682B] transition-colors">Privacy</Link></li>
              <li><Link to="/cookie-policy" className="hover:text-[#E2682B] transition-colors">Cookie Policy</Link></li>
              <li><Link to="/faq" className="hover:text-[#E2682B] transition-colors">Help &amp; FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-[#E2682B] transition-colors">Contact</Link></li>
              <li><Link to="/signin" className="hover:text-[#E2682B] transition-colors">Sign in</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Neighborhood Digest</h3>
            <p className="text-xs text-[#5B6280] leading-relaxed">
              Fresh weekend deals, new local openings, and hiring alerts once a week.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E94AC] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.in"
                  aria-label="Newsletter email address"
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-white border border-[#EBE4DA] text-xs text-[#1B2140] focus:border-[#E2682B] outline-none"
                />
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#5B6280] text-center sm:text-left">
            © 2026 BizPot | All Rights Reserved | Developed &amp; Maintained by TechnoAdviser
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] hover:border-[#E2682B] hover:text-[#E2682B] transition-all hover:-translate-y-0.5 shadow-sm cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
