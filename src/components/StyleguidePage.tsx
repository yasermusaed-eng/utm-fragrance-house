import React, { useState } from 'react';
import { ArrowRight, Sparkle } from '@phosphor-icons/react';
import { PageHeader } from './editorial/PageHeader';
import { VOUCHER_CODE_PLACEHOLDER } from '../config/pricing';
import { RevealBlock } from './editorial/Reveal';

interface StyleguidePageProps {
  onBackToStore: () => void;
}

const COLOR_TOKENS = [
  {
    token: '--white',
    role: 'Primary Page Canvas',
    rule: 'Dominant light surface & text on obsidian/burgundy buttons.',
    darkText: true,
    border: true,
  },
  {
    token: '--cream',
    role: 'Alternating Section Surface',
    rule: 'Soft warm editorial bands alternating with crisp --white sections.',
    darkText: true,
    border: true,
  },
  {
    token: '--tile',
    role: 'Product Tiles & Image Frames',
    rule: 'Flat 0px-radius studio product cards & editorial image grounds.',
    darkText: true,
    border: true,
  },
  {
    token: '--burgundy',
    role: 'Royal Burgundy Accent',
    rule: 'Primary button hover fill, text links, and light-ground accents.',
    darkText: false,
    border: false,
  },
  {
    token: '--obsidian',
    role: 'Deep Obsidian Primary Ink & CTA',
    rule: 'Headings, body copy, primary buttons, borders, and footer canvas.',
    darkText: false,
    border: false,
  },
  {
    token: '--gold',
    role: 'Champagne Gold Accent (<= 2%)',
    rule: '2px focus ring, active carousel dots, 1px rules, & dark-bg text only.',
    darkText: true,
    border: false,
  },
  {
    token: '--muted',
    role: 'Secondary Muted Ink',
    rule: 'Captions, metadata, helper copy, and input placeholders.',
    darkText: false,
    border: false,
  },
  {
    token: '--line',
    role: 'Hairline Divider (1px)',
    rule: 'Structural 1px section dividers, card borders, and form inputs.',
    darkText: true,
    border: true,
  },
] as const;

const TYPE_SPECIMENS = [
  {
    name: 'display',
    token: '--text-display',
    clamp: 'clamp(2.25rem, 4.5vw + 0.9rem, 4.25rem)',
    font: '--font-heading',
    weight: '700 · line-height 1.03',
    className: 'editorial-display',
    sample: 'Signature Scents, Compounded.',
  },
  {
    name: 'h1',
    token: '--text-h1',
    clamp: 'clamp(1.9rem, 3.2vw + 0.75rem, 3.25rem)',
    font: '--font-heading',
    weight: '700 · line-height 1.08',
    className: 'editorial-h1',
    sample: 'Crafted at Universiti Teknologi Malaysia',
  },
  {
    name: 'h2',
    token: '--text-h2',
    clamp: 'clamp(1.55rem, 2.2vw + 0.65rem, 2.45rem)',
    font: '--font-heading',
    weight: '600 · line-height 1.12',
    className: 'editorial-h2',
    sample: 'Fine Extrait Oils & Bespoke Blends',
  },
  {
    name: 'h3',
    token: '--text-h3',
    clamp: 'clamp(1.1875rem, 1.2vw + 0.6rem, 1.5rem)',
    font: '--font-heading',
    weight: '600 · line-height 1.25',
    className: 'editorial-h3',
    sample: 'Drop 01 Editorial Collection',
  },
  {
    name: 'label',
    token: '--text-label',
    clamp: 'clamp(0.6875rem, 0.25vw + 0.625rem, 0.75rem)',
    font: '--font-body',
    weight: '700 · 0.16em tracking · uppercase',
    className: 'editorial-label',
    sample: 'NUZA SIGNATURE · 30% OIL EXTRACTS',
  },
  {
    name: 'body',
    token: '--text-body',
    clamp: 'clamp(0.95rem, 0.25vw + 0.88rem, 1.0625rem)',
    font: '--font-body',
    weight: '400 · line-height 1.6',
    className: 'editorial-body',
    sample:
      'Formulated in Skudai for Malaysian heat and humidity with clean projection and disciplined all-day wear.',
  },
  {
    name: 'small',
    token: '--text-small',
    clamp: 'clamp(0.8125rem, 0.2vw + 0.75rem, 0.875rem)',
    font: '--font-body',
    weight: '400 · line-height 1.5',
    className: 'editorial-small',
    sample: 'Free pickup at Arked Meranti · RM 3 delivery across UTM Hostels.',
  },
] as const;

