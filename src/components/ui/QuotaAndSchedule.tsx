import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import { formatDateDDMMYYYY } from '../../utils/bizpotRules';

export function PlanQuotaMeter({ used, limit }: { used: number; limit: number }) {
  const safeLimit = Math.max(1, limit);
  const safeUsed = Math.max(0, Math.min(used, safeLimit));
  const remaining = Math.max(0, safeLimit - safeUsed);
  const isUnlimited = limit <= 0 || limit >= 9999;

  // Render compact inline dots/pills (cap at 20 visual dots so it stays sleek in the header)
  const displaySlots = isUnlimited ? 10 : Math.min(safeLimit, 20);
  const filledSlots = isUnlimited
    ? Math.min(displaySlots, used)
    : safeLimit <= 20
    ? safeUsed
    : Math.round((safeUsed / safeLimit) * displaySlots);

  return (
    <div
      className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] shadow-2xs"
      title={`Plan quota: ${used} of ${isUnlimited ? 'unlimited' : safeLimit} used (${remaining} available)`}
      aria-label={`Plan quota: ${used} of ${isUnlimited ? 'unlimited' : safeLimit} used`}
    >
      <div className="flex items-center gap-1 text-xs font-mono-num whitespace-nowrap">
        <span className="font-extrabold text-[#DC2626]">{used}</span>
        <span className="text-[#8E94AC]">/</span>
        <span className="font-bold text-[#1E2A5E]">{isUnlimited ? '∞' : safeLimit}</span>
      </div>

      <div className="flex items-center gap-1">
        {Array.from({ length: displaySlots }).map((_, idx) => {
          const isUsed = idx < filledSlots;
          return (
            <motion.span
              key={idx}
              initial={{ scale: 0.5, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2, delay: Math.min(idx * 0.018, 0.25) }}
              className={`w-1.5 h-3.5 rounded-full inline-block ${
                isUsed
                  ? 'bg-[#EF4444] shadow-[0_0_5px_rgba(239,68,68,0.45)]'
                  : 'bg-[#22C55E]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
}

export function ScheduleCountdownBadge({
  scheduledStart,
  scheduledEnd,
}: {
  scheduledStart?: string;
  scheduledEnd?: string;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const startMs = scheduledStart ? new Date(scheduledStart).getTime() : NaN;
  const endMs = scheduledEnd ? new Date(scheduledEnd).getTime() : NaN;

  // Not open yet -> show Starts on + green live countdown timer
  if (!Number.isNaN(startMs) && now < startMs) {
    return (
      <div className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] text-[11px] font-bold">
        <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse shrink-0" />
        <Clock className="w-3 h-3 shrink-0" />
        <span>Starts on: {formatDateDDMMYYYY(scheduledStart)}</span>
        <span className="font-mono-num bg-white/80 px-1.5 py-0.5 rounded-md border border-[#A7F3D0]">
          {formatCountdown(startMs - now)}
        </span>
      </div>
    );
  }

  // Already started and vendor set close time -> show Close on + red live countdown timer
  if (!Number.isNaN(endMs)) {
    if (now < endMs) {
      return (
        <div className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[11px] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse shrink-0" />
          <Clock className="w-3 h-3 shrink-0" />
          <span>Closes on: {formatDateDDMMYYYY(scheduledEnd)}</span>
          <span className="font-mono-num bg-white/80 px-1.5 py-0.5 rounded-md border border-[#FECACA]">
            {formatCountdown(endMs - now)}
          </span>
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[11px] font-bold">
        <Clock className="w-3 h-3 shrink-0" />
        <span>Closed on: {formatDateDDMMYYYY(scheduledEnd)}</span>
      </div>
    );
  }

  return null;
}
