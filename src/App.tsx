import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClimateGallery } from './components/ClimateGallery';
import { ForecastSection } from './components/ForecastSection';
import { Header } from './components/Header';
import { HeroCitySlider } from './components/HeroCitySlider';
import { PredictionForm } from './components/PredictionForm';
import { PredictionResultCard } from './components/PredictionResultCard';
import { RecentHistory } from './components/RecentHistory';
import { WeatherBackground } from './components/WeatherBackground';
import { findCityByName, PAKISTAN_CITIES } from './data/cities';
import { fetchOpenMeteoForecast, submitPredictionWebhook } from './services/api';
import type {
  ForecastDay,
  FormErrors,
  PredictionFormData,
  PredictionResult,
  TempUnit,
} from './types/weather';
import {
  addDays,
  generateSessionId,
  getTodayKarachi,
  loadDarkMode,
  loadHistory,
  loadTempUnit,
  parsePredictionOutput,
  resolveWeatherTheme,
  saveDarkMode,
  saveHistory,
  saveTempUnit,
  validatePredictionForm,
} from './utils/weather';

const DEFAULT_CITY = 'Islamabad';

export default function App() {
  const [todayStr, setTodayStr] = useState<string>(() => getTodayKarachi());
  const [isDark, setIsDark] = useState<boolean>(() => loadDarkMode());
  const [unit, setUnit] = useState<TempUnit>(() => loadTempUnit());

  const [formData, setFormData] = useState<PredictionFormData>(() => ({
    name: '',
    email: '',
    city: DEFAULT_CITY,
    date: getTodayKarachi(),
    maxTemp: '',
    minTemp: '',
    rain: '',
    solar: '',
  }));

  const [errors, setErrors] = useState<FormErrors>({});
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [isFetchingForecast, setIsFetchingForecast] = useState<boolean>(false);
  const [forecastError, setForecastError] = useState<string | null>(null);
  const [hasAutoFilled, setHasAutoFilled] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<PredictionResult[]>(() => loadHistory());

  // Refs to prevent stale forecast responses & duplicate webhook submissions
  const forecastAbortRef = useRef<AbortController | null>(null);
  const inFlightSubmitRef = useRef<boolean>(false);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const selectedCity = useMemo(
    () => findCityByName(formData.city) ?? PAKISTAN_CITIES[0],
    [formData.city]
  );

  const isTodaySelected = formData.date === todayStr;
  const targetDate = useMemo(() => addDays(formData.date, 1), [formData.date]);

  const targetForecastDay = useMemo(
    () => forecast.find((d) => d.date === targetDate) ?? null,
    [forecast, targetDate]
  );

  // Temperature driving the dynamic weather theme:
  // predicted temperature once available -> otherwise tomorrow's / target day forecast -> otherwise entered max temp
  const themeTempC = useMemo<number | null>(() => {
    if (prediction && prediction.predictedTempC !== null) {
      return prediction.predictedTempC;
    }
    if (targetForecastDay) {
      return targetForecastDay.maxTempC;
    }
    const enteredMax = Number(formData.maxTemp);
    if (formData.maxTemp.trim() !== '' && Number.isFinite(enteredMax)) {
      return enteredMax;
    }
    return null;
  }, [prediction, targetForecastDay, formData.maxTemp]);

  const rainProbForTheme = targetForecastDay ? targetForecastDay.rainProbability : null;

  const activeTheme = useMemo(
    () => resolveWeatherTheme(themeTempC, rainProbForTheme),
    [themeTempC, rainProbForTheme]
  );

  // Keep <html> class & weather theme attribute in sync for Tailwind v4 dark mode and CSS tokens
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    saveDarkMode(isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-weather', activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    saveTempUnit(unit);
  }, [unit]);

  // Apply today's Open-Meteo readings (index 0) to form
  const applyTodayReadings = useCallback((todayDay: ForecastDay | undefined) => {
    if (!todayDay) return;
    setFormData((prev) => ({
      ...prev,
      maxTemp: String(todayDay.maxTempC),
      minTemp: String(todayDay.minTempC),
      rain: String(todayDay.rainSumMm),
      solar: String(todayDay.solarRadiationMJ),
    }));
    setErrors((prev) => ({
      ...prev,
      maxTemp: undefined,
      minTemp: undefined,
      rain: undefined,
      solar: undefined,
    }));
    setHasAutoFilled(true);
  }, []);

  // Fetch Open-Meteo forecast for a city and optionally auto-fill today's readings
  const loadForecastForCity = useCallback(
    async (cityName: string, autoFillToday: boolean) => {
      const cityObj = findCityByName(cityName);
      if (!cityObj) return;

      forecastAbortRef.current?.abort();
      const controller = new AbortController();
      forecastAbortRef.current = controller;

      setIsFetchingForecast(true);
      setForecastError(null);

      try {
        const days = await fetchOpenMeteoForecast(cityObj.lat, cityObj.lon, controller.signal);
        if (controller.signal.aborted) return;

        setForecast(days);
        const apiToday = days[0]?.date;
        if (apiToday) {
          setTodayStr(apiToday);
        }

        if (autoFillToday && days[0]) {
          if (apiToday) {
            setFormData((prev) => ({
              ...prev,
              date: apiToday,
              maxTemp: String(days[0].maxTempC),
              minTemp: String(days[0].minTempC),
              rain: String(days[0].rainSumMm),
              solar: String(days[0].solarRadiationMJ),
            }));
          } else {
            applyTodayReadings(days[0]);
          }
          setErrors((prev) => ({
            ...prev,
            maxTemp: undefined,
            minTemp: undefined,
            rain: undefined,
            solar: undefined,
          }));
          setHasAutoFilled(true);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setForecast([]);
        setForecastError(
          err instanceof Error ? err.message : 'Unable to fetch Open-Meteo readings.'
        );
        if (autoFillToday) {
          setHasAutoFilled(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsFetchingForecast(false);
        }
      }
    },
    [applyTodayReadings]
  );

  // Initial load for default city
  useEffect(() => {
    void loadForecastForCity(DEFAULT_CITY, true);
    return () => {
      forecastAbortRef.current?.abort();
    };
  }, [loadForecastForCity]);

  const handleFieldChange = useCallback((field: keyof PredictionFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      ...(field === 'minTemp' || field === 'maxTemp'
        ? { minTemp: undefined, maxTemp: undefined }
        : {}),
    }));
  }, []);

  const handleCityChange = useCallback(
    (newCity: string) => {
      const currentToday = getTodayKarachi();
      setTodayStr(currentToday);
      setPrediction(null);
      setPredictionError(null);
      setHasAutoFilled(false);
      setFormData((prev) => ({
        ...prev,
        city: newCity,
        date: currentToday,
        maxTemp: '',
        minTemp: '',
        rain: '',
        solar: '',
      }));
      setErrors((prev) => ({
        ...prev,
        city: undefined,
        date: undefined,
        maxTemp: undefined,
        minTemp: undefined,
        rain: undefined,
        solar: undefined,
      }));
      void loadForecastForCity(newCity, true);
    },
    [loadForecastForCity]
  );

  const handleDateChange = useCallback(
    (newDate: string) => {
      setPrediction(null);
      setPredictionError(null);
      setErrors((prev) => ({
        ...prev,
        date: undefined,
        maxTemp: undefined,
        minTemp: undefined,
        rain: undefined,
        solar: undefined,
      }));

      if (newDate === todayStr && forecast[0]?.date === todayStr) {
        setFormData((prev) => ({
          ...prev,
          date: newDate,
          maxTemp: String(forecast[0].maxTempC),
          minTemp: String(forecast[0].minTempC),
          rain: String(forecast[0].rainSumMm),
          solar: String(forecast[0].solarRadiationMJ),
        }));
        setHasAutoFilled(true);
      } else {
        // Clear readings so user types them manually for other dates
        setFormData((prev) => ({
          ...prev,
          date: newDate,
          maxTemp: '',
          minTemp: '',
          rain: '',
          solar: '',
        }));
        setHasAutoFilled(false);
      }
    },
    [forecast, todayStr]
  );

  const handleRefillToday = useCallback(() => {
    void loadForecastForCity(formData.city, true);
  }, [formData.city, loadForecastForCity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent double submission while waiting
    if (inFlightSubmitRef.current || isSubmitting) return;

    const validationErrors = validatePredictionForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    inFlightSubmitRef.current = true;
    setIsSubmitting(true);
    setPredictionError(null);
    setPrediction(null);

    // Smoothly bring result card into view on mobile
    if (window.innerWidth < 1024) {
      resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const sessionId = generateSessionId();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const maxNum = Number(formData.maxTemp);
    const minNum = Number(formData.minTemp);
    const rainNum = Number(formData.rain);
    const solarNum = Number(formData.solar);

    const chatInput = `Name: ${cleanName}. Email: ${cleanEmail}. City: ${formData.city}. Date: ${formData.date}. Max temperature: ${maxNum}. Min temperature: ${minNum}. Rain: ${rainNum}. Solar radiation: ${solarNum}.`;

    try {
      const rawOutput = await submitPredictionWebhook({ sessionId, chatInput });
      const { predictedTempC, message, emailedTo, savedToDocument } =
        parsePredictionOutput(rawOutput);

      const finalTempForTheme =
        predictedTempC !== null
          ? predictedTempC
          : targetForecastDay
            ? targetForecastDay.maxTempC
            : maxNum;

      const finalTheme = resolveWeatherTheme(
        finalTempForTheme,
        targetForecastDay ? targetForecastDay.rainProbability : null
      );

      const result: PredictionResult = {
        id: sessionId,
        sessionId,
        createdAt: new Date().toISOString(),
        city: formData.city,
        inputDate: formData.date,
        targetDate: addDays(formData.date, 1),
        name: cleanName,
        email: cleanEmail,
        inputs: {
          maxTempC: maxNum,
          minTempC: minNum,
          rainMm: rainNum,
          solarMJ: solarNum,
        },
        predictedTempC,
        message,
        rawOutput,
        emailedTo,
        savedToDocument,
        rainProbability: targetForecastDay ? targetForecastDay.rainProbability : null,
        theme: finalTheme,
      };

      setPrediction(result);
      setHistory((prev) => {
        const updated = [result, ...prev].slice(0, 20);
        saveHistory(updated);
        return updated;
      });
    } catch (err) {
      setPredictionError(
        err instanceof Error
          ? err.message
          : 'Unable to reach our prediction model right now. Please try again.'
      );
    } finally {
      inFlightSubmitRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  return (
    <div id="top" className="relative min-h-screen text-[var(--fg-primary)]">
      {/* Accessible keyboard skip link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Animated theme background */}
      <WeatherBackground theme={activeTheme} isDark={isDark} />

      {/* Foreground content */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          unit={unit}
          onUnitChange={setUnit}
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-7 focus:outline-none sm:space-y-12 sm:px-6 sm:py-10 lg:px-8"
        >
          {/* Vibrant Editorial Hero Split with Pakistan Landmark Photography */}
          <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            <div className="glass-card flex flex-col justify-center rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <p className="text-xs font-bold text-[var(--accent-text)]">
                Pakistan weather outlook · 15 cities
              </p>
              <h1
                className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--fg-primary)] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance', lineHeight: 1.12 }}
              >
                Next-day temperature predictions, grounded in daily readings.
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--fg-secondary)] sm:text-base">
                Pick any city to load today’s live Open-Meteo readings, adjust them if needed, and
                receive your next-day ML prediction by email.
              </p>
            </div>

            <HeroCitySlider
              onSelectCity={(cityName) => {
                handleCityChange(cityName);
                document.getElementById('predict')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </section>

          {/* Primary 2-column workspace: Form + Prominent Result Hero */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <PredictionForm
                formData={formData}
                errors={errors}
                isSubmitting={isSubmitting}
                isFetchingForecast={isFetchingForecast}
                forecastError={forecastError}
                isTodaySelected={isTodaySelected}
                hasAutoFilled={hasAutoFilled}
                onFieldChange={handleFieldChange}
                onCityChange={handleCityChange}
                onDateChange={handleDateChange}
                onRefillToday={handleRefillToday}
                onSubmit={handleSubmit}
              />
            </div>

            <div ref={resultSectionRef} className="scroll-mt-20 lg:col-span-7">
              <PredictionResultCard
                city={selectedCity.name}
                region={selectedCity.region}
                targetDate={targetDate}
                theme={activeTheme}
                unit={unit}
                isSubmitting={isSubmitting}
                predictionError={predictionError}
                onDismissError={() => setPredictionError(null)}
                prediction={prediction}
                targetForecastDay={targetForecastDay}
              />
            </div>
          </div>

          {/* 7-day forecast cards & Recharts trend chart */}
          <ForecastSection
            city={selectedCity.name}
            forecast={forecast}
            unit={unit}
            todayStr={todayStr}
            targetDate={targetDate}
            isLoading={isFetchingForecast}
            error={forecastError}
          />

          {/* Interactive Pakistani city landmarks gallery */}
          <ClimateGallery
            activeCity={selectedCity.name}
            onSelectCity={(cityName) => {
              handleCityChange(cityName);
              document.getElementById('predict')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Recent predictions stored in localStorage */}
          <RecentHistory
            items={history}
            unit={unit}
            onDelete={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
          />
        </main>

        <footer className="mt-8 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[var(--fg-muted)] sm:px-6 lg:px-8">
            <p>
              <strong className="font-semibold text-[var(--fg-secondary)]">Mausam AI</strong> ·
              Next-day temperature predictor for Pakistan
            </p>
            <p>Forecast data by Open-Meteo · Predictions stored locally in your browser</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
