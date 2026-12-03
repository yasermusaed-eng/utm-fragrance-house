import React from 'react';

export const FragranceCardSkeleton: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="surface-panel rounded-[10px] overflow-hidden flex flex-col h-full border border-[#D4AF37]/25"
    >
      <div className="h-1 w-full bg-[#2a0710]" />
      <div className="w-full aspect-square skeleton-shimmer border-b border-[#D4AF37]/15" />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="h-5 w-36 rounded-lg skeleton-shimmer" />
            <div className="h-5 w-16 rounded-lg skeleton-shimmer" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3.5 w-full rounded skeleton-shimmer" />
            <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="h-11 rounded-lg skeleton-shimmer" />
            <div className="h-11 rounded-lg skeleton-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="h-11 w-28 rounded-lg skeleton-shimmer" />
            <div className="h-11 flex-1 rounded-lg skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
};
