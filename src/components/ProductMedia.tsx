import React, { useState } from 'react';
import { PerfumePlaceholder } from './PerfumePlaceholder';

interface ProductMediaProps {
  src?: string;
  alt: string;
  name: string;
  family: string;
  oilPercent?: number;
  loading?: 'lazy' | 'eager';
  className?: string;
  compact?: boolean;
}

const ProductMediaInner: React.FC<ProductMediaProps> = ({
  src,
  alt,
  name,
  family,
  oilPercent = 30,
  loading = 'lazy',
  className = '',
  compact = false,
}) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');

  if (!src || status === 'error') {
    return <PerfumePlaceholder name={name} family={family} compact={compact} />;
  }

  return (
    <div className={`relative w-full h-full bg-[#100205] overflow-hidden ${className}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer z-10"
        />
      )}
      <img
        src={src}
        alt={alt || `${name} — ${oilPercent}% oil concentration bottle`}
        loading={loading}
        decoding="async"
        width={1200}
        height={1200}
        onLoad={(e) => {
          if (e.currentTarget.naturalWidth === 0) {
            setStatus('error');
          } else {
            setStatus('loaded');
          }
        }}
        onError={() => setStatus('error')}
        className={`w-full h-full object-cover object-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          status === 'loaded'
            ? compact
              ? 'opacity-100 scale-100'
              : 'opacity-100 scale-100 group-hover:scale-[1.04]'
            : 'opacity-0 scale-[1.03]'
        }`}
      />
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
