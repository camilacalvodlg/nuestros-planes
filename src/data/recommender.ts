import type { Plan, MoodId } from '../types';

/**
 * Recomendador: dado el estado de ánimo (0..n moods seleccionados),
 * puntúa los planes pendientes y devuelve UNO solo.
 * Ligera aleatoriedad entre los mejores para que no recomiende
 * siempre lo mismo, sin dejar de ser relevante.
 */
export function recommend(plans: Plan[], moods: MoodId[], excludeIds: number[] = []): Plan | null {
  const pool = plans.filter(
    (p) => p.status !== 'realizado' && !excludeIds.includes(p.id!),
  );
  if (pool.length === 0) return null;

  const scored = pool.map((p) => {
    let score = Math.random() * 0.5; // desempate
    for (const m of moods) {
      if (p.moods.includes(m)) score += 3;
    }
    // Coherencia clima
    if (moods.includes('lluvia') && !p.goodForRain) score -= 5;
    if (moods.includes('buenclima') && p.setting === 'casa') score -= 1.5;
    if (moods.includes('pereza') && p.energy === 'alta') score -= 3;
    if (moods.includes('movernos') && p.energy === 'baja') score -= 2;
    if (p.favorite) score += 0.75;
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.min(3, scored.length));
  return top[Math.floor(Math.random() * top.length)].p;
}
