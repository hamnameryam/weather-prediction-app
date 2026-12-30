import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { findCityByName } from '../data/cities';
import { FEATURED_CITY_LANDMARKS } from '../data/weatherAssets';

interface HeroCitySliderProps {
  onSelectCity: (cityName: string) => void;
}

const SLIDE_INTERVAL_MS = 4500;

export const HeroCitySlider: React.FC<HeroCitySliderProps> = ({ onSelectCity }) => {
  const slides = FEATURED_CITY_LANDMARKS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setPrefersReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (isPaused || isHovered || prefersReducedMotion || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isHovered, prefersReducedMotion, slides.length]);

  const activeSlide = slides[currentIndex];
  const cityInfo = findCityByName(activeSlide.city);

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      className="group relative min-h-[250px] overflow-hidden rounded-3xl shadow-lg lg:col-span-5 lg:min-h-[290px]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Pakistani city landmarks slideshow"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHovered(false);
        }
      }}
    >
      {/* Cross-fading slide images */}
      {slides.map((slide, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={slide.city}
            aria-hidden={!isActive}
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{
              opacity: isActive ? 1 : 0,
              background: slide.fallbackGradient,
              pointerEvents: isActive ? 'auto' : 'none',
            }}
          >
            {slide.src && !failedMap[slide.city] && (
              <img
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                onError={() => setFailedMap((prev) => ({ ...prev, [slide.city]: true }))}
                className={`h-full w-full object-cover object-center transition-transform duration-[4500ms] ease-out ${
                  isActive && !prefersReducedMotion && !isPaused ? 'scale-[1.04]' : 'scale-100'
                }`}
              />
            )}
          </div>
        );
      })}

      {/* Measured contrast scrim for white captions & controls */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/26 to-black/18"
        aria-hidden="true"
      />

      {/* Top right: Pause / Play + slide counter */}
      <div className="absolute right-3.5 top-3.5 z-10 flex items-center gap-2">
        <span
          className="rounded-full bg-black/45 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-white backdrop-blur-md"
          aria-live="off"
        >
          {currentIndex + 1} / {slides.length}
        </span>
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
          title={isPaused ? 'Play slideshow' : 'Pause slideshow'}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/68"
        >
          {isPaused ? (
            <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Left / Right navigation arrows */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous city image"
        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/42 text-white backdrop-blur-md transition-all hover:bg-black/70 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next city image"
        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/42 text-white backdrop-blur-md transition-all hover:bg-black/70 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Bottom caption + clickable city trigger + slide indicator bars */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-5 text-white">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white/88">
              {activeSlide.landmarkName}
            </p>
            <p className="truncate text-lg font-extrabold tracking-tight text-white">
              {activeSlide.city}
              {cityInfo ? (
                <span className="font-semibold text-white/85"> · {cityInfo.region}</span>
              ) : null}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectCity(activeSlide.city)}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-xl bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-900 shadow-sm transition-colors hover:bg-white"
          >
            View forecast
          </button>
        </div>

        {/* Slide progress indicator bars */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Select city slide">
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={slide.city}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${slide.city}`}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  isActive ? 'flex-[2] bg-white' : 'flex-1 bg-white/40 hover:bg-white/65'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
