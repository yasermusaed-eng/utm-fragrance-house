import React from 'react';

export const FragranceCardSkeleton: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="editorial-scope flex flex-col h-full bg-transparent"
    >
      <div className="w-full aspect-[4/5] skeleton-shimmer border border-[var(--line)]" />

      <div className="mt-5 flex-1 flex flex-col space-y-2.5">
        <div className="h-3 w-20 skeleton-shimmer" />
        <div className="h-5 w-40 skeleton-shimmer" />
        <div className="h-3.5 w-full skeleton-shimmer" />
        <div className="h-4 w-24 skeleton-shimmer mt-1" />
      </div>
    </div>
  );
};
