import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useNav } from '../nav/Navigation';

export function StatsScreen() {
  const { pop } = useNav();
  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];
  const trips = useLiveQuery(() => db.trips.toArray(), []) ?? [];

  const stats = useMemo(() => {
    const done = plans.filter((p) => p.status === 'realizado');
    const has = (cats: string[]) => (p: (typeof done)[number]) => p.categories.some((c) => cats.includes(c));

    const byMonth = new Map<string, number>();
    for (const p of done) {
      if (!p.completedDate) continue;
      const key = p.completedDate.slice(0, 7);
      byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
    }
    let topMonth: string | null = null;
    let topCount = 0;
    for (const [k, v] of byMonth) {
      if (v > topCount) { topMonth = k; topCount = v; }
    }
    const topMonthLabel = topMonth
      ? new Date(topMonth + '-15T12:00:00').toLocaleDateString('es-PA', { month: 'long', year: 'numeric' })
      : '—';

    const restaurants = done.filter(has(['restaurantes'])).length;
    const cafes = done.filter(has(['cafe'])).length;
    const movies = done.filter(has(['peliculas'])).length;
    const beaches = done.filter((p) =>
      p.tags.some((t) => t.toLowerCase().includes('playa')) ||
      p.name.toLowerCase().includes('playa') ||
      has(['escapadas'])(p),
    ).length;
    const tripsDone = trips.filter((t) => t.status === 'realizado').length;
    const pct = plans.length ? Math.round((done.length / plans.length) * 100) : 0;

    return { done: done.length, restaurants, cafes, movies, beaches, tripsDone, topMonthLabel, topCount, pct };
  }, [plans, trips]);

  const CARDS = [
    { emoji: '📋', value: stats.done, label: 'Planes realizados' },
    { emoji: '🍽️', value: stats.restaurants, label: 'Restaurantes nuevos' },
    { emoji: '☕', value: stats.cafes, label: 'Cafeterías nuevas' },
    { emoji: '🎬', value: stats.movies, label: 'Películas vistas' },
    { emoji: '🏖️', value: stats.beaches, label: 'Playas y escapadas' },
    { emoji: '✈️', value: stats.tripsDone, label: 'Viajes realizados' },
  ];

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>Estadísticas</h1>
          <div className="nav-spacer" />
        </div>

        <div className="stat-grid">
          {CARDS.map((c, i) => (
            <div key={c.label} className="stat-card rise-in" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="stat-emoji">{c.emoji}</div>
              <div className="stat-value">{c.value}</div>
              <div className="stat-label">{c.label}</div>
            </div>
          ))}
        </div>

        <div className="stat-card rise-in" style={{ marginTop: 12, animationDelay: '0.4s' }}>
          <div className="stat-emoji">🏆</div>
          <div style={{ fontSize: 18, fontWeight: 750, marginTop: 8, textTransform: 'capitalize' }}>
            {stats.topMonthLabel}
          </div>
          <div className="stat-label">
            {stats.topCount > 0 ? `Su mejor mes, con ${stats.topCount} ${stats.topCount === 1 ? 'plan' : 'planes'}` : 'Aún no hay un mes estrella'}
          </div>
        </div>

        <div className="stat-card rise-in" style={{ marginTop: 12, animationDelay: '0.48s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div className="stat-label" style={{ marginTop: 0 }}>Porcentaje de planes completados</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>{stats.pct}%</div>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${stats.pct}%`, transition: 'width 0.8s ease-out' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
