import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CloudSun,
  Equal,
  FileCheck2,
  MailCheck,
  Shirt,
  Snowflake,
  Sun,
  Umbrella,
  X,
} from 'lucide-react';
import { getCityLandmark } from '../data/weatherAssets';
import type {
  ForecastDay,
  PredictionResult,
  TempUnit,
  WeatherTheme,
} from '../types/weather';
import {
  convertTemp,
  formatFullDate,
  formatPredictedTempValue,
  formatShortDate,
  formatTemp,
  formatTempValue,
  getClothingTip,
  getThemeLabel,
} from '../utils/weather';
import { RainGauge } from './RainGauge';
import { WeatherLoader } from './WeatherLoader';

interface PredictionResultCardProps {
  city: string;
  region: string;
  targetDate: string;
  theme: WeatherTheme;
  unit: TempUnit;
  isSubmitting: boolean;
  predictionError: string | null;
  onDismissError: () => void;
  prediction: PredictionResult | null;
  targetForecastDay: ForecastDay | null;
}

const ThemeIcon: React.FC<{ theme: WeatherTheme; className?: string }> = ({
  theme,
  className = 'h-6 w-6',
}) => {
  switch (theme) {
    case 'rainy':
      return <Umbrella className={className} aria-hidden="true" />;
    case 'hot':
      return <Sun className={className} aria-hidden="true" />;
    case 'cold':
      return <Snowflake className={className} aria-hidden="true" />;
    case 'pleasant':
      return <CloudSun className={className} aria-hidden="true" />;
  }
};

