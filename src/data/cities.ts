import type { City } from '../types/weather';

export const PAKISTAN_CITIES: City[] = [
  { name: 'Abbottabad', lat: 34.1688, lon: 73.2215, region: 'Khyber Pakhtunkhwa' },
  { name: 'Bahawalpur', lat: 29.3956, lon: 71.6836, region: 'Punjab' },
  { name: 'Faisalabad', lat: 31.4504, lon: 73.135, region: 'Punjab' },
  { name: 'Gilgit', lat: 35.9208, lon: 74.3089, region: 'Gilgit-Baltistan' },
  { name: 'Gwadar', lat: 25.1216, lon: 62.3254, region: 'Balochistan' },
  { name: 'Hyderabad', lat: 25.396, lon: 68.3578, region: 'Sindh' },
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479, region: 'Islamabad Capital Territory' },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011, region: 'Sindh' },
  { name: 'Lahore', lat: 31.5204, lon: 74.3587, region: 'Punjab' },
  { name: 'Multan', lat: 30.1575, lon: 71.5249, region: 'Punjab' },
  { name: 'Quetta', lat: 30.1798, lon: 66.975, region: 'Balochistan' },
  { name: 'Rawalpindi', lat: 33.5651, lon: 73.0169, region: 'Punjab' },
  { name: 'Sialkot', lat: 32.4945, lon: 74.5229, region: 'Punjab' },
  { name: 'Skardu', lat: 35.2971, lon: 75.6333, region: 'Gilgit-Baltistan' },
  { name: 'Sukkur', lat: 27.7052, lon: 68.8574, region: 'Sindh' },
];

export function findCityByName(name: string): City | undefined {
  return PAKISTAN_CITIES.find((c) => c.name === name);
}
