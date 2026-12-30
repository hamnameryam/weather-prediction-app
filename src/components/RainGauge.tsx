import React from 'react';
import { CloudRain, Umbrella } from 'lucide-react';
import { formatShortDate } from '../utils/weather';

interface RainGaugeProps {
  probability: number; // 0-100
  targetDate: string;
}

export const RainGauge: React.FC<RainGaugeProps> = ({ probability, targetDate }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(probability)));
  const isHighRain = clamped >= 50;

  // Semi-circle SVG arc geometry (radius = 64, length = pi * 64)
  const radius = 64;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  const levelLabel =
    clamped >= 70
      ? 'High chance of rain'
      : clamped >= 50
        ? 'Rain likely'
        : clamped >= 25
          ? 'Slight chance'
          : 'Mostly dry';

  const strokeColor =
    clamped >= 50
      ? 'var(--accent)'
      : clamped >= 25
        ? 'var(--accent-secondary)'
        : 'var(--chart-max)';

  return (
    <div className="flex flex-col items-center justify-between gap-2">
      <div className="flex w-full items-center justify-between text-xs text-[var(--fg-muted)]">
        <span className="font-medium text-[var(--fg-secondary)]">Rain probability</span>
        <span className="font-mono tabular-nums">{formatShortDate(targetDate)}</span>
      </div>

      <div className="relative flex w-full max-w-[210px] flex-col items-center pt-1">
        <svg
          viewBox="0 0 160 96"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`Rain probability is ${clamped} percent for ${targetDate}`}
        >
          {/* Background track arc */}
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            className="text-slate-900/10 dark:text-white/15"
          />
          {/* Progress arc */}
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
          />
          {/* 50% threshold tick */}
          <line
            x1="80"
            y1="12"
            x2="80"
            y2="20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-[var(--fg-muted)] opacity-50"
          />
        </svg>

        <div className="absolute bottom-1 flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            {isHighRain ? (
              <Umbrella className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
            ) : (
              <CloudRain className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
            )}
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--fg-primary)]">
              {clamped}%
            </span>
          </div>
          <span className="text-xs font-semibold text-[var(--fg-secondary)]">{levelLabel}</span>
        </div>
      </div>

      <p className="text-xs font-medium text-[var(--fg-muted)]">Forecast by Open-Meteo</p>
    </div>
  );
};
