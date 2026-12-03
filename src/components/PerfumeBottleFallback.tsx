import React from 'react';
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
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden select-none bg-[#150308] ${
        compact ? 'p-1.5' : 'px-6 py-5'
      }`}
      role="img"
      aria-label={`${name} — ${LINEUP_TIERS_WITH_OIL} bottle illustration`}
    >
      {/* Flat Burgundy & Gold Perfume Bottle Mark */}
      <svg
        viewBox="0 0 160 200"
        className={`${compact ? 'w-10 h-12' : 'w-32 h-40 sm:w-36 sm:h-44'} relative z-10`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="110" cy="30" r="1.4" fill="#F6E3B4" opacity="0.85" />
        <circle cx="118" cy="24" r="1.1" fill="#D4AF37" opacity="0.65" />
        <circle cx="122" cy="34" r="1.2" fill="#FFF1D0" opacity="0.7" />
        <circle cx="128" cy="28" r="0.9" fill="#D4AF37" opacity="0.45" />

        {/* Atomizer Cap & Nozzle */}
        <rect x="65" y="16" width="30" height="22" rx="4" fill="#D4AF37" />
        <rect x="92" y="24" width="6" height="6" rx="1.5" fill="#180306" stroke="#F6E3B4" strokeWidth="1" />
        <line x1="69" y1="20" x2="91" y2="20" stroke="#FFF1D0" strokeWidth="1" opacity="0.6" />

        {/* Crimped Atomizer Collar */}
        <rect x="60" y="39" width="40" height="10" rx="2" fill="#D4AF37" />
        <line x1="60" y1="44" x2="100" y2="44" stroke="#180306" strokeWidth="1" opacity="0.35" />

        {/* Bottle Body */}
        <path
          d="M58 50 H102 C116 54 122 65 122 79 V168 C122 177 115 184 106 184 H54 C45 184 38 177 38 168 V79 C38 65 44 54 58 50 Z"
          fill="#240710"
          stroke="#D4AF37"
          strokeWidth="2"
        />

        {/* Oil Liquid Level */}
        <path
          d="M42 104 Q80 99 118 104 V166 C118 173 112 178 105 178 H55 C48 178 42 173 42 166 Z"
          fill="#4A0E18"
        />

        {/* Dip Tube */}
        <line x1="80" y1="50" x2="80" y2="174" stroke="#F6E3B4" strokeWidth="1.2" opacity="0.4" />

        {/* Center Label */}
        <rect
          x="52"
          y="96"
          width="56"
          height="52"
          rx="6"
          fill="#160408"
          stroke="#D4AF37"
          strokeWidth="1.5"
        />
        <text
          x="80"
          y="119"
          textAnchor="middle"
          fill="#F6E3B4"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
        >
          NUZA
        </text>
        <line x1="62" y1="126" x2="98" y2="126" stroke="#D4AF37" strokeWidth="0.8" opacity="0.6" />
        <text
          x="80"
          y="138"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="5.5"
          fontWeight="600"
          letterSpacing="0.8"
        >
          SIGNATURE
        </text>
      </svg>

      {!compact && (
        <div className="relative z-10 mt-2">
          <div className="font-cinzel text-base sm:text-lg font-bold text-[#F6E3B4] leading-tight">
            {name}
          </div>
          <div className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold mt-1">
            {family} · {TIER_NAMES.signature} (30% oil)
          </div>
        </div>
      )}
    </div>
  );
};
