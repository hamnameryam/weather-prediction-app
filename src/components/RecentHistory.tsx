import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import type { PredictionResult, TempUnit } from '../types/weather';
import {
  formatPredictedTemp,
  formatShortDate,
  formatTemp,
  formatTimeAgo,
  getThemeLabel,
} from '../utils/weather';

interface RecentHistoryProps {
  items: PredictionResult[];
  unit: TempUnit;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const RecentHistory: React.FC<RecentHistoryProps> = ({
  items,
  unit,
  onDelete,
  onClearAll,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="history" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--fg-primary)] sm:text-2xl">
            Recent predictions
          </h2>
          <p className="mt-0.5 text-sm text-[var(--fg-secondary)]">
            Saved locally on your device · {items.length}{' '}
            {items.length === 1 ? 'record' : 'records'}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-[var(--fg-secondary)] transition-colors hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
          >
            Clear history
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-3xl p-8 text-center">
          <p className="text-base font-semibold text-[var(--fg-primary)]">
            No predictions saved yet
          </p>
          <p className="mt-1 text-sm text-[var(--fg-secondary)]">
            Once you submit the form above, your prediction results will appear here for quick
            reference.
          </p>
        </div>
      ) : (
        <div className="glass-card divide-y divide-[var(--glass-border)] overflow-hidden rounded-3xl">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="transition-colors hover:bg-white/30 dark:hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    aria-expanded={isExpanded}
                    className="flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 rounded-xl text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-[var(--fg-primary)]">
                        {item.city}{' '}
                        <span className="font-medium text-[var(--fg-muted)]">
                          · {formatShortDate(item.targetDate)}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-[var(--fg-muted)]">
                        {getThemeLabel(item.theme)} · {formatTimeAgo(item.createdAt)} · Inputs:{' '}
                        <span className="font-mono tabular-nums">
                          {formatTemp(item.inputs.minTempC, unit, 0)}–
                          {formatTemp(item.inputs.maxTempC, unit, 0)}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right">
                        {item.predictedTempC !== null ? (
                          <p className="font-mono text-xl font-extrabold tabular-nums text-[var(--fg-primary)]">
                            {formatPredictedTemp(item.predictedTempC, unit)}
                          </p>
                        ) : (
                          <p className="text-xs font-semibold text-[var(--fg-secondary)]">
                            Message only
                          </p>
                        )}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete prediction for ${item.city} on ${item.targetDate}`}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--fg-muted)] transition-colors hover:bg-rose-500/10 hover:text-rose-700 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] px-4 py-4 text-sm sm:px-6 sm:py-5">
                    <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div>
                        <p className="font-medium text-[var(--fg-muted)]">Input max</p>
                        <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[var(--fg-primary)]">
                          {formatTemp(item.inputs.maxTempC, unit, 1)}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-[var(--fg-muted)]">Input min</p>
                        <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[var(--fg-primary)]">
                          {formatTemp(item.inputs.minTempC, unit, 1)}
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-[var(--fg-muted)]">Rain</p>
                        <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[var(--fg-primary)]">
                          {item.inputs.rainMm.toFixed(1)} mm
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-[var(--fg-muted)]">Solar radiation</p>
                        <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[var(--fg-primary)]">
                          {item.inputs.solarMJ.toFixed(2)} MJ/m²
                        </p>
                      </div>
                    </div>

                    {item.message && (
                      <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-[var(--fg-primary)]">
                        {item.message}
                      </p>
                    )}
                    <p className="mt-2.5 text-xs font-medium text-[var(--fg-muted)]">
                      Submitted for {item.name} · {item.email} · Readings date{' '}
                      <span className="font-mono tabular-nums">{item.inputDate}</span>
                      {item.savedToDocument ? ' · Saved to document' : ''}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
