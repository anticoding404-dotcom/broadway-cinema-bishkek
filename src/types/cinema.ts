export type Language = 'RU' | 'KG' | 'EN';

export type MovieStatus = 'now_showing' | 'coming_soon';

export interface Movie {
  id: string;
  title: string;
  titleRu: string;
  titleKg: string;
  genre: string[];
  durationMin: number;
  ageRating: '0+' | '6+' | '12+' | '16+' | '18+';
  rating: number;
  releaseDate: string;
  director: string;
  cast: string[];
  synopsis: string;
  synopsisRu: string;
  synopsisKg: string;
  posterUrl: string;
  backdropUrl: string;
  trailerYoutubeId: string;
  trailerMp4Url?: string;
  status: MovieStatus;
  featured?: boolean;
  popular?: boolean;
  recommended?: boolean;
}

export type SeatCategory = 'standard' | 'vip' | 'accessible';
export type SeatStatus = 'available' | 'occupied' | 'selected';

export interface SeatConfig {
  id: string; // e.g., "D-7"
  row: string; // e.g., "D"
  rowIndex: number; // 0-based from front
  number: number; // 1-based seat number
  colIndex: number; // grid column index including aisles
  category: SeatCategory;
  isAisleAfter?: boolean;
}

export interface CinemaHall {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  descriptionRu: string;
  descriptionKg: string;
  capacity: number;
  rows: number;
  seatsPerRow: number;
  rowSeatCounts?: number[]; // Optional per-row seat counts for realistic auditorium tapering
  vipRowsFromBack?: number;
  screenWidthMeters: number;
  screenHeightMeters: number;
  rowSpacingMeters: number;
  tierRiseMeters: number;
  basePriceKgs: number;
  vipPriceKgs: number;
  accentColor: string;
  features: string[];
  imageUrl: string;
  isDemoSpec: boolean;
}

export interface Session {
  id: string;
  movieId: string;
  hallId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  format: '2D' | '3D' | 'IMAX' | 'VIP' | 'Dolby Atmos';
  language: 'RU' | 'EN / Sub' | 'KG';
  priceStandard: number;
  priceVip: number;
  occupiedSeats: string[]; // seat IDs
}

export interface FoodItem {
  id: string;
  name: string;
  nameRu: string;
  nameKg: string;
  category: 'popcorn' | 'drinks' | 'snacks' | 'combos';
  description: string;
  priceKgs: number;
  size: string;
  imageUrl: string;
}

export interface FoodOrderItem {
  item: FoodItem;
  quantity: number;
}

export interface Booking {
  id: string;
  referenceCode: string;
  movieId: string;
  sessionId: string;
  hallId: string;
  date: string;
  time: string;
  seats: { id: string; row: string; number: number; category: SeatCategory; price: number }[];
  foodItems: { id: string; name: string; quantity: number; price: number }[];
  totalPriceKgs: number;
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  isDemo: true;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  savedMovieIds: string[];
  preferredLanguage: Language;
  isDemoAccount: boolean;
}
