import React, { useState } from 'react';
import { FEATURED_CITY_LANDMARKS } from '../data/weatherAssets';

interface ClimateGalleryProps {
  activeCity: string;
  onSelectCity: (cityName: string) => void;
}

export const ClimateGallery: React.FC<ClimateGalleryProps> = ({ activeCity, onSelectCity }) => {
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  return (
    <section aria-label="Explore Pakistani city landmarks" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--fg-primary)] sm:text-2xl">
            Explore cities across Pakistan
          </h2>
          <p className="mt-0.5 text-sm text-[var(--fg-secondary)]">
            Click any landmark to load that city’s live Open-Meteo readings and forecast.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {FEATURED_CITY_LANDMARKS.map((item) => {
          const isActive = activeCity === item.city;
          return (
            <button
              key={item.city}
              type="button"
              onClick={() => onSelectCity(item.city)}
              className={`group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5 ${
                isActive ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent' : ''
              }`}
              style={{ background: item.fallbackGradient }}
              aria-label={`Select ${item.city} (${item.landmarkName})`}
            >
              {item.src && !failed[item.city] && (
                <img
                  src={item.src}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setFailed((prev) => ({ ...prev, [item.city]: true }))}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              )}

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-transparent"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-3.5">
                <p className="truncate text-[11px] font-medium text-white/85">
                  {item.landmarkName}
                </p>
                <p className="truncate text-sm font-bold tracking-tight sm:text-base">
                  {item.city}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
