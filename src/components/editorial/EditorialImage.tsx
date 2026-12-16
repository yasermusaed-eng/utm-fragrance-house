import React, { useLayoutEffect, useRef, useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  decoding?: 'sync' | 'async' | 'auto';
  sizes?: string;
  avifSrcSet?: string;
  webpSrcSet?: string;
  fit?: 'cover' | 'contain';
  objectPosition?: string;
  transparent?: boolean;
  className?: string;
  containerClassName?: string;
}

/**
 * Shared image container enforcing --tile background with subtle shimmer while loading,
 * 500ms opacity fade-in once loaded (--ease), and explicit dimensions to prevent CLS.
 */
export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
  decoding = loading === 'eager' ? 'sync' : 'async',
  sizes,
  avifSrcSet,
  webpSrcSet,
  fit = 'cover',
  objectPosition = 'center',
  transparent = false,
  className = '',
  containerClassName = '',
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const imgEl = (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding={decoding}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth > 0) {
          setLoaded(true);
        }
      }}
      style={{ objectPosition }}
      className={`w-full h-full ${
        fit === 'cover' ? 'object-cover' : 'object-contain'
      } editorial-img-fade ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );

  return (
    <div className={`relative w-full h-full ${transparent ? 'bg-transparent' : 'bg-[var(--tile)]'} overflow-hidden ${containerClassName}`}>
      {!loaded && !transparent && (
        <div
          aria-hidden="true"
          data-testid="image-loading-shimmer"
          className="absolute inset-0 skeleton-shimmer z-10 pointer-events-none"
        />
      )}
      {avifSrcSet || webpSrcSet ? (
        <picture className="block w-full h-full">
          {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />}
          {webpSrcSet && <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />}
          {imgEl}
        </picture>
      ) : (
        imgEl
      )}
    </div>
  );
};