export const PredictionResultCard: React.FC<PredictionResultCardProps> = ({
  city,
  region,
  targetDate,
  theme,
  unit,
  isSubmitting,
  predictionError,
  onDismissError,
  prediction,
  targetForecastDay,
}) => {
  const rainProbability = targetForecastDay ? targetForecastDay.rainProbability : null;
  const tip = getClothingTip(theme, rainProbability);
  const resultHeadingRef = useRef<HTMLDivElement | null>(null);
  const [bannerFailed, setBannerFailed] = useState<Record<string, boolean>>({});
  const cityLandmark = getCityLandmark(city);

  // Move focus softly to result container when a new prediction lands for screen reader & keyboard users
  useEffect(() => {
    if (prediction && resultHeadingRef.current) {
      resultHeadingRef.current.focus({ preventScroll: true });
    }
  }, [prediction]);

  // Calculate forecast comparison delta if both predicted and Open-Meteo values exist
  const deltaInfo = (() => {
    if (!prediction || prediction.predictedTempC === null || !targetForecastDay) return null;
    const diffUnit =
      convertTemp(prediction.predictedTempC, unit) - convertTemp(targetForecastDay.maxTempC, unit);
    const absDiff = Math.abs(diffUnit);
    if (absDiff < 0.05) {
      return { kind: 'same' as const, label: 'Matches Open-Meteo high' };
    }
    return {
      kind: diffUnit > 0 ? ('warmer' as const) : ('cooler' as const),
      label: `${absDiff.toFixed(1)}°${unit} ${diffUnit > 0 ? 'warmer' : 'cooler'} than Open-Meteo high`,
    };
  })();

  const hasConfirmations = Boolean(prediction && (prediction.savedToDocument || prediction.emailedTo));

  return (
    <div className="flex h-full flex-col gap-5">
      <section
        aria-label="Prediction output and weather outlook"
        className={`flex flex-1 flex-col justify-between overflow-hidden rounded-3xl ${
          prediction ? 'prediction-hero-card' : 'glass-card'
        }`}
      >
        {/* City-specific iconic landmark photo header strip */}
        <div
          className="relative h-44 w-full overflow-hidden sm:h-48"
          style={{ background: cityLandmark.fallbackGradient }}
        >
          {cityLandmark.src && !bannerFailed[city] && (
            <img
              src={cityLandmark.src}
              alt={cityLandmark.alt}
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed((prev) => ({ ...prev, [city]: true }))}
              className="h-full w-full object-cover object-center transition-all duration-700"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/36 to-black/15"
            aria-hidden="true"
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-white sm:px-8 sm:pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-md">
                <ThemeIcon theme={theme} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-2xl">
                  {city}
                </h2>
                <p className="text-xs font-medium text-white/90">
                  {cityLandmark.landmarkName} <span aria-hidden="true">·</span>{' '}
                  {getThemeLabel(theme)}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium text-white/80">Target next day</p>
              <p className="font-mono text-sm font-bold tabular-nums text-white">
                {formatFullDate(targetDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic focal stage inside high-contrast glass body */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div className="my-auto pb-7 pt-1">
          {isSubmitting ? (
            <WeatherLoader city={city} />
          ) : predictionError ? (
            <div
              role="alert"
              className="anim-enter rounded-2xl border border-rose-500/40 bg-rose-500/12 p-5 text-[var(--fg-primary)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-700 dark:text-rose-300"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-bold text-rose-900 dark:text-rose-200">
                      Couldn’t complete prediction
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-rose-900/90 dark:text-rose-100">
                      {predictionError}
                    </p>
                    <p className="mt-2.5 text-xs font-medium text-[var(--fg-secondary)]">
                      No automatic retry was sent to avoid duplicate emails. Review your inputs and
                      select Predict again when ready.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissError}
                  aria-label="Dismiss error message"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--fg-secondary)] transition-colors hover:bg-black/10 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : prediction ? (
            <div
              ref={resultHeadingRef}
              tabIndex={-1}
              aria-live="polite"
              className="anim-enter space-y-6 rounded-2xl focus:outline-none"
            >
              {/* Prominent ML Predicted Temperature Hero */}
              {prediction.predictedTempC !== null ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Predicted by our ML model
                    </p>
                    <p className="font-mono text-xs font-medium tabular-nums text-[var(--fg-muted)]">
                      {prediction.city} · {formatShortDate(prediction.targetDate)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <div
                      className="flex items-baseline gap-1.5"
                      aria-label={`Predicted temperature ${formatPredictedTempValue(
                        prediction.predictedTempC,
                        unit
                      )} degrees ${unit === 'C' ? 'Celsius' : 'Fahrenheit'}`}
                    >
                      <span className="font-mono text-6xl font-extrabold leading-none tracking-tight tabular-nums text-[var(--fg-primary)] sm:text-7xl lg:text-[5rem]">
                        {formatPredictedTempValue(prediction.predictedTempC, unit)}
                      </span>
                      <span className="font-mono text-3xl font-bold text-[var(--accent-text)] sm:text-4xl">
                        °{unit}
                      </span>
                    </div>

                    {targetForecastDay && (
                      <div className="flex flex-col border-t border-[var(--glass-border)] pt-2 text-xs sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <span className="text-[var(--fg-muted)]">Open-Meteo high</span>
                        <span className="font-mono text-base font-bold tabular-nums text-[var(--fg-primary)]">
                          {formatTemp(targetForecastDay.maxTempC, unit, 1)}
                        </span>
                        {deltaInfo && (
                          <span className="mt-0.5 inline-flex items-center gap-1 font-medium text-[var(--fg-secondary)]">
                            {deltaInfo.kind === 'warmer' ? (
                              <ArrowUpRight className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                            ) : deltaInfo.kind === 'cooler' ? (
                              <ArrowDownRight className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                            ) : (
                              <Equal className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
                            )}
                            {deltaInfo.label}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quick summary of submitted inputs */}
                  <p className="font-mono text-xs tabular-nums text-[var(--fg-secondary)]">
                    Based on {formatShortDate(prediction.inputDate)} readings: High{' '}
                    {formatTemp(prediction.inputs.maxTempC, unit, 1)} · Low{' '}
                    {formatTemp(prediction.inputs.minTempC, unit, 1)} · Rain{' '}
                    {prediction.inputs.rainMm.toFixed(1)} mm · Solar{' '}
                    {prediction.inputs.solarMJ.toFixed(1)} MJ/m²
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Predicted by our ML model
                  </p>
                  <p className="text-base font-semibold text-[var(--fg-primary)]">
                    Model response received
                  </p>
                </div>
              )}

              {/* Prominent Saved & Emailed Confirmation Panel */}
              {hasConfirmations && (
                <div
                  className="flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                  style={{
                    background: 'var(--success-bg)',
                    borderColor: 'var(--success-border)',
                    color: 'var(--success-fg)',
                  }}
                >
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
                    {prediction.savedToDocument && (
                      <span className="inline-flex items-center gap-2">
                        <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Saved to document
                      </span>
                    )}
                    {prediction.emailedTo && (
                      <span className="inline-flex items-center gap-2 break-all">
                        <MailCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Emailed to {prediction.emailedTo}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Clean, ultra-readable model summary text */}
              {prediction.message && (
                <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] p-4 text-[15px] leading-relaxed text-[var(--fg-primary)] whitespace-pre-line sm:p-5">
                  {prediction.message}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {targetForecastDay ? (
                <div>
                  <p className="text-xs font-semibold text-[var(--fg-muted)]">
                    Tomorrow’s baseline high <span aria-hidden="true">·</span> Forecast by Open-Meteo
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-mono text-5xl font-extrabold leading-none tracking-tight tabular-nums text-[var(--fg-primary)] sm:text-6xl">
                      {formatTempValue(targetForecastDay.maxTempC, unit, 1)}
                    </span>
                    <span className="font-mono text-2xl font-bold text-[var(--fg-secondary)] sm:text-3xl">
                      °{unit}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs font-medium tabular-nums text-[var(--fg-secondary)] sm:text-sm">
                    Low {formatTemp(targetForecastDay.minTempC, unit, 1)}{' '}
                    <span aria-hidden="true">·</span> Rain {targetForecastDay.rainSumMm.toFixed(1)}{' '}
                    mm <span aria-hidden="true">·</span> Solar{' '}
                    {targetForecastDay.solarRadiationMJ.toFixed(1)} MJ/m²
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-semibold text-[var(--fg-muted)]">
                    Outside the 7-day forecast window
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--fg-primary)]">
                    Ready to predict for {formatShortDate(targetDate)}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--fg-secondary)]">
                    Enter your observed readings for the day prior, then select Predict to receive
                    our ML model’s estimate.
                  </p>
                </div>
              )}
              <p className="text-[15px] leading-relaxed text-[var(--fg-secondary)]">
                Complete the form and select{' '}
                <strong className="font-bold text-[var(--fg-primary)]">Predict</strong> to generate
                your next-day ML estimate and email report.
              </p>
            </div>
          )}
        </div>

        {/* Bottom row: Rain Probability Gauge (hidden outside forecast) + Clothing & Umbrella Tip */}
        <div
          className={`grid grid-cols-1 gap-6 border-t border-[var(--glass-border)] pt-5 ${
            targetForecastDay ? 'sm:grid-cols-[216px_1fr] sm:items-center' : ''
          }`}
        >
          {targetForecastDay && (
            <div className="sm:border-r sm:border-[var(--glass-border)] sm:pr-5">
              <RainGauge
                probability={targetForecastDay.rainProbability}
                targetDate={targetForecastDay.date}
              />
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
              <Shirt className="h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
              <span>{tip.title}</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--fg-secondary)]">{tip.summary}</p>
            <div className="flex items-start gap-2 text-sm font-medium text-[var(--fg-primary)]">
              <Umbrella
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              <span>{tip.umbrellaNote}</span>
            </div>
            <p className="text-xs font-medium text-[var(--fg-muted)]">
              Suggested: {tip.items.join(' · ')}
            </p>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
};
