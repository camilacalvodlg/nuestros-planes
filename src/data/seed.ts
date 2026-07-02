import { db } from '../db/db';
import { SEED_PLANS } from './seedPlans';
import { generateIdeas, todaySeed } from './ideaGenerator';

/**
 * Siembra inicial (solo la primera vez) y frescura diaria:
 * cada día nuevo se generan 3 ideas nuevas para que siempre
 * haya algo por descubrir al abrir la app.
 *
 * Todo dentro de UNA transacción: Dexie serializa transacciones rw
 * sobre las mismas tablas, así que ejecuciones concurrentes
 * (StrictMode, dos pestañas) no pueden duplicar la siembra.
 */
export async function ensureSeeded(): Promise<void> {
  await db.transaction('rw', db.plans, db.meta, async () => {
    const seeded = await db.meta.get('seeded-v1');
    if (!seeded) {
      const now = Date.now();
      await db.plans.bulkAdd(
        SEED_PLANS.map((p, i) => ({ ...p, createdAt: now - (SEED_PLANS.length - i) * 60_000, updatedAt: now })),
      );
      await db.meta.put({ key: 'seeded-v1', value: 'true' });
    }

    const today = String(todaySeed());
    const lastFresh = await db.meta.get('fresh-ideas-day');
    if (lastFresh?.value !== today) {
      const names = (await db.plans.toArray()).map((p) => p.name);
      const ideas = generateIdeas(names, 3, todaySeed());
      const now = Date.now();
      await db.plans.bulkAdd(ideas.map((p) => ({ ...p, createdAt: now, updatedAt: now })));
      await db.meta.put({ key: 'fresh-ideas-day', value: today });
    }

    // Limpieza defensiva: elimina duplicados de planes precargados/generados
    // (mismo nombre) que sigan intactos, conservando el más antiguo.
    const all = await db.plans.toArray();
    const seen = new Set<string>();
    const dupes: number[] = [];
    for (const p of [...all].sort((a, b) => a.id! - b.id!)) {
      const key = p.name.trim().toLowerCase();
      const untouched = (p.seeded || p.generated) && p.status === 'pendiente' && !p.favorite;
      if (seen.has(key) && untouched) {
        dupes.push(p.id!);
      } else {
        seen.add(key);
      }
    }
    if (dupes.length > 0) await db.plans.bulkDelete(dupes);
  });
}
