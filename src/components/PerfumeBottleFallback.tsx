import React from 'react';
import { Drop, Sparkle } from '@phosphor-icons/react';
import { LINEUP_TIERS_WITH_OIL, TIER_NAMES } from '../config/fragranceConfig';

interface PerfumeBottleFallbackProps {
  name: string;
  family: string;
  compact?: boolean;
}

export const PerfumeBottleFallback: React.FC<PerfumeBottleFallbackProps> = ({
  name,
  family,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        className="editorial-scope w-full h-full flex items-center justify-center text-center select-none bg-[var(--tile)] border border-[var(--line)] p-1.5"
        role="img"
        aria-label={`${name} — ${LINEUP_TIERS_WITH_OIL} bottle mark`}
      >
        <Drop weight="regular" className="w-5 h-5 text-[var(--burgundy)]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className="editorial-scope w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden select-none bg-[var(--tile)] px-6 py-5"
      role="img"
      aria-label={`${name} — ${LINEUP_TIERS_WITH_OIL} bottle mark`}
    >
      {/* Editorial Bottle Frame Using Phosphor Regular Icons & CSS Tokens */}
      <div
        aria-hidden="true"
        className="w-28 h-36 sm:w-32 sm:h-40 bg-[var(--white)] border border-[var(--obsidian)] flex flex-col items-center justify-between py-4 px-3"
      >
        <div className="flex flex-col items-center gap-1">
          <div className="w-7 h-3 bg-[var(--obsidian)]" />
          <div className="w-9 h-[2px] bg-[var(--gold)]" />
        </div>

        <div className="w-full bg-[var(--obsidian)] border border-[var(--gold)] py-2.5 px-2 flex flex-col items-center gap-1">
          <Drop weight="regular" className="w-5 h-5 text-[var(--gold)]" />
          <span className="editorial-label text-[9px] font-bold tracking-[0.14em] text-[var(--cream)]">
            NUZA
          </span>
        </div>

        <div className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--burgundy)]">
          <Sparkle weight="regular" className="w-3 h-3" />
          <span>Extrait</span>
        </div>
      </div>

      <div className="relative z-10 mt-3">
        <div className="editorial-heading text-base sm:text-lg font-semibold text-[var(--obsidian)] leading-tight">
          {name}
        </div>
        <div className="editorial-label text-[10px] text-[var(--burgundy)] mt-1">
          {family} · {TIER_NAMES.signature} (30% oil)
        </div>
      </div>
    </div>
  );
};
