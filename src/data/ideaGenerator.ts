import type { Plan, CategoryId, MoodId, Cost, Energy, Setting } from '../types';

/**
 * Generador inteligente de ideas.
 * Combina actividades + complementos de forma coherente (comparten contexto),
 * evitando duplicados contra los planes existentes. Determinista por día:
 * la "sugerencia del día" es estable durante el día y cambia mañana.
 */

interface Piece {
  emoji: string;
  label: string;
  context: ('casa' | 'salir' | 'noche' | 'activo' | 'chill')[];
  categories: CategoryId[];
  moods: MoodId[];
  cost: Cost;
  energy: Energy;
  setting: Setting;
  rain: boolean;
}

const ACTIVITIES: Piece[] = [
  { emoji: '🎬', label: 'Película en casa', context: ['casa', 'chill', 'noche'], categories: ['casa', 'peliculas'], moods: ['pereza', 'lluvia'], cost: 1, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '📺', label: 'Maratón de serie', context: ['casa', 'chill'], categories: ['casa', 'series'], moods: ['pereza', 'lluvia'], cost: 1, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '🍥', label: 'Capítulos de anime', context: ['casa', 'chill', 'noche'], categories: ['casa', 'anime'], moods: ['pereza', 'lluvia'], cost: 1, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '🎮', label: 'Videojuegos', context: ['casa', 'chill', 'noche'], categories: ['casa', 'videojuegos'], moods: ['videojuegos', 'lluvia'], cost: 1, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '🕹️', label: 'Torneo en PlayStation', context: ['casa', 'noche'], categories: ['casa', 'playstation', 'videojuegos'], moods: ['videojuegos', 'divertirnos'], cost: 1, energy: 'media', setting: 'casa', rain: true },
  { emoji: '👩‍🍳', label: 'Cocinar una receta nueva', context: ['casa', 'chill'], categories: ['casa', 'comida'], moods: ['hambre', 'romantico'], cost: 2, energy: 'media', setting: 'casa', rain: true },
  { emoji: '🎲', label: 'Juegos de mesa', context: ['casa', 'noche'], categories: ['casa', 'experiencias'], moods: ['divertirnos', 'lluvia'], cost: 1, energy: 'media', setting: 'casa', rain: true },
  { emoji: '🏀', label: 'Básquet', context: ['salir', 'activo'], categories: ['deporte'], moods: ['movernos', 'buenclima'], cost: 1, energy: 'alta', setting: 'exterior', rain: false },
  { emoji: '🚲', label: 'Bici en la Cinta', context: ['salir', 'activo'], categories: ['deporte', 'naturaleza'], moods: ['movernos', 'buenclima'], cost: 1, energy: 'alta', setting: 'exterior', rain: false },
  { emoji: '🥾', label: 'Caminata en el Metropolitano', context: ['salir', 'activo'], categories: ['naturaleza', 'deporte'], moods: ['naturaleza', 'movernos'], cost: 1, energy: 'alta', setting: 'exterior', rain: false },
  { emoji: '🏛️', label: 'Caminar por el Casco', context: ['salir', 'chill'], categories: ['experiencias'], moods: ['romantico', 'buenclima'], cost: 1, energy: 'media', setting: 'exterior', rain: false },
  { emoji: '🎨', label: 'Museo', context: ['salir', 'chill'], categories: ['experiencias', 'nuevos'], moods: ['lluvia', 'romantico'], cost: 2, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '📚', label: 'Librería', context: ['salir', 'chill'], categories: ['experiencias', 'cafe'], moods: ['pereza', 'lluvia'], cost: 1, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '🛍️', label: 'Mercado gourmet', context: ['salir', 'chill'], categories: ['comida', 'experiencias'], moods: ['hambre'], cost: 2, energy: 'media', setting: 'exterior', rain: true },
  { emoji: '🕹️', label: 'Arcade', context: ['salir', 'noche'], categories: ['videojuegos', 'experiencias'], moods: ['divertirnos', 'videojuegos'], cost: 2, energy: 'media', setting: 'exterior', rain: true },
  { emoji: '🎳', label: 'Bolos', context: ['salir', 'noche'], categories: ['experiencias', 'noche'], moods: ['divertirnos'], cost: 2, energy: 'media', setting: 'exterior', rain: true },
  { emoji: '🌅', label: 'Atardecer en Amador', context: ['salir', 'chill'], categories: ['naturaleza'], moods: ['romantico', 'naturaleza', 'buenclima'], cost: 1, energy: 'media', setting: 'exterior', rain: false },
  { emoji: '🚗', label: 'Ruta en carro', context: ['salir', 'chill'], categories: ['escapadas', 'experiencias'], moods: ['manejar'], cost: 1, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '🏓', label: 'Pádel', context: ['salir', 'activo'], categories: ['deporte', 'premium'], moods: ['movernos', 'buenclima'], cost: 3, energy: 'alta', setting: 'exterior', rain: false },
  { emoji: '🧺', label: 'Picnic en el parque', context: ['salir', 'chill'], categories: ['naturaleza', 'comida'], moods: ['naturaleza', 'buenclima', 'romantico'], cost: 1, energy: 'baja', setting: 'exterior', rain: false },
];

