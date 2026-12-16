import React, { useState } from 'react';
import {
  CaretDown,
  Check,
  CheckCircle,
  Clock,
  InstagramLogo,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  DROP_CONFIG,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  LINEUP_TIERS_WITH_OIL,
  SIGNATURE_OIL_PERCENT,
  WHATSAPP_ORDER_PHONE,
  formatRM,
} from '../config/fragranceConfig';
import {
  FREE_DELIVERY_AREAS,
  PAYMENT_METHOD_LABEL,
  UTM_HOSTELS_DELIVERY_FEE,
  UTM_HOSTEL_COLLEGES,
} from '../config/pricing';
import { PICKUP_STATIONS } from '../data/fragrances';
import { WhatsAppIcon } from './WhatsAppIcon';
import { RevealBlock } from './editorial/Reveal';

const ABOUT_FAQS = [
  {
    id: 'faq-0',
    question: 'What is the difference between Nuza Signature (30%) and Nuza Intense (50%)?',
    answer:
      'Nuza Signature (30% oil) pairs fragrance oil with higher alcohol carrier for stronger outward projection. Nuza Intense (50% oil) wears closer to skin with gentler projection and lasts longer.',
  },
  {
    id: 'faq-1',
    question: 'Does Malaysian rain or humidity affect longevity?',
    answer:
      'Heavy rain or dense humidity can lightly soften outdoor projection, while cooler indoor halls extend all-day wear.',
  },
  {
    id: 'faq-2',
    question: `What comes with ${DROP_CONFIG.dropNumber}?`,
    answer:
      'Every bottle is sealed with a crimped silver pressurized atomizer, and every order includes a complimentary burgundy velvet pouch and compounding card.',
  },
];

