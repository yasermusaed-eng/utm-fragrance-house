import React from 'react';
import { ArrowLeft } from '@phosphor-icons/react';

interface SubpageShellProps {
  title: string;
  eyebrow: string;
  onBack: () => void;
  children: React.ReactNode;
}

export const SubpageShell: React.FC<SubpageShellProps> = ({
  title,
  eyebrow,
  onBack,
  children,
}) => {
  return (
    <div className="pt-20 sm:pt-24 pb-24 md:pb-16 min-h-[70vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 border-b border-[#D4AF37]/20 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          data-testid="subpage-back-button"
          className="btn-gold-outline tactile-press px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="text-right ml-auto">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37] block">
            {eyebrow}
          </span>
          <h1 className="font-cinzel text-lg sm:text-xl font-bold text-white">
            {title}
          </h1>
        </div>
      </div>

      {children}
    </div>
  );
};