const COMPANIONS: Piece[] = [
  { emoji: '🍣', label: 'pedir sushi', context: ['casa', 'noche'], categories: ['comida'], moods: ['hambre'], cost: 2, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '🍕', label: 'pizza', context: ['casa', 'salir', 'noche'], categories: ['comida'], moods: ['hambre'], cost: 2, energy: 'baja', setting: 'mixto', rain: true },
  { emoji: '🍜', label: 'ramen', context: ['casa', 'salir', 'noche'], categories: ['comida'], moods: ['hambre'], cost: 2, energy: 'baja', setting: 'mixto', rain: true },
  { emoji: '🍨', label: 'helado', context: ['salir', 'chill'], categories: ['postres'], moods: ['buenclima'], cost: 1, energy: 'baja', setting: 'exterior', rain: false },
  { emoji: '☕', label: 'café', context: ['salir', 'chill', 'casa'], categories: ['cafe'], moods: ['pereza', 'lluvia'], cost: 1, energy: 'baja', setting: 'mixto', rain: true },
  { emoji: '🧋', label: 'bubble tea', context: ['salir', 'noche'], categories: ['postres'], moods: ['divertirnos'], cost: 1, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '🥞', label: 'brunch', context: ['salir', 'activo', 'chill'], categories: ['comida', 'restaurantes'], moods: ['hambre'], cost: 2, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '🍰', label: 'un postre nuevo', context: ['salir', 'noche', 'chill'], categories: ['postres', 'nuevos'], moods: ['hambre', 'romantico'], cost: 1, energy: 'baja', setting: 'exterior', rain: true },
  { emoji: '🍔', label: 'hamburguesas', context: ['salir', 'noche'], categories: ['comida'], moods: ['hambre', 'divertirnos'], cost: 2, energy: 'baja', setting: 'mixto', rain: true },
  { emoji: '🥤', label: 'smoothies', context: ['salir', 'activo'], categories: ['comida'], moods: ['movernos', 'buenclima'], cost: 1, energy: 'baja', setting: 'exterior', rain: false },
  { emoji: '🍿', label: 'palomitas y manta', context: ['casa', 'noche', 'chill'], categories: ['casa'], moods: ['pereza', 'lluvia', 'romantico'], cost: 1, energy: 'baja', setting: 'casa', rain: true },
  { emoji: '🍪', label: 'hornear algo dulce', context: ['casa', 'chill'], categories: ['postres', 'casa'], moods: ['pereza', 'romantico', 'lluvia'], cost: 1, energy: 'media', setting: 'casa', rain: true },
];

// PRNG determinista (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dedupe<T>(arr: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>();
  return arr.filter((x) => {
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function combine(a: Piece, b: Piece): Omit<Plan, 'id' | 'createdAt' | 'updatedAt'> {
  const cost = Math.max(a.cost, b.cost) as Cost;
  const energy = a.energy === 'alta' || b.energy === 'alta' ? 'alta' : a.energy === 'media' || b.energy === 'media' ? 'media' : 'baja';
  const setting: Setting = a.setting === b.setting ? a.setting : 'mixto';
  return {
    emoji: a.emoji,
    name: `${a.label} + ${b.label}`,
    description: 'Idea generada para ustedes. Denle una oportunidad ✨',
    location: setting === 'casa' ? 'En casa' : 'Por definir',
    durationMin: energy === 'alta' ? 180 : 150,
    cost,
    energy,
    setting,
    goodForRain: a.rain && b.rain,
    categories: dedupe([...a.categories, ...b.categories], (c) => c),
    tags: ['idea generada'],
    moods: dedupe([...a.moods, ...b.moods], (m) => m),
    status: 'pendiente',
    favorite: false,
    generated: true,
  };
}

function compatible(a: Piece, b: Piece): boolean {
  return a.context.some((c) => b.context.includes(c));
}

/** Genera hasta `count` ideas nuevas que no colisionen con nombres existentes. */
export function generateIdeas(existingNames: string[], count: number, seed = Date.now()): Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>[] {
  const rand = rng(seed);
  const existing = new Set(existingNames.map((n) => n.toLowerCase()));
  const out: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>[] = [];
  let guard = 0;
  while (out.length < count && guard < 300) {
    guard++;
    const a = ACTIVITIES[Math.floor(rand() * ACTIVITIES.length)];
    const b = COMPANIONS[Math.floor(rand() * COMPANIONS.length)];
    if (!compatible(a, b)) continue;
    const idea = combine(a, b);
    const key = idea.name.toLowerCase();
    if (existing.has(key)) continue;
    existing.add(key);
    out.push(idea);
  }
  return out;
}

/** Semilla estable para "hoy" — la sugerencia del día no cambia hasta mañana. */
export function todaySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
