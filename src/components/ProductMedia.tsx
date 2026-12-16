import React, { useLayoutEffect, useRef, useState } from 'react';
import { getTierName } from '../config/pricing';
import { PerfumeBottleFallback } from './PerfumeBottleFallback';

interface ProductMediaProps {
  src?: string;
  hoverSrc?: string;
  alt: string;
  name: string;
  family: string;
  oilPercent?: number;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  className?: string;
  compact?: boolean;
  fit?: 'cover' | 'contain';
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
  hoverSrc,
  alt,
  name,
  family,
  oilPercent = 30,
  loading = 'lazy',
  sizes,
  className = '',
  compact = false,
  fit = 'cover',
}) => {
  const cleanSrc = src?.trim() || undefined;
  const cleanHoverSrc = hoverSrc?.trim() || undefined;
  const imgRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(cleanSrc ? 'loading' : 'error');

  useLayoutEffect(() => {
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete) {
      setStatus(imgEl.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, [cleanSrc]);

  if (!cleanSrc || status === 'error') {
    return <PerfumeBottleFallback name={name} family={family} compact={compact} />;
  }

  const responsive = getPerfumeResponsiveMeta(cleanSrc);
  const resolvedSizes =
    sizes ||
    (compact
      ? '96px'
      : '(max-width: 767px) 46vw, (max-width: 1023px) 32vw, 445px');
  const intrinsicSize = responsive?.fullWidth ?? 1024;

  const imgElement = (
    <img
      ref={imgRef}
      src={cleanSrc}
      alt={alt || `${name} — ${getTierName(oilPercent === 50 ? 50 : 30)} (${oilPercent}% oil) bottle`}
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
      className={`w-full h-full ${
        compact || fit === 'cover' ? 'object-cover' : 'object-contain'
      } object-center editorial-gallery-media editorial-img-fade ${
        status === 'loaded' ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );

  return (
    <div className={`relative w-full h-full bg-[var(--tile)] editorial-photo-harmonize overflow-hidden ${className}`}>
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
      {cleanHoverSrc && status === 'loaded' && (
        <img
          src={cleanHoverSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          width={intrinsicSize}
          height={intrinsicSize}
          className={`absolute inset-0 w-full h-full ${
            compact || fit === 'cover' ? 'object-cover' : 'object-contain'
          } object-center editorial-gallery-media-hover pointer-events-none`}
        />
      )}
    </div>
  );
};

export const ProductMedia: React.FC<ProductMediaProps> = (props) => {
  return <ProductMediaInner key={props.src || props.name} {...props} />;
};
