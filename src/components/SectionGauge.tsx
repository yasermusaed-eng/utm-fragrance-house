import React from 'react';
import { STORE_SECTIONS, scrollToStoreSection } from '../hooks/useActiveSection';

interface SectionGaugeProps {
  activeId: string;
}

export const SectionGauge: React.FC<SectionGaugeProps> = ({ activeId }) => {
  return (
    <nav
      aria-label="Page sections"
      data-testid="section-gauge"
      className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 select-none no-print"
    >
      {STORE_SECTIONS.map((section) => {
        const isActive = activeId === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToStoreSection(section.id)}
            aria-label={`Jump to ${section.label}`}
            aria-current={isActive ? 'true' : undefined}
            className="group relative flex items-center justify-end py-1 px-1 cursor-pointer focus-visible:outline-offset-4"
          >
            {/* Floating chapter pill revealed on hover or active state */}
            <span
              className={`mr-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap border backdrop-blur-md transition-all duration-250 pointer-events-none lining-nums ${
                isActive
                  ? 'opacity-100 translate-x-0 bg-[#1a050b]/92 border-[#D4AF37]/50 text-[#F6E3B4] shadow-lg shadow-black/50'
                  : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 bg-[#140307]/90 border-[#D4AF37]/25 text-[#D8C7B8]'
              }`}
            >
              <span className="text-[#D4AF37] mr-1.5 font-mono">{section.index}</span>
              {section.label}
            </span>

            {/* Orbital indicator dot */}
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-2.5 h-2.5 bg-[#D4AF37] border border-[#FFF1D0] shadow-[0_0_12px_rgba(212,175,55,0.85)]'
                  : 'w-2 h-2 bg-transparent border border-[#D4AF37]/45 group-hover:border-[#F6E3B4] group-hover:scale-125'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};
