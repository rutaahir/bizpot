import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CalendarHeart,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';

const QUICK_LINKS = [
  {
    to: '/offers',
    label: 'Offers',
    sub: 'Deals & coupons',
    Icon: Tag,
    bg: 'bg-[#FFF0E6]',
    color: 'text-[#F47721]',
  },
  {
    to: '/events',
    label: 'Events',
    sub: 'Workshops & fests',
    Icon: CalendarHeart,
    bg: 'bg-[#FEF6DF]',
    color: 'text-[#C87A0B]',
  },
  {
    to: '/jobs',
    label: 'Jobs',
    sub: 'Local & remote',
    Icon: Briefcase,
    bg: 'bg-[#EEF2FC]',
    color: 'text-[#172D68]',
  },
  {
    to: '/products',
    label: 'Products',
    sub: 'Makers & stores',
    Icon: ShoppingBag,
    bg: 'bg-[#ECF8F1]',
    color: 'text-[#3E9B6B]',
  },
];

export function FloatingQuickHub() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-20 md:bottom-6 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-[310px] sm:w-[340px] rounded-[26px] bg-white/96 backdrop-blur-xl border border-[#EFE5D8] shadow-[0_24px_60px_rgba(23,45,104,0.22)] overflow-hidden"
          >
            {/* Header Strip */}
            <div className="bg-gradient-to-r from-[#172D68] to-[#203C85] px-5 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#F47721] flex items-center justify-center shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </span>
                <div>
                  <p className="text-xs font-display font-bold leading-tight">BizPot Quick Hub</p>
                  <p className="text-[10px] text-white/75 leading-tight">Explore &amp; Reach Us</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quick hub"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {/* 4 Vertical Links */}
              <div>
                <p className="text-[10px] font-display font-bold uppercase tracking-wider text-[#5B6280] mb-2">
                  Quick Explore
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_LINKS.map(({ to, label, sub, Icon, bg, color }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setOpen(false)}
                      className="group rounded-2xl border border-[#EFE5D8] bg-[#FFFDFB] hover:border-[#F47721]/45 hover:bg-[#FFF9F0] p-2.5 flex items-center gap-2.5 transition-all hover:-translate-y-0.5"
                    >
                      <span
                        className={`w-8 h-8 rounded-xl ${bg} ${color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-display font-bold text-[#172D68] leading-tight truncate">
                          {label}
                        </p>
                        <p className="text-[10px] text-[#5B6280] leading-tight truncate">{sub}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Contact Details & Address */}
              <div className="rounded-2xl bg-[#FFF9F0] border border-[#EFE5D8] p-3 space-y-2">
                <p className="text-[10px] font-display font-bold uppercase tracking-wider text-[#F47721]">
                  Contact &amp; Office
                </p>
                <a
                  href="tel:+918733020100"
                  className="flex items-center gap-2 text-xs font-semibold text-[#172D68] hover:text-[#F47721] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F47721] shrink-0" />
                  <span>+91 873 30 20 100</span>
                </a>
                <a
                  href="mailto:support@bizpot.in"
                  className="flex items-center gap-2 text-xs font-semibold text-[#172D68] hover:text-[#F47721] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#203C85] shrink-0" />
                  <span>support@bizpot.in</span>
                </a>
                <div className="flex items-start gap-2 text-[11px] text-[#5B6280] leading-snug pt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F47721] shrink-0 mt-0.5" />
                  <span>
                    Titanium Business Park, B-1003, Makarba, SG Highway, Ahmedabad, Gujarat 380051
                  </span>
                </div>
              </div>

              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="bp-btn-sheen w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white text-xs font-display font-bold shadow-[0_8px_20px_rgba(244,119,33,0.28)] hover:brightness-105 transition-all"
              >
                <span>Contact Support</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Animated Trigger Button with BizPot Pot Emblem */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
        aria-label={open ? 'Close BizPot quick menu' : 'Open BizPot quick menu'}
        className={`relative group w-14 h-14 sm:w-15 sm:h-15 rounded-full flex items-center justify-center cursor-pointer shadow-[0_14px_34px_rgba(23,45,104,0.28)] border-2 transition-colors ${
          open
            ? 'bg-gradient-to-br from-[#FF9B42] to-[#F47721] text-white border-white'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#FFF9F0] to-[#FFF0DF] border-[#F47721]/60'
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#F47721]/28 animate-ping pointer-events-none"
        />
        <span className="relative z-10 flex items-center justify-center w-full h-full p-1.5">
          {open ? (
            <X className="w-6 h-6" />
          ) : (
            <img
              src="/images/bizpot-pot-icon.png"
              alt="BizPot Quick Hub"
              className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(23,45,104,0.18)] group-hover:scale-105 transition-transform duration-300"
            />
          )}
        </span>
      </motion.button>
    </div>
  );
}

