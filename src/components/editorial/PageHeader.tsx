import React from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import { PageTitleReveal, RevealBlock } from './Reveal';

interface PageHeaderProps {
  title: string;
  intro?: string;
  eyebrow?: string;
  onBack?: () => void;
  backLabel?: string;
  toolbar?: React.ReactNode;
}

export const StickyToolbar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    data-testid="page-sticky-toolbar"
    className="sticky top-[64px] z-30 bg-[var(--white)] border-t border-b border-[var(--line)]"
  >
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">{children}</div>
  </div>
);

/**
 * Shared sitewide editorial page header with balanced top spacing directly below
 * the in-flow Navbar, calm typography hierarchy (--font-heading / --font-body),
 * and an optional sticky toolbar slot. Above-the-fold title & copy reveal immediately
 * so subpage tops never render blank white on route transitions.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  intro,
  eyebrow,
  onBack,
  backLabel = 'Back to Home',
  toolbar,
}) => {
  return (
    <div className="editorial-scope bg-[var(--white)] text-[var(--obsidian)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 pt-6 sm:pt-10 pb-10 sm:pb-12 text-center">
        {onBack && (
          <div className="mb-6 flex justify-start">
            <button
              type="button"
              onClick={onBack}
              data-testid="subpage-back-button"
              className="inline-flex items-center gap-2 min-h-[44px] py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--burgundy)] hover:text-[var(--obsidian)] underline underline-offset-4 decoration-[var(--line)] hover:decoration-[var(--obsidian)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          </div>
        )}

        {eyebrow && (
          <RevealBlock immediate>
            <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block mb-3">
              {eyebrow}
            </span>
          </RevealBlock>
        )}

        <PageTitleReveal
          title={title}
          immediate
          className="editorial-h1 uppercase font-semibold tracking-[0.08em] text-[var(--obsidian)] max-w-3xl mx-auto"
        />

        <div
          aria-hidden="true"
          className={`w-10 h-[1px] bg-[var(--gold)] mx-auto mt-5 ${intro ? 'mb-5' : ''}`}
        />

        {intro && (
          <RevealBlock immediate delayMs={80}>
            <p className="editorial-body editorial-measure font-normal text-[var(--muted)] mx-auto leading-relaxed">
              {intro}
            </p>
          </RevealBlock>
        )}
      </div>

      {toolbar && <StickyToolbar>{toolbar}</StickyToolbar>}
    </div>
  );
};
