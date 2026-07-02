import { db } from './db';
import { todayISO } from '../data/constants';
import type { Plan, Photo, Trip } from '../types';

const now = () => Date.now();

// ---------- Planes ----------

export async function addPlan(plan: Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  return db.plans.add({ ...plan, createdAt: now(), updatedAt: now() });
}

export async function quickAddPlan(name: string): Promise<number> {
  return addPlan({
    emoji: '✨',
    name,
    description: '',
    location: '',
    durationMin: 120,
    cost: 1,
    energy: 'media',
    setting: 'mixto',
    goodForRain: true,
    categories: [],
    tags: [],
    moods: [],
    status: 'pendiente',
    favorite: false,
  });
}

export async function updatePlan(id: number, changes: Partial<Plan>): Promise<void> {
  await db.plans.update(id, { ...changes, updatedAt: now() });
}

export async function deletePlan(id: number): Promise<void> {
  await db.transaction('rw', db.plans, db.photos, async () => {
    await db.photos.where('planId').equals(id).delete();
    await db.plans.delete(id);
  });
}

export async function toggleFavorite(plan: Plan): Promise<void> {
  await updatePlan(plan.id!, { favorite: !plan.favorite });
}

export async function completePlan(
  id: number,
  data: { rating?: number; memoryComment?: string; completedDate?: string },
): Promise<void> {
  await updatePlan(id, {
    status: 'realizado',
    completedDate: data.completedDate ?? todayISO(),
    rating: data.rating,
    memoryComment: data.memoryComment,
  });
}

// ---------- Fotos ----------

export async function addPhoto(photo: Omit<Photo, 'id' | 'createdAt'>): Promise<number> {
  return db.photos.add({ ...photo, createdAt: now() });
}

export async function deletePhoto(id: number): Promise<void> {
  await db.photos.delete(id);
}

// ---------- Viajes ----------

export async function addTrip(trip: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
  return db.trips.add({ ...trip, createdAt: now(), updatedAt: now() });
}

export async function updateTrip(id: number, changes: Partial<Trip>): Promise<void> {
  await db.trips.update(id, { ...changes, updatedAt: now() });
}

export async function deleteTrip(id: number): Promise<void> {
  await db.transaction('rw', db.trips, db.photos, async () => {
    await db.photos.where('tripId').equals(id).delete();
    await db.trips.delete(id);
  });
}

// ---------- Meta ----------

export async function getMeta(key: string): Promise<string | undefined> {
  const row = await db.meta.get(key);
  return row?.value;
}

export async function setMeta(key: string, value: string): Promise<void> {
  await db.meta.put({ key, value });
}
