import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import { TestimonialItem } from '../types';

interface TestimonialSliderSectionProps {
  testimonials: TestimonialItem[];
}

export function TestimonialSliderSection({ testimonials }: TestimonialSliderSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const count = testimonials.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  const goNext = () => {
    if (count <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const goPrev = () => {
    if (count <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50) {
      goNext();
    } else if (info.offset.x > 50) {
      goPrev();
    }
  };

  const current = count > 0 ? testimonials[safeIndex] : null;

  return (
    <section id="testimoni" className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
              04. Testimoni Klien
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance">
              Cerita Nyata dari Pemimpin Produk
            </h2>
          </div>

          {count > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Putar slider otomatis' : 'Jeda slider otomatis'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-xs font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPaused ? <Play className="w-3.5 h-3.5 text-rose-500" /> : <Pause className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />}
                <span>{isPaused ? 'Putar' : 'Jeda'}</span>
              </button>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Testimoni sebelumnya"
                className="w-10 h-10 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] flex items-center justify-center hover:border-rose-500 dark:hover:border-rose-400 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Testimoni berikutnya"
                className="w-10 h-10 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] flex items-center justify-center hover:border-rose-500 dark:hover:border-rose-400 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {!current ? (
          <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-10 text-center text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
            Belum ada testimoni yang ditambahkan.
          </div>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative overflow-hidden rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 md:p-10"
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                drag={count > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="cursor-grab active:cursor-grabbing select-none"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-1 text-rose-500" aria-label={`Rating ${current.rating} dari 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < current.rating
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-[#C5DAF0] dark:text-[#1B426A]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="font-mono-nums text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                    {current.outcomeMetric}
                  </p>
                </div>

                <blockquote className="font-display text-xl md:text-2xl font-medium leading-relaxed text-[#061B31] dark:text-[#F0F7FF] mb-8 max-w-4xl">
                  “{current.quote}”
                </blockquote>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#E6F0FA] dark:border-[#163659]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0284C7] to-rose-600 text-white flex items-center justify-center font-display text-sm font-bold shrink-0">
                      {current.authorName
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() || '')
                        .join('')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#061B31] dark:text-[#F0F7FF]">
                        {current.authorName}
                      </p>
                      <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                        {current.role} · {current.company}
                      </p>
                    </div>
                  </div>

                  {count > 1 && (
                    <div className="flex items-center gap-2">
                      {testimonials.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          aria-label={`Lihat testimoni dari ${t.authorName}`}
                          onClick={() => {
                            setDirection(idx >= safeIndex ? 1 : -1);
                            setActiveIndex(idx);
                          }}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === safeIndex
                              ? 'w-7 bg-rose-600 dark:bg-rose-400'
                              : 'w-2 bg-[#C5DAF0] dark:bg-[#1B426A] hover:bg-[#0284C7] dark:hover:bg-[#38BDF8]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
