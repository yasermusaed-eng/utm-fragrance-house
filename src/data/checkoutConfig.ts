import { type HubId } from '../utils/customerPreferences';

export interface HubOption {
  id: HubId;
  name: string;
  shortName: string;
  location: string;
  hours: string;
  recommended?: boolean;
}

export const CHECKOUT_HUBS: HubOption[] = [
  {
    id: 'meranti',
    name: 'Arked Meranti',
    shortName: 'Arked Meranti',
    location: 'Arked Meranti Outdoor Cafe Tables, UTM Skudai',
    hours: "We'll message you on WhatsApp to align date & time",
    recommended: true,
  },
  {
    id: 'psz',
    name: 'PSZ Library',
    shortName: 'PSZ Library',
    location: 'Perpustakaan Sultanah Zanariah (PSZ) Main Entrance Foyer',
    hours: "We'll message you on WhatsApp to align date & time",
  },
  {
    id: 'melawis',
    name: 'Melawis Apartment, Taman U',
    shortName: 'Melawis',
    location: 'Melawis Apartment, Taman Universiti, Skudai',
    hours: "We'll message you on WhatsApp to align date & time",
  },
];

export const CHECKOUT_FAQS = [
  {
    id: 'checkout-faq-delivery',
    question: 'How does physical campus fulfillment work?',
    answer:
      'Zero shipping fees! Simply select your preferred campus hub when placing your order (Arked Meranti, PSZ Library Foyer, or Melawis Apartment, Taman U). When your batch serial is compounded, we coordinate with you via WhatsApp to align your pickup date and time.',
  },
  {
    id: 'checkout-faq-payment',
    question: 'What payment methods do you accept at collection?',
    answer:
      'We accept DuitNow QR (instant bank transfer from any Malaysian bank / Touch n Go eWallet) as well as exact cash upon collection at our campus stations.',
  },
  {
    id: 'checkout-faq-custom',
    question: 'How does Custom Budget Blend work?',
    answer:
      "Tell us your budget and we are here to help YOU. Your oil percentage will be based on your budget — however, you will get the exact perfume that you've picked.",
  },
] as const;
