import React, { useId } from 'react';
import { OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';

interface PerfumePlaceholderProps {
  name: string;
  family: string;
  compact?: boolean;
}

export const PerfumePlaceholder: React.FC<PerfumePlaceholderProps> = ({
  name,
  family,
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const goldId = `goldFill-${uid}`;
  const glassId = `bottleGlass-${uid}`;
  const liquidId = `liquidFill-${uid}`;

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center text-center relative overflow-hidden select-none bg-gradient-to-b from-[#260710] via-[#150308] to-[#0e0205] ${
        compact ? 'p-1.5' : 'px-6 py-5'
      }`}
      role="img"
      aria-label={`${name} — ${OIL_CONCENTRATION_LABEL} bottle placeholder`}
    >
      {/* Ambient gold radial halo behind bottle */}
      <div
        className={`${compact ? 'w-16 h-16' : 'w-60 h-60'} rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,rgba(212,175,55,0.05)_42%,transparent_72%)] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none`}
        aria-hidden="true"
      />

      {/* Gold Atomizer Perfume Bottle Silhouette */}
      <svg
        viewBox="0 0 160 200"
        className={`${compact ? 'w-10 h-12' : 'w-32 h-40 sm:w-36 sm:h-44'} relative z-10 drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF1D0" />
            <stop offset="48%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#996E14" />
          </linearGradient>
          <linearGradient id={glassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(212, 175, 55, 0.22)" />
            <stop offset="50%" stopColor="rgba(74, 14, 24, 0.45)" />
            <stop offset="100%" stopColor="rgba(20, 3, 7, 0.85)" />
          </linearGradient>
          <linearGradient id={liquidId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(212, 175, 55, 0.28)" />
            <stop offset="100%" stopColor="rgba(153, 110, 20, 0.48)" />
          </linearGradient>
        </defs>

        {/* Fine spray mist particles */}
        <circle cx="110" cy="30" r="1.4" fill="#F6E3B4" opacity="0.85" />
        <circle cx="118" cy="24" r="1.1" fill="#D4AF37" opacity="0.65" />
        <circle cx="122" cy="34" r="1.2" fill="#FFF1D0" opacity="0.7" />
        <circle cx="128" cy="28" r="0.9" fill="#D4AF37" opacity="0.45" />
        <circle cx="132" cy="38" r="0.8" fill="#F6E3B4" opacity="0.4" />

        {/* Atomizer Cap & Spray Nozzle */}
        <rect x="65" y="16" width="30" height="22" rx="4" fill={`url(#${goldId})`} />
        <rect x="92" y="24" width="6" height="6" rx="1.5" fill="#180306" stroke="#F6E3B4" strokeWidth="1" />
        <line x1="69" y1="20" x2="91" y2="20" stroke="#FFF1D0" strokeWidth="1" opacity="0.6" />

        {/* Crimped Atomizer Collar */}
        <rect x="60" y="39" width="40" height="10" rx="2" fill={`url(#${goldId})`} />
        <line x1="60" y1="44" x2="100" y2="44" stroke="#180306" strokeWidth="1" opacity="0.35" />

        {/* Bottle Shoulders & Body (Chamfered Luxury Bottle) */}
        <path
          d="M58 50 H102 C116 54 122 65 122 79 V168 C122 177 115 184 106 184 H54 C45 184 38 177 38 168 V79 C38 65 44 54 58 50 Z"
          fill={`url(#${glassId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="2"
        />

        {/* 30% Oil Liquid Level */}
        <path
          d="M42 104 Q80 99 118 104 V166 C118 173 112 178 105 178 H55 C48 178 42 173 42 166 Z"
          fill={`url(#${liquidId})`}
        />

        {/* Dip Tube */}
        <line x1="80" y1="50" x2="80" y2="174" stroke="#F6E3B4" strokeWidth="1.2" opacity="0.4" />

        {/* Glass Specular Highlights */}
        <line x1="47" y1="74" x2="47" y2="162" stroke="#FFF1D0" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
        <line x1="113" y1="80" x2="113" y2="150" stroke="#D4AF37" strokeWidth="1" strokeLinecap="round" opacity="0.2" />

        {/* Center Metallic Plaque */}
        <rect
          x="52"
          y="96"
          width="56"
          height="52"
          rx="6"
          fill="#160408"
          stroke={`url(#${goldId})`}
          strokeWidth="1.5"
        />
        <text
          x="80"
          y="119"
          textAnchor="middle"
          fill="#F6E3B4"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.5"
        >
          30%
        </text>
        <line x1="62" y1="126" x2="98" y2="126" stroke="#D4AF37" strokeWidth="0.8" opacity="0.6" />
        <text
          x="80"
          y="138"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="6.5"
          fontWeight="600"
          letterSpacing="1.2"
        >
          PURE OIL
        </text>
      </svg>

      {/* Product Name & Sub-label */}
      {!compact && (
        <div className="relative z-10 mt-2">
          <div className="font-cinzel text-base sm:text-lg font-bold text-[#F6E3B4] leading-tight">
            {name}
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] font-semibold mt-1">
            {family} · {OIL_CONCENTRATION_LABEL}
          </div>
        </div>
      )}
    </div>
  );
};
