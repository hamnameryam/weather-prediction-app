export type WeatherTheme = 'rainy' | 'hot' | 'cold' | 'pleasant';

export type TempUnit = 'C' | 'F';

export interface City {
  name: string;
  lat: number;
  lon: number;
  region: string;
}

export interface ForecastDay {
  date: string; // YYYY-MM-DD
  maxTempC: number;
  minTempC: number;
  rainSumMm: number;
  solarRadiationMJ: number;
  rainProbability: number; // 0-100
}

export interface PredictionFormData {
  name: string;
  email: string;
  city: string;
  date: string; // YYYY-MM-DD
  maxTemp: string;
  minTemp: string;
  rain: string;
  solar: string;
}

export interface FormErrors {
  name?: string;
  email?: string;
  city?: string;
  date?: string;
  maxTemp?: string;
  minTemp?: string;
  rain?: string;
  solar?: string;
}

export interface PredictionResult {
  id: string;
  sessionId: string;
  createdAt: string; // ISO string
  city: string;
  inputDate: string; // YYYY-MM-DD
  targetDate: string; // YYYY-MM-DD (day after inputDate)
  name: string;
  email: string;
  inputs: {
    maxTempC: number;
    minTempC: number;
    rainMm: number;
    solarMJ: number;
  };
  predictedTempC: number | null;
  message: string; // Remaining text without PREDICTION line, or full text if no line found
  rawOutput: string;
  emailedTo?: string | null;
  savedToDocument?: boolean;
  rainProbability: number | null; // null if outside forecast
  theme: WeatherTheme;
}

export interface ClothingTip {
  title: string;
  summary: string;
  umbrellaNote: string;
  items: string[];
}
