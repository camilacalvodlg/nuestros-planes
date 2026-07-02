export type Cost = 1 | 2 | 3; // $ / $$ / $$$
export type Energy = 'baja' | 'media' | 'alta';
export type PlanStatus = 'pendiente' | 'agendado' | 'realizado';
export type Setting = 'casa' | 'exterior' | 'mixto';

export type CategoryId =
  | 'casa' | 'comida' | 'cafe' | 'postres' | 'naturaleza' | 'deporte'
  | 'peliculas' | 'series' | 'anime' | 'videojuegos' | 'playstation'
  | 'restaurantes' | 'escapadas' | 'viajes' | 'rapidos' | 'noche'
  | 'baratos' | 'premium' | 'nuevos' | 'experiencias';

export interface Category {
  id: CategoryId;
  name: string;
  emoji: string;
}

export type MoodId =
  | 'pereza' | 'romantico' | 'hambre' | 'movernos' | 'divertirnos'
  | 'videojuegos' | 'lluvia' | 'buenclima' | 'manejar' | 'naturaleza';

export interface Mood {
  id: MoodId;
  label: string;
  emoji: string;
}

export interface Plan {
  id?: number;
  emoji: string;
  name: string;
  description: string;
  location: string;
  durationMin: number;      // tiempo estimado en minutos
  cost: Cost;
  energy: Energy;
  setting: Setting;
  goodForRain: boolean;
  categories: CategoryId[];
  tags: string[];
  moods: MoodId[];
  status: PlanStatus;
  favorite: boolean;
  scheduledDate?: string;    // ISO date si está agendado
  completedDate?: string;    // ISO date si fue realizado
  rating?: number;           // 1–5
  notes?: string;
  memoryComment?: string;
  createdAt: number;
  updatedAt: number;
  seeded?: boolean;          // vino precargado
  generated?: boolean;       // creado por el generador de ideas
}

export interface Photo {
  id?: number;
  planId?: number;
  tripId?: number;
  blob: Blob;
  createdAt: number;
}

export type TripStatus = 'soñando' | 'planeando' | 'reservado' | 'realizado';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Trip {
  id?: number;
  emoji: string;
  destination: string;
  budget?: string;
  tentativeDate?: string;
  notes?: string;
  checklist: ChecklistItem[];
  status: TripStatus;
  createdAt: number;
  updatedAt: number;
}

export interface AppMeta {
  key: string;
  value: string;
}