export const AboutPageSection: React.FC = React.memo(() => {
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-0');

  return (
    <section
      id="about"
      data-testid="about-page-section"
      className="editorial-scope pt-2 sm:pt-4 pb-[56px] md:pb-[96px] bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]"
    >
      <div className="max-w-[65ch] mx-auto px-4 sm:px-6 lg:px-7 space-y-12">
        <RevealBlock className="space-y-4">
          <span className="editorial-section-eyebrow mb-3">
            Concentration &amp; Craft
          </span>
          <h2 className="editorial-h2 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
            {LINEUP_TIERS_LABEL}
          </h2>
          <p className="editorial-body text-[var(--muted)] leading-relaxed">
            Hand-compounded at UTM in {LINEUP_TIERS_WITH_OIL}. Because alcohol carrier diffuses outward, {SIGNATURE_OIL_PERCENT}% Signature gives brighter projection while {INTENSE_OIL_PERCENT}% Intense wears closer and lasts longer.
          </p>
        </RevealBlock>

        <div className="bg-[var(--cream)] border border-[var(--line)] p-6 space-y-3 text-sm text-[var(--obsidian)]">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Sealed with crimped silver pressurized fine-mist atomizers to slow evaporation.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Every order includes a complimentary burgundy velvet pouch and compounding card.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="text-[var(--muted)]">
              Heavy rain or dense humidity can lightly soften outdoor carry; indoor campus halls extend hold. Independent student house; unaffiliated with designer trademarks.
            </span>
          </div>
        </div>

        <div id="about-faq" className="pt-8 border-t border-[var(--line)] space-y-4">
          <h3 className="editorial-h3 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
            Wear &amp; Craft Questions
          </h3>
          <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
            {ABOUT_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))}
                    className="w-full min-h-[52px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="editorial-heading text-base font-semibold text-[var(--obsidian)]">
                      {faq.question}
                    </span>
                    <CaretDown
                      className={`w-4 h-4 text-[var(--burgundy)] shrink-0 transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[var(--muted)] leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});

export const DeliveryPageSection: React.FC = React.memo(() => {
  return (
    <section
      id="delivery"
      data-testid="delivery-page-section"
      className="editorial-scope pt-2 sm:pt-4 pb-[56px] md:pb-[96px] bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]"
    >
      <div className="max-w-[65ch] mx-auto px-4 sm:px-6 lg:px-7 space-y-10">
        <RevealBlock className="space-y-4">
          <span className="editorial-section-eyebrow mb-3 lining-nums">
            Pickup &amp; Cashless Fulfillment
          </span>
          <h2 className="editorial-h2 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
            UTM Campus &amp; Taman U Hubs
          </h2>
          <p className="editorial-body text-[var(--muted)] leading-relaxed">
            RM 0 pickup at Arked Meranti, PSZ Library, Melawis, Desa Skudai, or Melana Apartments; free delivery to {FREE_DELIVERY_AREAS.join(' & ')}; RM {UTM_HOSTELS_DELIVERY_FEE} flat delivery across all {UTM_HOSTEL_COLLEGES.length} UTM Hostels. Settled via {PAYMENT_METHOD_LABEL} only.
          </p>
        </RevealBlock>

        <div className="space-y-3">
          {PICKUP_STATIONS.map((station) => (
            <div key={station.id} className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="editorial-heading text-base font-semibold uppercase tracking-[0.05em] text-[var(--obsidian)]">
                  {station.name}
                </h3>
                <span className="editorial-label text-xs px-2 py-0.5 bg-[var(--white)] border border-[var(--line)] text-[var(--burgundy)] lining-nums">
                  {formatRM(0)} Pickup
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[var(--muted)]">
                <span className="inline-flex items-start gap-2 text-[var(--obsidian)]">
                  <MapPin className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{station.location}</span>
                </span>
                <span className="inline-flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{station.hours}</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[var(--white)] border border-[var(--line)] p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-[var(--burgundy)]">
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span className="editorial-label text-xs font-semibold">Free Delivery Zone</span>
            </div>
            <p className="editorial-heading text-base font-semibold text-[var(--obsidian)]">
              {FREE_DELIVERY_AREAS.join(' & ')}
            </p>
            <p className="text-sm text-[var(--muted)]">
              Zero minimum order · Melana Apartments available for RM 0 pickup.
            </p>
          </div>

          <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-[var(--burgundy)]">
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span className="editorial-label text-xs font-semibold">UTM Hostels</span>
            </div>
            <p className="editorial-heading text-base font-semibold text-[var(--obsidian)] lining-nums">
              Flat {formatRM(UTM_HOSTELS_DELIVERY_FEE)} per delivery
            </p>
            <p className="text-sm text-[var(--muted)]">
              Covers all {UTM_HOSTEL_COLLEGES.length} residential colleges (KTF through K10 &amp; Scholar&apos;s Inn).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

export const ContactPageSection: React.FC = React.memo(() => {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    contactInfo: string;
    message: string;
  } | null>(null);

  const whatsappGroupUrl = 'https://chat.whatsapp.com/LEKvUz1JPeC3hlmNBKosi3';
  const directWhatsappUrl = `https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodeURIComponent(
    `Hi NUZA Fragrance House! I have a question about ${DROP_CONFIG.dropNumber}.`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanContact = contactInfo.trim();
    const cleanMsg = message.trim();

    if (!cleanName || !cleanContact || !cleanMsg) {
      setErrorMsg('Please enter your name, WhatsApp or email, and feedback.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedPayload({
        name: cleanName,
        contactInfo: cleanContact,
        message: cleanMsg,
      });
    }, 250);
  };

  const preparedWhatsAppLink = submittedPayload
    ? `https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodeURIComponent(
        `Hi NUZA Fragrance House, feedback from ${submittedPayload.name} (${submittedPayload.contactInfo}): ${submittedPayload.message}`
      )}`
    : directWhatsappUrl;

  return (
    <section
      id="contact"
      data-testid="contact-page-section"
      className="editorial-scope pt-2 sm:pt-4 pb-[56px] md:pb-[96px] bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]"
    >
      <div className="max-w-[65ch] mx-auto px-4 sm:px-6 lg:px-7 space-y-8">
        <RevealBlock className="space-y-4">
          <span className="editorial-section-eyebrow mb-3">
            Founder Concierge &amp; Feedback
          </span>
          <h2 className="editorial-h2 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
            Message or Share Feedback
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-text-link"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp (+60 11-4009 7486)</span>
            </a>
            <a
              href={whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="contact-whatsapp-group"
              className="editorial-text-link"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Join VIP WhatsApp Group</span>
            </a>
            <a
              href="https://instagram.com/nuzafh"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-text-link"
            >
              <InstagramLogo className="w-4 h-4" aria-hidden="true" />
              <span>@nuzafh</span>
            </a>
          </div>
        </RevealBlock>

        {submittedPayload ? (
          <div
            role="status"
            data-testid="contact-form-success"
            className="bg-[var(--cream)] border border-[var(--line)] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[var(--burgundy)]">
              <CheckCircle className="w-5 h-5" aria-hidden="true" />
              <span className="editorial-label text-xs font-semibold">Feedback Ready</span>
            </div>
            <p className="text-sm text-[var(--muted)]">
              Send directly via WhatsApp so our founders receive your feedback immediately.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href={preparedWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn editorial-btn-primary"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedPayload(null);
                  setMessage('');
                }}
                className="editorial-text-link"
              >
                Send Another
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            data-testid="contact-inquiry-form"
            className="bg-[var(--cream)] border border-[var(--line)] p-6 sm:p-8 space-y-5"
          >
            <div className="editorial-float-field">
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g. Aina Syafiqah"
                aria-invalid={Boolean(errorMsg && !name.trim())}
                className="editorial-float-input"
              />
              <label htmlFor="contact-name" className="editorial-float-label">
                Full Name
              </label>
            </div>

            <div className="editorial-float-field">
              <input
                id="contact-reply"
                type="text"
                required
                value={contactInfo}
                onChange={(e) => {
                  setContactInfo(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g. +6012-345 6789 or email"
                aria-invalid={Boolean(errorMsg && !contactInfo.trim())}
                className="editorial-float-input"
              />
              <label htmlFor="contact-reply" className="editorial-float-label">
                WhatsApp Number or Email
              </label>
            </div>

            <div className="editorial-float-field">
              <textarea
                id="contact-message"
                rows={3}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Share your feedback on scent, projection, or pickup..."
                aria-invalid={Boolean(errorMsg && !message.trim())}
                className="editorial-float-input resize-y min-h-[96px]"
              />
              <label htmlFor="contact-message" className="editorial-float-label">
                Feedback (scent, projection, or pickup experience)
              </label>
            </div>

            {errorMsg && (
              <p
                role="alert"
                data-testid="contact-form-error"
                className="text-xs font-medium text-[var(--burgundy)] flex items-center gap-2 bg-[var(--white)] border border-[var(--burgundy)] px-3.5 py-2.5"
              >
                <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="contact-submit-button"
              className="editorial-btn editorial-btn-primary w-full"
            >
              <span>{isSubmitting ? 'Preparing Feedback...' : 'Send Feedback'}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
});
