import type {
  ClothingTip,
  FormErrors,
  PredictionFormData,
  PredictionResult,
  TempUnit,
  WeatherTheme,
} from '../types/weather';

const KARACHI_TZ = 'Asia/Karachi';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns today's YYYY-MM-DD date in Asia/Karachi timezone.
 */
export function getTodayKarachi(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: KARACHI_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Adds days to a YYYY-MM-DD date string without timezone drift.
 */
export function addDays(dateStr: string, days: number): string {
  if (!DATE_REGEX.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatShortDate(dateStr: string): string {
  if (!DATE_REGEX.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

export function formatWeekday(dateStr: string): string {
  if (!DATE_REGEX.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
  }).format(dt);
}

export function formatFullDate(dateStr: string): string {
  if (!DATE_REGEX.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatTimeAgo(isoStr: string): string {
  const ts = new Date(isoStr).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(ts));
}

/**
 * Temperature conversion helpers (°C -> display unit).
 * Form submissions ALWAYS stay in °C.
 */
export function convertTemp(tempC: number, unit: TempUnit): number {
  return unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
}

export function formatTempValue(tempC: number, unit: TempUnit, decimals = 1): string {
  return convertTemp(tempC, unit).toFixed(decimals);
}

export function formatTemp(tempC: number, unit: TempUnit, decimals = 1): string {
  return `${formatTempValue(tempC, unit, decimals)}°${unit}`;
}

/**
 * Formats a predicted temperature cleanly, preserving 2 decimal places in °C
 * when the model returns them (e.g. 15.22°C), and 1 decimal place otherwise.
 */
export function formatPredictedTempValue(tempC: number, unit: TempUnit): string {
  if (unit === 'F') {
    return convertTemp(tempC, 'F').toFixed(1);
  }
  const hasHundredths = Math.abs(Math.round(tempC * 100) % 10) !== 0;
  return tempC.toFixed(hasHundredths ? 2 : 1);
}

export function formatPredictedTemp(tempC: number, unit: TempUnit): string {
  return `${formatPredictedTempValue(tempC, unit)}°${unit}`;
}

/**
 * Determines the weather theme according to the user rules:
 * 1. Rain probability >= 50% (only when within forecast) -> rainy
 * 2. Otherwise temperature >= 35°C -> hot
 * 3. Otherwise temperature <= 15°C -> cold
 * 4. Otherwise -> pleasant
 */
export function resolveWeatherTheme(
  tempC: number | null,
  rainProbability: number | null
): WeatherTheme {
  if (rainProbability !== null && rainProbability >= 50) {
    return 'rainy';
  }
  if (tempC !== null && tempC >= 35) {
    return 'hot';
  }
  if (tempC !== null && tempC <= 15) {
    return 'cold';
  }
  return 'pleasant';
}

export function getThemeLabel(theme: WeatherTheme): string {
  switch (theme) {
    case 'rainy':
      return 'Rainy Outlook';
    case 'hot':
      return 'Hot Conditions';
    case 'cold':
      return 'Cold Conditions';
    case 'pleasant':
      return 'Pleasant Weather';
  }
}

export function getClothingTip(
  theme: WeatherTheme,
  rainProbability: number | null
): ClothingTip {
  switch (theme) {
    case 'rainy':
      return {
        title: 'Rain-ready layers',
        summary:
          'Expect wet streets and cooler breezes. A breathable waterproof shell and quick-dry footwear will keep you comfortable.',
        umbrellaNote:
          rainProbability !== null
            ? `Bring an umbrella — ${Math.round(rainProbability)}% chance of rain.`
            : 'Bring an umbrella and keep electronics protected.',
        items: ['Compact umbrella', 'Water-resistant jacket', 'Closed non-slip shoes'],
      };
    case 'hot':
      return {
        title: 'Stay cool and shaded',
        summary:
          'Intense heat is expected. Wear light, loose-fitting cotton or lawn fabrics, stay hydrated, and limit midday sun exposure.',
        umbrellaNote:
          rainProbability !== null && rainProbability >= 25
            ? `Low-to-moderate rain chance (${Math.round(rainProbability)}%) — a travel umbrella helps for sun and showers.`
            : 'An umbrella or wide-brim cap works great as UV shade outdoors.',
        items: ['Light cotton clothing', 'Sunglasses & sunscreen', 'Refillable water bottle'],
      };
    case 'cold':
      return {
        title: 'Bundle up warmly',
        summary:
          'Crisp, chilly air calls for insulated layering, especially during morning and evening hours.',
        umbrellaNote:
          rainProbability !== null && rainProbability >= 30
            ? `Pack an umbrella (${Math.round(rainProbability)}% rain chance) — cold rain feels sharper.`
            : 'No umbrella needed, though a windproof outer layer is recommended.',
        items: ['Warm sweater or fleece', 'Jacket or shawl', 'Closed shoes & socks'],
      };
    case 'pleasant':
      return {
        title: 'Light, versatile comfort',
        summary:
          'Mild temperatures make it ideal for regular daywear with a light extra layer if you stay out after sunset.',
        umbrellaNote:
          rainProbability !== null && rainProbability >= 30
            ? `Slight chance of passing showers (${Math.round(rainProbability)}%) — optional pocket umbrella.`
            : 'Clear skies ahead — leave the umbrella at home today.',
        items: ['Breathable shirt or kurta', 'Light overshirt for evening', 'Comfortable sneakers'],
      };
  }
}

/**
 * Validates all prediction form fields including email format and min <= max.
 */
export function validatePredictionForm(data: PredictionFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!data.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Enter a valid email address (e.g. name@example.com).';
  }

  if (!data.city.trim()) {
    errors.city = 'Please select a city.';
  }

  if (!data.date.trim() || !DATE_REGEX.test(data.date)) {
    errors.date = 'Please select a valid date.';
  }

  const maxVal = data.maxTemp.trim() === '' ? NaN : Number(data.maxTemp);
  const minVal = data.minTemp.trim() === '' ? NaN : Number(data.minTemp);
  const rainVal = data.rain.trim() === '' ? NaN : Number(data.rain);
  const solarVal = data.solar.trim() === '' ? NaN : Number(data.solar);

  if (Number.isNaN(maxVal)) {
    errors.maxTemp = 'Enter max temperature (°C).';
  } else if (maxVal < -50 || maxVal > 65) {
    errors.maxTemp = 'Value must be between -50 and 65 °C.';
  }

  if (Number.isNaN(minVal)) {
    errors.minTemp = 'Enter min temperature (°C).';
  } else if (minVal < -50 || minVal > 65) {
    errors.minTemp = 'Value must be between -50 and 65 °C.';
  }

  if (!Number.isNaN(minVal) && !Number.isNaN(maxVal) && minVal > maxVal) {
    errors.minTemp = 'Min temperature cannot exceed max temperature.';
    errors.maxTemp = errors.maxTemp || 'Max temperature must be at least min.';
  }

  if (Number.isNaN(rainVal)) {
    errors.rain = 'Enter rain amount (mm).';
  } else if (rainVal < 0 || rainVal > 1000) {
    errors.rain = 'Rain must be between 0 and 1000 mm.';
  }

  if (Number.isNaN(solarVal)) {
    errors.solar = 'Enter solar radiation (MJ/m²).';
  } else if (solarVal < 0 || solarVal > 60) {
    errors.solar = 'Solar radiation must be between 0 and 60 MJ/m².';
  }

  return errors;
}

/**
 * Extracts predicted temperature (°C) and confirmation metadata from webhook output.
 * Supports:
 * 1) Explicit `PREDICTION: <number>` line (removes that line from remaining text)
 * 2) Natural-language prose (e.g., "...predicted temperature for the next day (2026-12-31) is 15.22°C.")
 * Also extracts email/document save confirmations when present.
 */
export function parsePredictionOutput(rawOutput: string): {
  predictedTempC: number | null;
  message: string;
  emailedTo: string | null;
  savedToDocument: boolean;
} {
  const normalized = rawOutput.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      predictedTempC: null,
      message: '',
      emailedTo: null,
      savedToDocument: false,
    };
  }

  // Extract confirmation metadata from text
  const emailMatch = normalized.match(
    /(?:emailed|sent(?:\s+an?\s+email)?|delivered)\s+(?:to\s+)?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i
  );
  const emailedTo = emailMatch ? emailMatch[1] : null;
  const savedToDocument =
    /(?:successfully\s+)?saved\s+(?:to|in)\s+(?:the\s+)?(?:document|sheet|database|record|log|google\s+doc)/i.test(
      normalized
    );

  const lines = normalized.split('\n');
  const predictionLineRegex =
    /^\s*\*{0,2}PREDICTION\s*:\s*\*{0,2}\s*(-?\d+(?:\.\d+)?)\s*(?:°?\s*[Cc])?\s*\*{0,2}\s*$/i;
  const fallbackInlineRegex = /^\s*PREDICTION\s*:\s*(-?\d+(?:\.\d+)?)/i;

  let predictedTempC: number | null = null;
  let removedPredictionLine = false;
  const remainingLines: string[] = [];

  for (const line of lines) {
    if (predictedTempC === null) {
      const exactMatch = line.match(predictionLineRegex);
      if (exactMatch) {
        const parsed = Number.parseFloat(exactMatch[1]);
        if (Number.isFinite(parsed) && parsed >= -60 && parsed <= 70) {
          predictedTempC = parsed;
          removedPredictionLine = true;
          continue;
        }
      }
      const fallbackMatch = line.match(fallbackInlineRegex);
      if (fallbackMatch) {
        const parsed = Number.parseFloat(fallbackMatch[1]);
        if (Number.isFinite(parsed) && parsed >= -60 && parsed <= 70) {
          predictedTempC = parsed;
          removedPredictionLine = true;
          continue;
        }
      }
    }
    remainingLines.push(line);
  }

  // If no explicit PREDICTION: line was found, extract from natural-language prose
  if (predictedTempC === null) {
    const prosePatterns: RegExp[] = [
      // e.g. "the predicted temperature for the next day (2026-12-31) is 15.22°C"
      /predicted\s+temperature[^.\n]*?\b(?:is|was|will\s+be|of|:)\s*~?\s*(-?\d+(?:\.\d+)?)\s*°?\s*[Cc]\b/i,
      // e.g. "predicted temperature ... is 15.22 degrees"
      /predicted\s+temperature[^.\n]*?\b(?:is|was|will\s+be|of|:)\s*~?\s*(-?\d+(?:\.\d+)?)\s*(?:°|degrees?\s*(?:celsius|c)?)/i,
      // e.g. "forecast(?:ed)? temperature ... is 24.5°C"
      /forecast(?:ed)?\s+temperature[^.\n]*?\b(?:is|was|will\s+be|of|:)\s*~?\s*(-?\d+(?:\.\d+)?)\s*°?\s*[Cc]\b/i,
      // e.g. "next[\s-]day(?:'s)?\s+temperature[^.\n]*?(?:is|will be)\s*15.22°C"
      /next[\s-]day(?:'s)?\s+temperature[^.\n]*?\b(?:is|will\s+be|of|:)\s*~?\s*(-?\d+(?:\.\d+)?)\s*°?\s*[Cc]\b/i,
      // e.g. "temperature is predicted to be 15.22°C"
      /temperature\s+is\s+(?:predicted|expected|estimated)\s+(?:to\s+be|at)\s*~?\s*(-?\d+(?:\.\d+)?)\s*°?\s*[Cc]\b/i,
      // e.g. "predicted:\s*15.22°C" or "prediction:\s*15.22°C" anywhere
      /\bpredict(?:ed|ion)\s*:\s*~?\s*(-?\d+(?:\.\d+)?)\s*°?\s*[Cc]\b/i,
      // Fallback: any single explicit °C temperature paired with "predict" in the same sentence
      /(?=[^.\n]*\bpredict)[^.\n]*?(-?\d+(?:\.\d+)?)\s*°\s*[Cc]\b/i,
    ];

    for (const pattern of prosePatterns) {
      const match = normalized.match(pattern);
      if (match) {
        const parsed = Number.parseFloat(match[1]);
        if (Number.isFinite(parsed) && parsed >= -60 && parsed <= 70) {
          predictedTempC = parsed;
          break;
        }
      }
    }
  }

  const message = removedPredictionLine
    ? remainingLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
    : normalized;

  return { predictedTempC, message, emailedTo, savedToDocument };
}

/**
 * Safe UUID generator using crypto.randomUUID() for each prediction request.
 */
export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/* Local storage keys & helpers */
const STORAGE_HISTORY_KEY = 'mausam_ai_recent_predictions_v1';
const STORAGE_DARK_KEY = 'mausam_ai_dark_mode_v1';
const STORAGE_UNIT_KEY = 'mausam_ai_temp_unit_v1';

export function loadHistory(): PredictionResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: PredictionResult[]): void {
  try {
    window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDarkMode(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_DARK_KEY);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

export function saveDarkMode(isDark: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_DARK_KEY, String(isDark));
  } catch {
    // Ignore
  }
}

export function loadTempUnit(): TempUnit {
  try {
    const raw = window.localStorage.getItem(STORAGE_UNIT_KEY);
    return raw === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

export function saveTempUnit(unit: TempUnit): void {
  try {
    window.localStorage.setItem(STORAGE_UNIT_KEY, unit);
  } catch {
    // Ignore
  }
}
