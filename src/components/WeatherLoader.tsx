import React, { useEffect, useState } from 'react';
import { Cloud, Sun } from 'lucide-react';

interface WeatherLoaderProps {
  city: string;
}

export const WeatherLoader: React.FC<WeatherLoaderProps> = ({ city }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const stageText =
    elapsed < 8
      ? `Analyzing weather readings for ${city}...`
      : elapsed < 25
        ? 'Running our temperature model on your inputs...'
        : 'Preparing your personalized weather outlook...';

  return (
    <div
      className="flex flex-col items-center justify-center py-8 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative mb-5 flex h-20 w-28 items-center justify-center">
        <Sun
          className="anim-sun absolute right-3 top-1 h-10 w-10 text-amber-400"
          aria-hidden="true"
        />
        <div className="anim-loader-float relative z-10 mt-3 flex flex-col items-center">
          <Cloud
            className="h-14 w-14 fill-white/80 text-[var(--accent)] dark:fill-slate-800/90"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <div className="mt-0.5 flex gap-2.5">
            <span
              className="anim-loader-drop h-2.5 w-1 rounded-full bg-[var(--accent)]"
              style={{ animationDelay: '0s' }}
            />
            <span
              className="anim-loader-drop h-2.5 w-1 rounded-full bg-[var(--accent)]"
              style={{ animationDelay: '0.32s' }}
            />
            <span
              className="anim-loader-drop h-2.5 w-1 rounded-full bg-[var(--accent)]"
              style={{ animationDelay: '0.64s' }}
            />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-[var(--fg-primary)]">{stageText}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--fg-secondary)]">
        This request saves your record and sends an email report, so it can take up to 90 seconds.
        Please keep this page open.
      </p>
      <p className="mt-3 font-mono text-xs tabular-nums text-[var(--fg-muted)]">
        Elapsed {elapsed}s / 90s max
      </p>
    </div>
  );
};
