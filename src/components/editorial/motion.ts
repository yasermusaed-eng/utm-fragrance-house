import type { Transition, Variants } from 'framer-motion';

/**
 * Sitewide restrained luxury easing & durations matching global CSS tokens:
 * --ease: cubic-bezier(0, 0, 0.2, 1) (ease-out)
 * 180ms (micro) · 200ms (sweep) · 220ms (overlay / reveal / image)
 */
export const EDITORIAL_EASE: [number, number, number, number] = [0, 0, 0.2, 1];

export const EDITORIAL_DURATIONS = {
  page: 0.18,
  micro: 0.18,
  overlay: 0.22,
  sweep: 0.2,
  reveal: 0.22,
  image: 0.22,
} as const;

export const EDITORIAL_CARD_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.micro,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_DRAWER_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.overlay,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_OVERLAY_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.overlay,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_FADE_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.micro,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_PAGE_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.page,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_BUMP_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.micro,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_REVEAL_TRANSITION: Transition = {
  duration: EDITORIAL_DURATIONS.reveal,
  ease: EDITORIAL_EASE,
};

export const EDITORIAL_CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: EDITORIAL_CARD_TRANSITION,
  },
  exit: {
    opacity: 0,
    y: 8,
    transition: { duration: EDITORIAL_DURATIONS.micro, ease: EDITORIAL_EASE },
  },
};
