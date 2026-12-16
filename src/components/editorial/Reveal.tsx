import React, { useRef } from 'react';
import { usePrefersReducedMotion, useRevealOnce } from './revealHooks';

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  /** Delay in milliseconds (use index % rowCols * 70ms for grid rows). */
  delayMs?: number;
  as?: 'div' | 'header' | 'article';
  immediate?: boolean;
  testId?: string;
}

/**
 * Shared scroll-reveal container: fades up 16px -> 0 over 500ms using --ease, once per element.
 * Under prefers-reduced-motion, fades opacity only with zero translate transforms.
 */
export const RevealBlock: React.FC<RevealBlockProps> = ({
  children,
  className = '',
  delayMs = 0,
  as: Tag = 'div',
  immediate = false,
  testId,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const revealed = useRevealOnce(ref, '80px 0px 80px 0px', immediate);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-testid={testId}
      data-revealed={revealed ? 'true' : 'false'}
      style={{
        opacity: revealed ? 1 : 0,
        transform: reducedMotion
          ? 'none'
          : revealed
            ? 'translate3d(0, 0, 0)'
            : 'translate3d(0, 16px, 0)',
        transition: reducedMotion
          ? 'opacity 180ms var(--ease)'
          : `transform var(--duration-reveal) var(--ease) ${delayMs}ms, opacity var(--duration-reveal) var(--ease) ${delayMs}ms`,
        willChange: revealed ? 'auto' : 'transform, opacity',
      }}
      className={className}
    >
      {children}
    </Tag>
  );
};

interface PageTitleRevealProps {
  title: string;
  className?: string;
  immediate?: boolean;
  testId?: string;
}

function splitTitleSegments(title: string): string[] {
  if (title.includes('\n')) {
    return title.split('\n').filter(Boolean);
  }
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) {
    return words;
  }
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(' '), words.slice(midpoint).join(' ')];
}

/**
 * Shared line-by-line page title reveal inside PageHeader:
 * groups multi-word headings cleanly into staggered revealed spans (70ms line cadence),
 * falling back to opacity fade only when prefers-reduced-motion is enabled.
 */
export const PageTitleReveal: React.FC<PageTitleRevealProps> = ({
  title,
  className = '',
  immediate = false,
  testId,
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const revealed = useRevealOnce(ref, '80px 0px 80px 0px', immediate);
  const reducedMotion = usePrefersReducedMotion();
  const segments = splitTitleSegments(title);

  return (
    <h1 ref={ref} data-testid={testId} className={className}>
      {segments.map((segment, idx) => {
        const delayMs = idx * 70;
        return (
          <React.Fragment key={`${segment}-${idx}`}>
            {idx > 0 && ' '}
            <span className="inline-block overflow-hidden align-top py-1.5 -my-1.5">
              <span
                className="inline-block"
                style={{
                  opacity: revealed ? 1 : 0,
                  transform: reducedMotion
                    ? 'none'
                    : revealed
                      ? 'translate3d(0, 0, 0)'
                      : 'translate3d(0, 16px, 0)',
                  transition: reducedMotion
                    ? 'opacity 180ms var(--ease)'
                    : `transform var(--duration-reveal) var(--ease) ${delayMs}ms, opacity var(--duration-reveal) var(--ease) ${delayMs}ms`,
                }}
              >
                {segment}
              </span>
            </span>
          </React.Fragment>
        );
      })}
    </h1>
  );
};
