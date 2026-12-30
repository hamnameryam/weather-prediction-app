import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { TempUnit } from '../types/weather';

interface HeaderProps {
  unit: TempUnit;
  onUnitChange: (unit: TempUnit) => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  unit,
  onUnitChange,
  isDark,
  onToggleDark,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[var(--glass-border)] bg-[var(--glass-bg-strong)] backdrop-blur-xl transition-colors duration-500">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[var(--fg-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:text-xl"
        >
          Mausam AI
        </a>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-[var(--fg-secondary)] md:flex"
        >
          <a
            href="#predict"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--fg-primary)] focus-visible:outline-none focus-visible:underline"
          >
            Predict
          </a>
          <a
            href="#forecast"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--fg-primary)] focus-visible:outline-none focus-visible:underline"
          >
            7-Day Forecast
          </a>
          <a
            href="#history"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[var(--fg-primary)] focus-visible:outline-none focus-visible:underline"
          >
            Recent History
          </a>
        </nav>

        {/* Zone 3: Display Unit & Theme Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Temperature display unit"
            className="flex items-center rounded-lg border border-[var(--glass-border)] bg-black/[0.04] p-0.5 dark:bg-white/[0.06]"
          >
            <button
              type="button"
              onClick={() => onUnitChange('C')}
              aria-pressed={unit === 'C'}
              className={`min-h-[38px] min-w-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                unit === 'C'
                  ? 'btn-primary shadow-sm'
                  : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('F')}
              aria-pressed={unit === 'F'}
              className={`min-h-[38px] min-w-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                unit === 'F'
                  ? 'btn-primary shadow-sm'
                  : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
              }`}
            >
              °F
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] text-[var(--fg-primary)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
};
