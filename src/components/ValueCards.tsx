import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, ShieldCheck, MapPin } from 'lucide-react';
import { OIL_CONCENTRATION, formatRM } from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE, SIZE_OPTIONS } from '../data/fragrances';

const VALUE_CARDS = [
  {
    id: 'concentration',
    icon: <Droplets className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />,
    title: `${OIL_CONCENTRATION}% Oil Concentration`,
    desc: 'High-potency aromatic blend sealed with crimped metallic gold atomizers.',
  },
  {
    id: 'longevity',
    icon: <ShieldCheck className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />,
    title: '8–12+ Hrs',
    desc: 'Verified tropical projection through back-to-back lectures & nights out.',
  },
  {
    id: 'pricing',
    icon: <span className="text-xs font-bold text-[#D4AF37]" aria-hidden="true">RM</span>,
    title: `From ${formatRM(MIN_BOTTLE_PRICE)}`,
    desc: `Student-conscious pricing across ${SIZE_OPTIONS.length} bottle sizes (30ml & 50ml).`,
  },
  {
    id: 'pickup',
    icon: <MapPin className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />,
    title: `${formatRM(0)} Pickup`,
    desc: 'Zero delivery fees at Arked Meranti, PSZ Library & Taman U hubs.',
  },
];

export const ValueCards: React.FC = () => {
  return (
    <section aria-label="Brand Highlights" className="py-10 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {VALUE_CARDS.map((card, index) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel glass-panel-hover p-5 sm:p-6 rounded-2xl group text-left flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37]/25 to-[#D4AF37]/5 border border-[#D4AF37]/35 flex items-center justify-center text-[#F6E3B4] group-hover:scale-105 group-hover:shadow-[0_0_16px_rgba(212,175,55,0.4)] transition-all mb-4">
                {card.icon}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white font-cinzel lining-nums leading-snug">
                {card.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#C9B7A7] mt-2 leading-relaxed">
              {card.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
