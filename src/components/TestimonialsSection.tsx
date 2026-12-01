import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, A11y } from 'swiper/modules';
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/pagination';

interface TestimonialPlaceholder {
  id: string;
  author: string;
  campusTag: string;
  scentTag: string;
  quote: string;
}

const TESTIMONIAL_PLACEHOLDERS: TestimonialPlaceholder[] = [
  {
    id: 't1',
    author: 'Ali',
    campusTag: 'KTDI · Engineering',
    scentTag: 'Creed Aventus (30% Oil)',
    quote: '"Wore two sprays before an 8 AM lab through heavy rain and could still smell the birch smoke at 6 PM dinner."'
  },
  {
    id: 't2',
    author: 'Othman',
    campusTag: 'KDOJ · Computing',
    scentTag: 'Dior Sauvage (30ml)',
    quote: '"Fits straight inside my sling bag. Zero leak with the crimped gold cap and projects cleaner than watery mall decants."'
  },
  {
    id: 't3',
    author: 'Salman',
    campusTag: 'PSZ Library Study Session',
    scentTag: 'LV Ombre Nomade',
    quote: '"Tested on strip at PSZ foyer before picking up—rich smoky oud without paying retail RM 1,500+."'
  },
  {
    id: 't4',
    author: 'Hamza',
    campusTag: 'Taman Universiti',
    scentTag: 'MFK Baccarat Rouge 540',
    quote: '"Ordered via WhatsApp and inspected on-spot at Taman U pickup. Warm saffron-amber trail lasted cleanly through night shift."'
  },
  {
    id: 't5',
    author: 'Zeyad',
    campusTag: 'Arked Meranti · UTM',
    scentTag: 'YSL Y (50% Oil)',
    quote: '"Upgraded to 50% oil concentration for daily lectures—clean crisp apple opening that still projects at night."'
  }
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section aria-label="Campus Impressions" className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="text-left max-w-2xl">
          <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-2">
            Campus Social Proof
          </span>
          <h2 className="font-cinzel text-fluid-h2 font-bold text-white">
            NUZA Tasting Notes &amp; Feedback
          </h2>
          <p className="text-xs sm:text-sm text-[#C9B7A7] mt-2">
            Drop 01 student tasting impressions across UTM campus pickup hubs.
          </p>
        </div>

        {/* Accessible 44x44 Swiper Nav Controls */}
        <div className="flex items-center gap-2 self-start sm:self-end">
          <button
            type="button"
            className="testimonial-prev w-11 h-11 rounded-full btn-gold-outline flex items-center justify-center cursor-pointer"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="testimonial-next w-11 h-11 rounded-full btn-gold-outline flex items-center justify-center cursor-pointer"
            aria-label="Next testimonial"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Swiper
        modules={[Navigation, Pagination, A11y]}
        spaceBetween={16}
        slidesPerView={1}
        navigation={{
          prevEl: '.testimonial-prev',
          nextEl: '.testimonial-next',
        }}
        pagination={{ clickable: true }}
        breakpoints={{
          768: {
            slidesPerView: 2,
            spaceBetween: 24,
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 24,
          },
        }}
        className="testimonial-swiper !pb-12"
      >
        {TESTIMONIAL_PLACEHOLDERS.map(item => (
          <SwiperSlide key={item.id} className="h-auto flex">
            <article className="glass-panel glass-panel-hover rounded-2xl p-6 w-full h-full min-h-[250px] flex flex-col justify-between text-left border border-[#D4AF37]/25">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1 text-[#D4AF37]" role="img" aria-label="5 out of 5 rating">
                    {[0, 1, 2, 3, 4].map(star => (
                      <Star key={star} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-[#24070f] border border-[#D4AF37]/30 text-[#F6E3B4]">
                    Verified
                  </span>
                </div>

                <Quote className="w-6 h-6 text-[#D4AF37]/40 mb-2" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-[#E0D0C2] leading-relaxed">
                  {item.quote}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-white/10">
                <div className="font-cinzel text-sm font-bold text-white">
                  {item.author}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#B8A79A] mt-0.5">
                  <span className="truncate">{item.campusTag}</span>
                  <span className="text-[#D4AF37] font-medium shrink-0">{item.scentTag}</span>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};
