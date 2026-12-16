import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
    testId?: string;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    testId?: string;
  };
  testId?: string;
  variant?: 'cream' | 'white';
}

/**
 * Shared sitewide empty / 404 state component inheriting editorial tokens and button hierarchy.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  eyebrow,
  icon,
  primaryAction,
  secondaryAction,
  testId,
  variant = 'cream',
}) => {
  return (
    <div
      data-testid={testId}
      className={`editorial-scope border border-[var(--line)] px-6 py-14 sm:py-16 text-center flex flex-col items-center justify-center ${
        variant === 'cream' ? 'bg-[var(--cream)]' : 'bg-[var(--white)]'
      }`}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="editorial-circle w-12 h-12 bg-[var(--white)] border border-[var(--line)] flex items-center justify-center text-[var(--burgundy)] mb-5"
        >
          {icon}
        </div>
      )}

      {eyebrow && (
        <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block mb-2">
          {eyebrow}
        </span>
      )}

      <h3 className="editorial-heading text-lg sm:text-xl font-semibold uppercase tracking-[0.08em] text-[var(--obsidian)] max-w-md">
        {title}
      </h3>

      <p className="editorial-small font-normal text-[var(--muted)] max-w-md mt-2.5 leading-relaxed">
        {description}
      </p>

      {(primaryAction || secondaryAction) && (
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              data-testid={primaryAction.testId}
              className="editorial-btn editorial-btn-primary w-full sm:w-auto"
            >
              {primaryAction.label}
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              data-testid={secondaryAction.testId}
              className="editorial-text-link"
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
