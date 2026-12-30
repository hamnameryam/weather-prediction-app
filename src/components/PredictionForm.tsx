import React from 'react';
import {
  AlertCircle,
  Calendar,
  CloudRain,
  MapPin,
  RefreshCw,
  Sun,
  Thermometer,
  User,
  Mail,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/cities';
import type { FormErrors, PredictionFormData } from '../types/weather';

interface PredictionFormProps {
  formData: PredictionFormData;
  errors: FormErrors;
  isSubmitting: boolean;
  isFetchingForecast: boolean;
  forecastError: string | null;
  isTodaySelected: boolean;
  hasAutoFilled: boolean;
  onFieldChange: (field: keyof PredictionFormData, value: string) => void;
  onCityChange: (cityName: string) => void;
  onDateChange: (dateStr: string) => void;
  onRefillToday: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PredictionForm: React.FC<PredictionFormProps> = ({
  formData,
  errors,
  isSubmitting,
  isFetchingForecast,
  forecastError,
  isTodaySelected,
  hasAutoFilled,
  onFieldChange,
  onCityChange,
  onDateChange,
  onRefillToday,
  onSubmit,
}) => {
  return (
    <form
      id="predict"
      onSubmit={onSubmit}
      noValidate
      className="glass-card scroll-mt-20 rounded-3xl p-6 sm:p-8"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">
            Weather inputs
          </h2>
          <p className="mt-1 text-sm text-[var(--fg-secondary)]">
            Values are always submitted in metric units (°C, mm, MJ/m²).
          </p>
        </div>
        {isTodaySelected && (
          <button
            type="button"
            onClick={onRefillToday}
            disabled={isFetchingForecast || isSubmitting}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] px-3 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-soft)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetchingForecast ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh today
          </button>
        )}
      </div>

      {/* Status notice directly below title (accessible live region) */}
      <div className="mb-5 min-h-[22px] text-xs font-medium" role="status" aria-live="polite">
        {isFetchingForecast ? (
          <span className="text-[var(--fg-secondary)]">
            Loading today’s readings for {formData.city} from Open-Meteo...
          </span>
        ) : forecastError ? (
          <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {forecastError} You can still enter today’s readings manually.
          </span>
        ) : !isTodaySelected ? (
          <span className="text-[var(--fg-secondary)]">
            Custom date selected — readings cleared so you can enter observed values manually.
          </span>
        ) : hasAutoFilled ? (
          <span className="text-[var(--fg-muted)]">
            Auto-filled with today’s Open-Meteo readings for {formData.city} · Editable before
            predicting
          </span>
        ) : null}
      </div>

      <div className="space-y-4">
        {/* Name & Email */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="input-name"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--fg-primary)]"
            >
              <User className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              Name
            </label>
            <input
              id="input-name"
              type="text"
              autoComplete="name"
              value={formData.name}
              onChange={(e) => onFieldChange('name', e.target.value)}
              disabled={isSubmitting}
              placeholder="Ayesha Khan"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'err-name' : undefined}
              className="theme-input min-h-[46px] w-full rounded-xl px-3.5 text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
            />
            {errors.name && (
              <p
                id="err-name"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="input-email"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--fg-primary)]"
            >
              <Mail className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              Email
            </label>
            <input
              id="input-email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) => onFieldChange('email', e.target.value)}
              disabled={isSubmitting}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'err-email' : undefined}
              className="theme-input min-h-[46px] w-full rounded-xl px-3.5 text-[15px] disabled:cursor-not-allowed disabled:opacity-60"
            />
            {errors.email && (
              <p
                id="err-email"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {errors.email}
              </p>
            )}
          </div>
        </div>

        {/* City & Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="input-city"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--fg-primary)]"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              City
            </label>
            <select
              id="input-city"
              value={formData.city}
              onChange={(e) => onCityChange(e.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.city)}
              aria-describedby={errors.city ? 'err-city' : undefined}
              className="theme-input min-h-[46px] w-full cursor-pointer rounded-xl px-3.5 text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {PAKISTAN_CITIES.map((city) => (
                <option key={city.name} value={city.name} className="bg-white text-slate-900">
                  {city.name}
                </option>
              ))}
            </select>
            {errors.city && (
              <p
                id="err-city"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {errors.city}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="input-date"
              className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--fg-primary)]"
            >
              <Calendar className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
              Reading date
            </label>
            <input
              id="input-date"
              type="date"
              value={formData.date}
              onChange={(e) => onDateChange(e.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'err-date' : undefined}
              className="theme-input min-h-[46px] w-full rounded-xl px-3.5 font-mono text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-60"
            />
            {errors.date && (
              <p
                id="err-date"
                role="alert"
                className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {errors.date}
              </p>
            )}
          </div>
        </div>

        {/* Hairline divider separating identity from meteorological readings */}
        <div className="border-t border-[var(--glass-border)] pt-5">
          <p className="mb-3 text-[13px] font-bold text-[var(--fg-primary)]">
            Observed daily readings
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-max-temp"
                className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[var(--fg-secondary)]"
              >
                <span className="flex items-center gap-1.5">
                  <Thermometer className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                  Max temperature
                </span>
                <span className="font-mono text-xs text-[var(--fg-muted)]">°C</span>
              </label>
              <input
                id="input-max-temp"
                type="number"
                step="0.1"
                inputMode="decimal"
                value={formData.maxTemp}
                onChange={(e) => onFieldChange('maxTemp', e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. 28.5"
                aria-invalid={Boolean(errors.maxTemp)}
                aria-describedby={errors.maxTemp ? 'err-max' : undefined}
                className="theme-input min-h-[46px] w-full rounded-xl px-3.5 font-mono text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-60"
              />
              {errors.maxTemp && (
                <p
                  id="err-max"
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {errors.maxTemp}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-min-temp"
                className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[var(--fg-secondary)]"
              >
                <span className="flex items-center gap-1.5">
                  <Thermometer className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                  Min temperature
                </span>
                <span className="font-mono text-xs text-[var(--fg-muted)]">°C</span>
              </label>
              <input
                id="input-min-temp"
                type="number"
                step="0.1"
                inputMode="decimal"
                value={formData.minTemp}
                onChange={(e) => onFieldChange('minTemp', e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. 14.2"
                aria-invalid={Boolean(errors.minTemp)}
                aria-describedby={errors.minTemp ? 'err-min' : undefined}
                className="theme-input min-h-[46px] w-full rounded-xl px-3.5 font-mono text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-60"
              />
              {errors.minTemp && (
                <p
                  id="err-min"
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {errors.minTemp}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-rain"
                className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[var(--fg-secondary)]"
              >
                <span className="flex items-center gap-1.5">
                  <CloudRain className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                  Rain
                </span>
                <span className="font-mono text-xs text-[var(--fg-muted)]">mm</span>
              </label>
              <input
                id="input-rain"
                type="number"
                step="0.1"
                min="0"
                inputMode="decimal"
                value={formData.rain}
                onChange={(e) => onFieldChange('rain', e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. 0.0"
                aria-invalid={Boolean(errors.rain)}
                aria-describedby={errors.rain ? 'err-rain' : undefined}
                className="theme-input min-h-[46px] w-full rounded-xl px-3.5 font-mono text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-60"
              />
              {errors.rain && (
                <p
                  id="err-rain"
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {errors.rain}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-solar"
                className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[var(--fg-secondary)]"
              >
                <span className="flex items-center gap-1.5">
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  Solar radiation
                </span>
                <span className="font-mono text-xs text-[var(--fg-muted)]">MJ/m²</span>
              </label>
              <input
                id="input-solar"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                value={formData.solar}
                onChange={(e) => onFieldChange('solar', e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. 16.4"
                aria-invalid={Boolean(errors.solar)}
                aria-describedby={errors.solar ? 'err-solar' : undefined}
                className="theme-input min-h-[46px] w-full rounded-xl px-3.5 font-mono text-[15px] tabular-nums disabled:cursor-not-allowed disabled:opacity-60"
              />
              {errors.solar && (
                <p
                  id="err-solar"
                  role="alert"
                  className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                >
                  {errors.solar}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-[15px] font-bold shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Predicting...' : 'Predict next-day temperature'}
          </button>
          <p className="mt-2.5 text-center text-xs text-[var(--fg-muted)]">
            Each prediction saves your entry and sends an email report to the address above.
          </p>
        </div>
      </div>
    </form>
  );
};
