import type { Category, Mood, Cost, Energy } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'casa', name: 'Casa', emoji: '🏠' },
  { id: 'comida', name: 'Comida', emoji: '🍜' },
  { id: 'cafe', name: 'Café', emoji: '☕' },
  { id: 'postres', name: 'Postres', emoji: '🍰' },
  { id: 'naturaleza', name: 'Naturaleza', emoji: '🌿' },
  { id: 'deporte', name: 'Deporte', emoji: '🏀' },
  { id: 'peliculas', name: 'Películas', emoji: '🎬' },
  { id: 'series', name: 'Series', emoji: '📺' },
  { id: 'anime', name: 'Anime', emoji: '🍥' },
  { id: 'videojuegos', name: 'Videojuegos', emoji: '🎮' },
  { id: 'playstation', name: 'PlayStation', emoji: '🕹️' },
  { id: 'restaurantes', name: 'Restaurantes', emoji: '🍽️' },
  { id: 'escapadas', name: 'Escapadas', emoji: '🏝️' },
  { id: 'viajes', name: 'Viajes', emoji: '✈️' },
  { id: 'rapidos', name: 'Planes rápidos', emoji: '⚡' },
  { id: 'noche', name: 'Planes de noche', emoji: '🌙' },
  { id: 'baratos', name: 'Planes baratos', emoji: '🪙' },
  { id: 'premium', name: 'Planes premium', emoji: '💎' },
  { id: 'nuevos', name: 'Nuevos lugares', emoji: '📍' },
  { id: 'experiencias', name: 'Experiencias', emoji: '🎈' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const MOODS: Mood[] = [
  { id: 'pereza', label: 'Tenemos pereza', emoji: '😴' },
  { id: 'romantico', label: 'Queremos algo romántico', emoji: '💕' },
  { id: 'hambre', label: 'Tenemos hambre', emoji: '🍜' },
  { id: 'movernos', label: 'Queremos movernos', emoji: '🏀' },
  { id: 'divertirnos', label: 'Queremos divertirnos', emoji: '😂' },
  { id: 'videojuegos', label: 'Queremos jugar videojuegos', emoji: '🎮' },
  { id: 'lluvia', label: 'Está lloviendo', emoji: '🌧️' },
  { id: 'buenclima', label: 'Hace buen clima', emoji: '☀️' },
  { id: 'manejar', label: 'Queremos salir a manejar', emoji: '🚗' },
  { id: 'naturaleza', label: 'Queremos naturaleza', emoji: '🌴' },
];

export const MOOD_MAP = Object.fromEntries(MOODS.map((m) => [m.id, m]));

export function costLabel(cost: Cost): string {
  return '$'.repeat(cost);
}

export function costName(cost: Cost): string {
  return cost === 1 ? 'Económico' : cost === 2 ? 'Costo medio' : 'Premium';
}

export function energyLabel(energy: Energy): string {
  return energy === 'baja' ? 'Energía baja' : energy === 'media' ? 'Energía media' : 'Energía alta';
}

export function durationLabel(min: number): string {
  if (min < 60) return `${min} min`;
  if (min < 120) return '1–2 horas';
  if (min <= 180) return '2–3 horas';
  if (min <= 300) return 'Toda la tarde';
  return 'Todo el día';
}

/** Fecha de hoy en formato ISO (YYYY-MM-DD) usando la zona horaria local, no UTC. */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' });
}
