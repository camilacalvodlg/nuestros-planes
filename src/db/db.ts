import Dexie, { type Table } from 'dexie';
import type { Plan, Photo, Trip, AppMeta } from '../types';

/**
 * Base de datos local (IndexedDB via Dexie).
 * La capa de repositorio (repo.ts) es la única que habla con la BD,
 * de modo que una futura sincronización en la nube solo requiere
 * cambiar esa capa, no la aplicación.
 */
class PlanDB extends Dexie {
  plans!: Table<Plan, number>;
  photos!: Table<Photo, number>;
  trips!: Table<Trip, number>;
  meta!: Table<AppMeta, string>;

  constructor() {
    super('nuestros-planes');
    this.version(1).stores({
      plans: '++id, status, favorite, cost, energy, setting, createdAt, completedDate, *categories, *moods',
      photos: '++id, planId, tripId, createdAt',
      trips: '++id, status, createdAt',
      meta: 'key',
    });
  }
}

export const db = new PlanDB();
