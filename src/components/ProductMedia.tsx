import React, { useLayoutEffect, useRef, useState } from 'react';
import { PerfumePlaceholder } from './PerfumePlaceholder';

interface ProductMediaProps {
  src?: string;
  alt: string;
  name: string;
  family: string;
  oilPercent?: number;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  className?: string;
  compact?: boolean;
}

const FULL_1200_SLUGS = new Set([
  'azzaro-the-most-wanted',
  'creed-aventus',
  'creed-silver-mountain-water',
  'lv-ombre-nomade',
  'mfk-baccarat-rouge-540',
]);

function getPerfumeResponsiveMeta(src: string): { base: string; fullWidth: number } | null {
  if (!src.startsWith('/assets/perfumes/') || !src.endsWith('.webp')) {
    return null;
  }
  const base = src.slice(0, -5);
  const slug = base.slice('/assets/perfumes/'.length);
  return {
    base,
    fullWidth: FULL_1200_SLUGS.has(slug) ? 1200 : 1024,
  };
}

const ProductMediaInner: React.FC<ProductMediaProps> = ({
  src,
  alt,
  name,
  family,
  oilPercent = 30,
  loading = 'lazy',
  sizes,
  className = '',
  compact = false,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');

  useLayoutEffect(() => {
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete) {
      setStatus(imgEl.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, [src]);

  if (!src || status === 'error') {
    return <PerfumePlaceholder name={name} family={family} compact={compact} />;
  }

  const responsive = getPerfumeResponsiveMeta(src);
  const resolvedSizes =
    sizes ||
    (compact
      ? '64px'
      : '(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 46vw, 382px');
  const intrinsicSize = compact ? 64 : responsive?.fullWidth ?? 1024;

  const imgElement = (
    <img
      ref={imgRef}
      src={src}
      alt={alt || `${name} — ${oilPercent}% oil concentration bottle`}
      loading={loading}
      decoding={loading === 'eager' ? 'sync' : 'async'}
      width={intrinsicSize}
      height={intrinsicSize}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth === 0) {
          setStatus('error');
        } else {
          setStatus('loaded');
        }
      }}
      onError={() => setStatus('error')}
      className={`w-full h-full object-cover object-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        status === 'loaded'
          ? compact
            ? 'opacity-100 scale-100'
            : 'opacity-100 scale-100 group-hover:scale-[1.04]'
          : 'opacity-0 scale-[1.03]'
      }`}
    />
  );

  return (
    <div className={`relative w-full h-full bg-[#100205] overflow-hidden ${className}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer z-10"
        />
      )}
      {responsive ? (
        <picture className="block w-full h-full">
          <source
            type="image/avif"
            srcSet={`${responsive.base}-192w.avif 192w, ${responsive.base}-400w.avif 400w, ${responsive.base}-800w.avif 800w, ${responsive.base}.avif ${responsive.fullWidth}w`}
            sizes={resolvedSizes}
          />
          <source
            type="image/webp"
            srcSet={`${responsive.base}-192w.webp 192w, ${responsive.base}-400w.webp 400w, ${responsive.base}-800w.webp 800w, ${responsive.base}.webp ${responsive.fullWidth}w`}
            sizes={resolvedSizes}
          />
          {imgElement}
        </picture>
      ) : (
        imgElement
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0e0205]/25 via-transparent to-[#0e0205]/35"
      />
      {!compact && <div aria-hidden="true" className="media-veil" />}
    </div>
  );
};

export const ProductMedia: React.FC<ProductMediaProps> = (props) => {
  return <ProductMediaInner key={props.src || props.name} {...props} />;
};
