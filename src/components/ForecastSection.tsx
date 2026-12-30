import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CloudRain,
  CloudSun,
  Droplets,
  Snowflake,
  Sun,
} from 'lucide-react';
import type { ForecastDay, TempUnit } from '../types/weather';
import {
  convertTemp,
  formatShortDate,
  formatTemp,
  formatWeekday,
  resolveWeatherTheme,
} from '../utils/weather';

interface ForecastSectionProps {
  city: string;
  forecast: ForecastDay[];
  unit: TempUnit;
  todayStr: string;
  targetDate: string;
  isLoading: boolean;
  error: string | null;
}

const MiniWeatherIcon: React.FC<{ day: ForecastDay }> = ({ day }) => {
  const dayTheme = resolveWeatherTheme(day.maxTempC, day.rainProbability);
  switch (dayTheme) {
    case 'rainy':
      return <CloudRain className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />;
    case 'hot':
      return <Sun className="h-5 w-5 text-amber-500" aria-hidden="true" />;
    case 'cold':
      return <Snowflake className="h-5 w-5 text-pink-600 dark:text-pink-300" aria-hidden="true" />;
    case 'pleasant':
      return <CloudSun className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />;
  }
};

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey: string;
    value: number;
    payload: {
      label: string;
      fullDate: string;
      maxTemp: number;
      minTemp: number;
      rainProb: number;
      rainSum: number;
    };
  }>;
  unit: TempUnit;
}

const CustomChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, unit }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="glass-surface-strong rounded-xl px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-semibold text-[var(--fg-primary)]">{item.fullDate}</p>
      <div className="mt-1.5 space-y-1 font-mono tabular-nums">
        <p className="flex items-center justify-between gap-4 text-[var(--fg-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--chart-max)]" />
            Max
          </span>
          <span className="font-semibold text-[var(--fg-primary)]">
            {item.maxTemp.toFixed(1)}°{unit}
          </span>
        </p>
        <p className="flex items-center justify-between gap-4 text-[var(--fg-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--chart-min)]" />
            Min
          </span>
          <span className="font-semibold text-[var(--fg-primary)]">
            {item.minTemp.toFixed(1)}°{unit}
          </span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-[var(--glass-border)] pt-1 text-[var(--fg-muted)]">
          <span>Rain prob.</span>
          <span>{item.rainProb}%</span>
        </p>
      </div>
    </div>
  );
};

export const ForecastSection: React.FC<ForecastSectionProps> = ({
  city,
  forecast,
  unit,
  todayStr,
  targetDate,
  isLoading,
  error,
}) => {
  const chartData = useMemo(
    () =>
      forecast.map((day, idx) => ({
        name: idx === 0 ? 'Today' : idx === 1 ? 'Tmrw' : formatWeekday(day.date),
        label: formatShortDate(day.date),
        fullDate: `${formatWeekday(day.date)}, ${formatShortDate(day.date)}`,
        maxTemp: Number(convertTemp(day.maxTempC, unit).toFixed(1)),
        minTemp: Number(convertTemp(day.minTempC, unit).toFixed(1)),
        rainProb: day.rainProbability,
        rainSum: day.rainSumMm,
      })),
    [forecast, unit]
  );

  return (
    <section id="forecast" className="scroll-mt-20 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--fg-primary)] sm:text-2xl">
            7-day forecast · {city}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--fg-secondary)]">
            Daily highs, lows, rain probability, and solar exposure · Forecast by Open-Meteo
          </p>
        </div>
      </div>

      {isLoading && forecast.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--fg-secondary)]">
          Loading 7-day forecast for {city}...
        </div>
      ) : error && forecast.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center text-sm text-[var(--fg-secondary)]">
          Forecast data is temporarily unavailable. ({error})
        </div>
      ) : (
        <>
          {/* 7-day forecast cards */}
          <div className="forecast-scroll -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0">
            {forecast.map((day, idx) => {
              const isToday = day.date === todayStr || idx === 0;
              const isTarget = day.date === targetDate;
              const dayName = isToday ? 'Today' : idx === 1 ? 'Tomorrow' : formatWeekday(day.date);

              return (
                <article
                  key={day.date}
                  className={`glass-card flex min-w-[144px] flex-1 flex-col justify-between rounded-2xl p-4 transition-transform duration-150 lg:min-w-0 ${
                    isTarget
                      ? 'ring-2 ring-[var(--accent)] ring-offset-0'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--fg-primary)]">{dayName}</p>
                      <p className="font-mono text-[11px] tabular-nums text-[var(--fg-muted)]">
                        {formatShortDate(day.date)}
                      </p>
                    </div>
                    <MiniWeatherIcon day={day} />
                  </div>

                  <div className="my-4">
                    <p className="font-mono text-2xl font-bold tabular-nums text-[var(--fg-primary)]">
                      {formatTemp(day.maxTempC, unit, 0)}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
                      Low {formatTemp(day.minTempC, unit, 0)}
                    </p>
                  </div>

                  <div className="space-y-1.5 border-t border-[var(--glass-border)] pt-3 text-xs text-[var(--fg-secondary)]">
                    <p className="flex items-center justify-between font-mono tabular-nums">
                      <span className="flex items-center gap-1 font-sans font-medium text-[var(--fg-muted)]">
                        <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                        Rain
                      </span>
                      <span className="font-bold text-[var(--fg-primary)]">
                        {day.rainProbability}%
                      </span>
                    </p>
                    <p className="flex items-center justify-between font-mono tabular-nums">
                      <span className="font-sans font-medium text-[var(--fg-muted)]">Solar</span>
                      <span className="font-medium">{day.solarRadiationMJ.toFixed(1)} MJ</span>
                    </p>
                  </div>

                  {isTarget && (
                    <p className="mt-2.5 text-xs font-bold text-[var(--accent-text)]">
                      Target day
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          {/* 7-day max & min temperature chart */}
          <div className="glass-card rounded-3xl p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg-primary)]">
                  Temperature trend (°{unit})
                </h3>
                <p className="text-xs font-medium text-[var(--fg-muted)]">
                  Daily maximum and minimum forecast over the next 7 days
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold text-[var(--fg-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--chart-max)]" />
                  Max temp
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--chart-min)]" />
                  Min temp
                </span>
              </div>
            </div>

            <div className="h-[260px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="mausamMaxGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-max)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--chart-max)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="mausamMinGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-min)" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="var(--chart-min)" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--glass-border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--fg-muted)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}°`}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip content={<CustomChartTooltip unit={unit} />} />
                  <Area
                    type="monotone"
                    dataKey="maxTemp"
                    stroke="var(--chart-max)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#mausamMaxGrad)"
                    dot={{ r: 3.5, fill: 'var(--chart-max)', strokeWidth: 0 }}
                    activeDot={{ r: 5.5, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="minTemp"
                    stroke="var(--chart-min)"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#mausamMinGrad)"
                    dot={{ r: 3, fill: 'var(--chart-min)', strokeWidth: 0 }}
                    activeDot={{ r: 5, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
