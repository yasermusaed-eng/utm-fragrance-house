import React from 'react';

interface BrandEmblemProps {
  alt?: string;
  decorative?: boolean;
  loading?: 'eager' | 'lazy';
  size?: number;
  className?: string;
}

/** Circular gold-ring "N" emblem floating cleanly without outer box, border, or shadow. */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({
  alt = 'NUZA Fragrance House Crest',
  decorative = false,
  loading = 'lazy',
  size = 40,
  className = 'w-10 h-10',
}) => (
  <picture className={`block shrink-0 bg-transparent border-0 shadow-none ${className}`}>
    <source
      type="image/avif"
      srcSet="/logo-88.avif 88w, /logo-128.avif 128w, /logo-256.avif 256w"
      sizes={`${size}px`}
    />
    <source
      type="image/webp"
      srcSet="/logo-88.webp 88w, /logo-128.webp 128w, /logo-256.webp 256w"
      sizes={`${size}px`}
    />
    <img
      src="/logo-128.webp"
      onError={(e) => {
        e.currentTarget.src = '/logo.jpg';
      }}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      loading={loading}
      decoding="async"
      className="w-full h-full block object-cover rounded-full bg-transparent border-0 shadow-none select-none pointer-events-none"
    />
  </picture>
);