export const StyleguidePage: React.FC<StyleguidePageProps> = ({ onBackToStore }) => {
  const [activeDot, setActiveDot] = useState(0);
  const [sampleInput, setSampleInput] = useState('');
  const [tokenValues] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    const cs = getComputedStyle(document.documentElement);
    const next: Record<string, string> = {};
    for (const item of COLOR_TOKENS) {
      next[item.token] = cs.getPropertyValue(item.token).trim().toUpperCase();
    }
    return next;
  });

  return (
    <div
      data-testid="styleguide-page"
      className="editorial-scope min-h-screen bg-[var(--white)] text-[var(--obsidian)]"
    >
      <PageHeader
        eyebrow="Design System · Steps 1–3"
        title="Editorial Styleguide"
        intro="Visual specification of --font-heading, --font-body, light editorial palette tokens, 0px geometry, and interactive button states."
        onBack={onBackToStore}
      />

      {/* Intro Token Navigation Band (--white) */}
      <section className="editorial-section border-b border-[var(--line)] bg-[var(--white)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
          <RevealBlock className="max-w-3xl space-y-5">
            <h2 className="editorial-display text-[var(--obsidian)]">
              White, Cream &amp; Obsidian Craft.
            </h2>
            <p className="editorial-body text-[var(--muted)] max-w-2xl">
              Preserves your existing system typography via{' '}
              <code className="px-1.5 py-0.5 bg-[var(--cream)] border border-[var(--line)] text-[var(--obsidian)] text-xs">
                --font-heading
              </code>{' '}
              and{' '}
              <code className="px-1.5 py-0.5 bg-[var(--cream)] border border-[var(--line)] text-[var(--obsidian)] text-xs">
                --font-body
              </code>
              , enforces sharp{' '}
              <code className="px-1.5 py-0.5 bg-[var(--cream)] border border-[var(--line)] text-[var(--obsidian)] text-xs">
                border-radius: 0
              </code>{' '}
              architecture, and limits Champagne Gold to hairline accents, focus outlines, and dark-surface contrast.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a href="#sg-colors" className="editorial-btn editorial-btn-primary">
                <span>Inspect Tokens</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a href="#sg-buttons" className="editorial-btn editorial-btn-secondary">
                <span>View Button States</span>
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Step 1: Font Tokens (--cream) */}
      <section id="sg-fonts" className="editorial-section border-b border-[var(--line)] bg-[var(--cream)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <span className="editorial-label text-[var(--burgundy)] block mb-2">
                Step 1 · Existing Fonts Unchanged
              </span>
              <h2 className="editorial-h2 text-[var(--obsidian)]">Font Assignments</h2>
            </div>
            <p className="editorial-small text-[var(--muted)] max-w-md">
              Zero Google Fonts or @font-face files added. Existing Apple/system optical stacks exposed directly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[var(--white)] border border-[var(--line)] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                <span className="editorial-label text-[var(--obsidian)]">--font-heading</span>
                <span className="editorial-small text-[var(--burgundy)] font-semibold">Headings &amp; Display</span>
              </div>
              <p className="editorial-h2 text-[var(--obsidian)]">
                Signature Fragrance House
              </p>
              <p className="editorial-small text-[var(--muted)] font-mono break-words">
                -apple-system, BlinkMacSystemFont, &quot;SF Pro Display&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif
              </p>
              <p className="editorial-small text-[var(--muted)]">
                Aliases existing <code className="text-[var(--obsidian)]">--font-luxury</code> and{' '}
                <code className="text-[var(--obsidian)]">--font-cinzel</code>. Weights used: 600, 700.
              </p>
            </div>

            <div className="bg-[var(--white)] border border-[var(--line)] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                <span className="editorial-label text-[var(--obsidian)]">--font-body</span>
                <span className="editorial-small text-[var(--burgundy)] font-semibold">Body, UI &amp; Labels</span>
              </div>
              <p className="editorial-body text-[var(--obsidian)]">
                The quick brown fox jumps over 11 tailored extrait bottles crafted in Skudai. RM 49 · 30ml · 50ml.
              </p>
              <p className="editorial-small text-[var(--muted)] font-mono break-words">
                -apple-system, BlinkMacSystemFont, &quot;SF Pro Text&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif
              </p>
              <p className="editorial-small text-[var(--muted)]">
                Aliases existing <code className="text-[var(--obsidian)]">--font-sans</code>. Weights used: 400, 500, 600, 700.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 2: Color Tokens (--white) */}
      <section id="sg-colors" className="editorial-section border-b border-[var(--line)] bg-[var(--white)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <span className="editorial-label text-[var(--burgundy)] block mb-2">
                Step 2 · Color Architecture
              </span>
              <h2 className="editorial-h2 text-[var(--obsidian)]">Palette &amp; Contrast Tokens</h2>
            </div>
            <p className="editorial-small text-[var(--muted)] max-w-md">
              White and cream carry 90%+ of surfaces. Gold stays &le;2% (1px accents, focus rings, dark-surface text — never on white or cream).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COLOR_TOKENS.map((item) => (
              <div
                key={item.token}
                data-testid={`swatch-${item.token.slice(2)}`}
                className="border border-[var(--line)] bg-[var(--white)] flex flex-col"
              >
                <div
                  className={`h-24 p-4 flex items-end justify-between ${
                    item.border ? 'border-b border-[var(--line)]' : ''
                  }`}
                  style={{ backgroundColor: `var(${item.token})` }}
                >
                  <span
                    className={`editorial-label ${
                      item.darkText ? 'text-[var(--obsidian)]' : 'text-[var(--white)]'
                    }`}
                  >
                    {tokenValues[item.token] || item.token}
                  </span>
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <div className="font-mono text-xs font-bold text-[var(--obsidian)]">
                    {item.token}
                  </div>
                  <div className="editorial-small font-semibold text-[var(--burgundy)]">
                    {item.role}
                  </div>
                  <p className="editorial-small text-[var(--muted)]">{item.rule}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 3A: Fluid Type Scale (--cream) */}
      <section id="sg-type" className="editorial-section border-b border-[var(--line)] bg-[var(--cream)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <span className="editorial-label text-[var(--burgundy)] block mb-2">
                Step 3 · Fluid Clamp Scale
              </span>
              <h2 className="editorial-h2 text-[var(--obsidian)]">Typography Scale</h2>
            </div>
            <p className="editorial-small text-[var(--muted)] max-w-md">
              7 responsive tokens scaling smoothly between 390px mobile and 1440px desktop viewports.
            </p>
          </div>

          <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)] bg-[var(--white)]">
            {TYPE_SPECIMENS.map((spec) => (
              <div
                key={spec.name}
                className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
              >
                <div className="lg:col-span-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="editorial-label text-[var(--burgundy)]">{spec.name}</span>
                    <span className="editorial-small text-[var(--muted)] font-mono">
                      {spec.token}
                    </span>
                  </div>
                  <div className="editorial-small text-[var(--muted)] font-mono">{spec.clamp}</div>
                  <div className="editorial-small text-[var(--muted)]">
                    {spec.font} · {spec.weight}
                  </div>
                </div>
                <div className={`lg:col-span-8 text-[var(--obsidian)] break-words ${spec.className}`}>
                  {spec.sample}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Step 3B: Interactive Buttons, States & 0px Surface Preview (--white) */}
      <section id="sg-buttons" className="editorial-section border-b border-[var(--line)] bg-[var(--white)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
            <div>
              <span className="editorial-label text-[var(--burgundy)] block mb-2">
                Step 3 · Component Rules (border-radius: 0)
              </span>
              <h2 className="editorial-h2 text-[var(--obsidian)]">Buttons, Links &amp; Inputs</h2>
            </div>
            <p className="editorial-small text-[var(--muted)] max-w-md">
              Every control has sharp 0px corners and a 2px Champagne Gold focus outline with 2px offset.
            </p>
          </div>

          {/* Primary & Secondary Button State Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Primary */}
            <div className="border border-[var(--line)] bg-[var(--cream)] p-6 sm:p-8 space-y-6">
              <div>
                <span className="editorial-label text-[var(--burgundy)] block">Primary Button</span>
                <p className="editorial-small editorial-measure text-[var(--muted)] mt-1">
                  Obsidian fill (--obsidian), White text (--white) · Hover &rarr; Burgundy (--burgundy)
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  data-testid="sg-btn-primary"
                  className="editorial-btn editorial-btn-primary"
                >
                  <Sparkle className="w-4 h-4" aria-hidden="true" />
                  <span>Default (Live)</span>
                </button>
                <button type="button" className="editorial-btn editorial-btn-primary is-hover">
                  <span>Hover State</span>
                </button>
                <button type="button" className="editorial-btn editorial-btn-primary is-focus">
                  <span>Focus (2px Gold)</span>
                </button>
                <button type="button" disabled className="editorial-btn editorial-btn-primary">
                  <span>Disabled</span>
                </button>
              </div>
            </div>

            {/* Secondary */}
            <div className="border border-[var(--line)] bg-[var(--cream)] p-6 sm:p-8 space-y-6">
              <div>
                <span className="editorial-label text-[var(--burgundy)] block">Secondary Button</span>
                <p className="editorial-small editorial-measure text-[var(--muted)] mt-1">
                  Transparent fill, 1px Obsidian border · Hover &rarr; Obsidian fill + White text
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  data-testid="sg-btn-secondary"
                  className="editorial-btn editorial-btn-secondary"
                >
                  <span>Default (Live)</span>
                </button>
                <button type="button" className="editorial-btn editorial-btn-secondary is-hover">
                  <span>Hover State</span>
                </button>
                <button type="button" className="editorial-btn editorial-btn-secondary is-focus">
                  <span>Focus (2px Gold)</span>
                </button>
                <button type="button" disabled className="editorial-btn editorial-btn-secondary">
                  <span>Disabled</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sample Product Tile (--tile) + 0px Input + Gold Hairline & Carousel Dots */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Editorial Tile */}
            <div className="lg:col-span-5 border border-[var(--line)] bg-[var(--white)]">
              <div className="aspect-[4/3] bg-[var(--tile)] border-b border-[var(--line)] p-6 flex flex-col justify-between">
                <span className="editorial-label text-[var(--burgundy)]">Product Tile (var(--tile))</span>
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveDot(idx)}
                      aria-label={`Preview slide ${idx + 1}`}
                      className="w-2.5 h-2.5 border border-[var(--line)] cursor-pointer"
                      style={{
                        backgroundColor: activeDot === idx ? 'var(--gold)' : 'var(--white)',
                      }}
                    />
                  ))}
                  <span className="editorial-small text-[var(--muted)] ml-2">
                    Active carousel dot uses --gold
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <span className="editorial-label text-[var(--muted)] block">30ml &amp; 50ml Extrait</span>
                <h3 className="editorial-h3 text-[var(--obsidian)]">Signature Studio Bottle</h3>
                <p className="editorial-small text-[var(--muted)]">
                  Flat 0px edges, 1px hairline border, burgundy text link, and crisp contrast.
                </p>
                <div className="pt-2 flex items-center justify-between gap-4 border-t border-[var(--line)]">
                  <span className="editorial-body font-semibold text-[var(--obsidian)]">RM 49</span>
                  <a href="#sg-buttons" className="editorial-link editorial-small">
                    Discover Notes
                  </a>
                </div>
              </div>
            </div>

            {/* Form Input + Hairline Accent Demo */}
            <div className="lg:col-span-7 border border-[var(--line)] bg-[var(--cream)] p-6 sm:p-8 space-y-6">
              <div>
                <span className="editorial-label text-[var(--burgundy)] block">
                  0px Input &amp; Section Spacing Spec
                </span>
                <p className="editorial-small text-[var(--muted)] mt-1">
                  Sections use 96px top/bottom padding on desktop and 56px on mobile.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="sg-sample-input" className="editorial-label text-[var(--obsidian)] block">
                  Promo or Voucher Input (0px Radius)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="sg-sample-input"
                    type="text"
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    placeholder={VOUCHER_CODE_PLACEHOLDER}
                    className="editorial-input flex-1"
                  />
                  <button type="button" className="editorial-btn editorial-btn-primary shrink-0">
                    <span>Apply</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--gold)] flex items-center justify-between gap-4">
                <span className="editorial-small text-[var(--obsidian)]">
                  Above: 1px Champagne Gold hairline divider
                </span>
                <a href="#sg-fonts" className="editorial-link editorial-small">
                  Back to Fonts
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 3C: Dark Band (--obsidian) + On-Dark Button + Dark-Background Gold */}
      <section className="editorial-section bg-[var(--obsidian)] text-[var(--white)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--gold)]/35 pb-6">
            <div>
              <span className="editorial-label block mb-2" style={{ color: 'var(--gold)' }}>
                Dark Footer &amp; Feature Surface (var(--obsidian))
              </span>
              <h2 className="editorial-h2 text-[var(--white)]">On-Dark Button States</h2>
            </div>
            <p className="editorial-small max-w-md" style={{ color: 'var(--gold)' }}>
              Gold text (var(--gold)) is reserved for dark var(--obsidian) / var(--burgundy) backgrounds only.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="sg-btn-ondark"
              className="editorial-btn editorial-btn-on-dark"
            >
              <span>Default (Live)</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button type="button" className="editorial-btn editorial-btn-on-dark is-hover">
              <span>Hover (Gold Fill)</span>
            </button>
            <button type="button" className="editorial-btn editorial-btn-on-dark is-focus">
              <span>Focus (2px Gold)</span>
            </button>
            <button type="button" disabled className="editorial-btn editorial-btn-on-dark">
              <span>Disabled</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
