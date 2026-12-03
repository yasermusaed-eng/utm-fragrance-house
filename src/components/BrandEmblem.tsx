import React from 'react';

interface BrandEmblemProps {
  alt?: string;
  decorative?: boolean;
  loading?: 'eager' | 'lazy';
  size?: number;
  className?: string;
}

/** Floating ringless gold "N" emblem rendered on a transparent SVG canvas. */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({
  alt = 'NUZA Fragrance House Crest',
  decorative = false,
  loading = 'lazy',
  size = 40,
  className = 'w-10 h-10',
}) => (
  <img
    src="/logo-emblem.svg"
    alt={decorative ? '' : alt}
    aria-hidden={decorative ? true : undefined}
    width={size}
    height={size}
    loading={loading}
    decoding="async"
    className={`block object-contain bg-transparent border-0 rounded-none shadow-none select-none pointer-events-none shrink-0 ${className}`}
  />
);
