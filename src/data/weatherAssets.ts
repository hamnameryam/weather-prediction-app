export interface CityLandmarkAsset {
  city: string;
  landmarkName: string;
  src: string | null;
  alt: string;
  fallbackGradient: string;
}

export const CITY_LANDMARKS: Record<string, CityLandmarkAsset> = {
  Islamabad: {
    city: 'Islamabad',
    landmarkName: 'Faisal Mosque',
    src: '/src/assets/images/city_islamabad_faisal_1798632084625.jpg',
    alt: 'Faisal Mosque in Islamabad, Pakistan framed against the Margalla Hills at sunset',
    fallbackGradient: 'linear-gradient(135deg, #047857 0%, #d97706 100%)',
  },
  Lahore: {
    city: 'Lahore',
    landmarkName: 'Badshahi Mosque',
    src: '/src/assets/images/pakistan_landmark_banner_1798631119307.jpg',
    alt: 'Badshahi Mosque courtyard domes and marigold gardens in Lahore, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #c2410c 0%, #047857 100%)',
  },
  Karachi: {
    city: 'Karachi',
    landmarkName: 'Mazar-e-Quaid',
    src: '/src/assets/images/city_karachi_mazar_1798632084680.jpg',
    alt: 'Mazar-e-Quaid white marble mausoleum and gardens in Karachi, Pakistan at golden hour',
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #d97706 100%)',
  },
  Faisalabad: {
    city: 'Faisalabad',
    landmarkName: 'Ghanta Ghar Clock Tower',
    src: '/src/assets/images/city_faisalabad_clocktower_1798632086464.jpg',
    alt: 'Historic red sandstone Ghanta Ghar Clock Tower in Faisalabad, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #b45309 0%, #be123c 100%)',
  },
  Quetta: {
    city: 'Quetta',
    landmarkName: 'Hanna Lake',
    src: '/src/assets/images/city_quetta_hanna_1798632085502.jpg',
    alt: 'Turquoise Hanna Lake framed by rugged mountains near Quetta, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #b45309 100%)',
  },
  Gwadar: {
    city: 'Gwadar',
    landmarkName: 'Hammerhead Peninsula',
    src: '/src/assets/images/city_gwadar_coast_1798632085979.jpg',
    alt: 'Gwadar Hammerhead coastal peninsula and cliffs in Balochistan, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #0d9488 0%, #d97706 100%)',
  },
  Gilgit: {
    city: 'Gilgit',
    landmarkName: 'Rakaposhi Valley',
    src: '/src/assets/images/city_gilgit_valley_1798632086510.jpg',
    alt: 'Gilgit mountain valley with Rakaposhi peaks, orchards, and glacial river',
    fallbackGradient: 'linear-gradient(135deg, #047857 0%, #7e22ce 100%)',
  },
  Multan: {
    city: 'Multan',
    landmarkName: 'Historic Domes & Dunes',
    src: '/src/assets/images/weather_hot_pakistan_1798631118804.jpg',
    alt: 'Historic sandstone domes glowing at sunset near Multan, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #ea580c 0%, #be123c 100%)',
  },
  Skardu: {
    city: 'Skardu',
    landmarkName: 'Karakoram Peaks',
    src: '/src/assets/images/weather_cold_pakistan_1798631119851.jpg',
    alt: 'Rose-pink sunrise alpenglow over snowy Karakoram peaks in Skardu, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #be185d 0%, #7e22ce 100%)',
  },
  Abbottabad: {
    city: 'Abbottabad',
    landmarkName: 'Pine Valleys',
    src: '/src/assets/images/weather_rainy_pakistan_1798631117787.jpg',
    alt: 'Misty emerald pine valleys and hills around Abbottabad, Pakistan',
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #6d28d9 100%)',
  },
  Bahawalpur: {
    city: 'Bahawalpur',
    landmarkName: 'Cholistan & Noor Mahal',
    src: null,
    alt: 'Bahawalpur city card',
    fallbackGradient: 'linear-gradient(135deg, #c2410c 0%, #d97706 55%, #7c2d12 100%)',
  },
  Hyderabad: {
    city: 'Hyderabad',
    landmarkName: 'Pakka Qila & Indus Plains',
    src: null,
    alt: 'Hyderabad city card',
    fallbackGradient: 'linear-gradient(135deg, #0f766e 0%, #047857 55%, #b45309 100%)',
  },
  Rawalpindi: {
    city: 'Rawalpindi',
    landmarkName: 'Potohar Plateau',
    src: null,
    alt: 'Rawalpindi city card',
    fallbackGradient: 'linear-gradient(135deg, #047857 0%, #0f766e 55%, #d97706 100%)',
  },
  Sialkot: {
    city: 'Sialkot',
    landmarkName: 'Iqbal Manzil & Chenab Plains',
    src: null,
    alt: 'Sialkot city card',
    fallbackGradient: 'linear-gradient(135deg, #065f46 0%, #0d9488 55%, #ca8a04 100%)',
  },
  Sukkur: {
    city: 'Sukkur',
    landmarkName: 'Lansdowne Bridge & Indus',
    src: null,
    alt: 'Sukkur city card',
    fallbackGradient: 'linear-gradient(135deg, #be123c 0%, #c2410c 55%, #d97706 100%)',
  },
};

export function getCityLandmark(cityName: string): CityLandmarkAsset {
  return (
    CITY_LANDMARKS[cityName] ?? {
      city: cityName,
      landmarkName: 'Pakistan',
      src: null,
      alt: `${cityName} weather`,
      fallbackGradient: 'linear-gradient(135deg, #047857 0%, #d97706 100%)',
    }
  );
}

/** Cities with dedicated generated landmark photos for the visual showcase gallery */
export const FEATURED_CITY_LANDMARKS: CityLandmarkAsset[] = [
  CITY_LANDMARKS.Islamabad,
  CITY_LANDMARKS.Lahore,
  CITY_LANDMARKS.Karachi,
  CITY_LANDMARKS.Skardu,
  CITY_LANDMARKS.Faisalabad,
  CITY_LANDMARKS.Quetta,
  CITY_LANDMARKS.Gwadar,
  CITY_LANDMARKS.Gilgit,
  CITY_LANDMARKS.Multan,
  CITY_LANDMARKS.Abbottabad,
];
