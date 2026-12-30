import type { ForecastDay } from '../types/weather';

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';
const PREDICTION_WEBHOOK_URL =
  'https://hamnameryem.app.n8n.cloud/webhook/9056055e-1069-4112-92f6-3480fd643379';

export const PREDICTION_TIMEOUT_MS = 90_000;

interface OpenMeteoResponse {
  daily?: {
    time?: string[];
    temperature_2m_max?: (number | null)[];
    temperature_2m_min?: (number | null)[];
    rain_sum?: (number | null)[];
    shortwave_radiation_sum?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
  };
}

/**
 * Fetches 7-day daily forecast from Open-Meteo in Asia/Karachi timezone.
 * Index 0 is today, index 1 is tomorrow.
 */
export async function fetchOpenMeteoForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<ForecastDay[]> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily:
      'temperature_2m_max,temperature_2m_min,rain_sum,shortwave_radiation_sum,precipitation_probability_max',
    timezone: 'Asia/Karachi',
    forecast_days: '7',
  });

  const response = await fetch(`${OPEN_METEO_BASE}?${params.toString()}`, {
    method: 'GET',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with status ${response.status}.`);
  }

  const data: OpenMeteoResponse = await response.json();
  const daily = data.daily;

  if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
    throw new Error('Open-Meteo returned incomplete forecast data.');
  }

  return daily.time.map((date, idx) => ({
    date,
    maxTempC: Number((daily.temperature_2m_max?.[idx] ?? 0).toFixed(1)),
    minTempC: Number((daily.temperature_2m_min?.[idx] ?? 0).toFixed(1)),
    rainSumMm: Number((daily.rain_sum?.[idx] ?? 0).toFixed(1)),
    solarRadiationMJ: Number((daily.shortwave_radiation_sum?.[idx] ?? 0).toFixed(2)),
    rainProbability: Math.round(daily.precipitation_probability_max?.[idx] ?? 0),
  }));
}

export interface PredictionRequestPayload {
  sessionId: string;
  chatInput: string;
}

/**
 * Sends a single POST request to the n8n prediction webhook.
 * Strictly NO automatic retries (each request saves a record and sends an email).
 * Allows up to 90 seconds before aborting.
 */
export async function submitPredictionWebhook(
  payload: PredictionRequestPayload
): Promise<string> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), PREDICTION_TIMEOUT_MS);

  try {
    const response = await fetch(PREDICTION_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Our prediction service responded with an error (${response.status}). Please try again in a moment.`
      );
    }

    const rawText = await response.text();
    if (!rawText.trim()) {
      throw new Error('The prediction service returned an empty response.');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Received an unexpected response format from the prediction service.');
    }

    const extractOutput = (item: unknown): string | null => {
      if (item && typeof item === 'object' && 'output' in item) {
        const value = (item as { output?: unknown }).output;
        if (typeof value === 'string') return value;
      }
      return null;
    };

    if (Array.isArray(parsed)) {
      const firstOutput = parsed.map(extractOutput).find((v) => v !== null);
      if (firstOutput !== undefined && firstOutput !== null) {
        return firstOutput;
      }
    } else {
      const singleOutput = extractOutput(parsed);
      if (singleOutput !== null) {
        return singleOutput;
      }
    }

    throw new Error('The prediction response did not include an output message.');
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'The prediction took longer than 90 seconds and timed out. Please check your connection or try submitting again.'
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Could not reach the prediction service. Please check your internet connection and try again.'
      );
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Something went wrong while requesting your prediction.');
  } finally {
    window.clearTimeout(timeoutId);
  }
}
