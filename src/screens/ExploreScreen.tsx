import { useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { CATEGORIES } from '../data/constants';
import { useNav } from '../nav/Navigation';
import { PlanRow, SectionHeader, EmptyState, PlanTile } from '../components/PlanBits';
import { Sheet } from '../components/Sheet';
import type { Plan, CategoryId, Cost } from '../types';

type DurationFilter = 'corto' | 'tarde' | 'dia' | null;
type SettingFilter = 'casa' | 'exterior' | null;
type WeatherFilter = 'lluvia' | 'buenclima' | null;
type EnergyFilter = 'alta' | 'baja' | null;
type StatusFilter = 'pendiente' | 'agendado' | 'realizado' | null;

export interface Filters {
  cost: Cost | null;
  duration: DurationFilter;
  setting: SettingFilter;
  weather: WeatherFilter;
  energy: EnergyFilter;
  status: StatusFilter;
}

const EMPTY_FILTERS: Filters = { cost: null, duration: null, setting: null, weather: null, energy: null, status: null };

export function applyFilters(plans: Plan[], f: Filters, query: string, category: CategoryId | null): Plan[] {
  const q = query.trim().toLowerCase();
  return plans.filter((p) => {
    if (category && !p.categories.includes(category)) return false;
    if (f.cost && p.cost !== f.cost) return false;
    if (f.duration === 'corto' && p.durationMin >= 120) return false;
    if (f.duration === 'tarde' && (p.durationMin < 120 || p.durationMin > 300)) return false;
    if (f.duration === 'dia' && p.durationMin <= 300) return false;
    if (f.setting === 'casa' && p.setting === 'exterior') return false;
    if (f.setting === 'exterior' && p.setting === 'casa') return false;
    if (f.weather === 'lluvia' && !p.goodForRain) return false;
    if (f.weather === 'buenclima' && p.setting === 'casa') return false;
    if (f.energy && p.energy !== f.energy) return false;
    if (f.status && p.status !== f.status) return false;
    if (q) {
      const hay = [p.name, p.description, p.location, ...p.tags, ...p.categories].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function ExploreScreen() {
  const { push } = useNav();
  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);

  const activeCount =
    Object.values(filters).filter((v) => v !== null).length + (category ? 1 : 0);

  const results = useMemo(
    () => applyFilters(plans, filters, query, category),
    [plans, filters, query, category],
  );

  const searching = query.trim() !== '' || activeCount > 0;
  const popular = useMemo(
    () => [...plans].filter((p) => p.status === 'pendiente').sort((a, b) => Number(b.favorite) - Number(a.favorite)).slice(0, 6),
    [plans],
  );

  return (
    <div className="screen-scroll">
      <div style={{ padding: '8px 0 16px' }}>
        <div className="big-title">Explorar</div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="search-bar" style={{ flex: 1 }}>
          <span style={{ color: 'var(--ink-3)' }}>🔍</span>
          <input
            placeholder="Buscar planes, lugares…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && <button onClick={() => setQuery('')} style={{ color: 'var(--ink-3)' }}>✕</button>}
        </div>
        <button
          className="nav-back"
          style={{ width: 48, height: 48, borderRadius: 16, position: 'relative' }}
          onClick={() => setSheetOpen(true)}
          aria-label="Filtros"
        >
          ⚙︎
          {activeCount > 0 && (
            <span style={{
              position: 'absolute', top: -4, right: -4, width: 18, height: 18,
              borderRadius: '50%', background: 'var(--sage)', color: '#fff',
              fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center',
            }}>{activeCount}</span>
          )}
        </button>
      </div>

      <SectionHeader title="Categorías" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {CATEGORIES.map((c) => (
          <motion.button
            key={c.id}
            whileTap={{ scale: 0.92 }}
            onClick={() => setCategory(category === c.id ? null : c.id)}
            style={{
              background: category === c.id ? 'var(--sage-soft)' : 'var(--surface)',
              border: `1.5px solid ${category === c.id ? 'var(--sage)' : 'transparent'}`,
              borderRadius: 16,
              boxShadow: 'var(--shadow-card)',
              padding: '12px 4px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
            }}
          >
            <span style={{ fontSize: 22 }}>{c.emoji}</span>
            <span style={{ fontSize: 10.5, fontWeight: 650, color: 'var(--ink-2)', textAlign: 'center', lineHeight: 1.15 }}>
              {c.name}
            </span>
          </motion.button>
        ))}
      </div>

      {searching ? (
        <>
          <SectionHeader title={`${results.length} ${results.length === 1 ? 'plan' : 'planes'}`} />
          {results.length === 0 ? (
            <EmptyState emoji="🔍" title="Nada por aquí" text="Prueben con otra búsqueda o quiten algún filtro." />
          ) : (
            <div className="list-stack">
              {results.map((p) => <PlanRow key={p.id} plan={p} />)}
            </div>
          )}
        </>
      ) : (
        <>
          <SectionHeader title="Planes populares" onSeeAll={() => push('lista', { mode: 'pendientes' })} />
          <div className="h-scroll">
            {popular.map((p) => <PlanTile key={p.id} plan={p} />)}
          </div>
        </>
      )}

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        setFilters={setFilters}
      />
    </div>
  );
}

function FilterChip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button className={`chip${on ? ' selected' : ''}`} onClick={onClick}>{label}</button>
  );
}

function FilterSheet({
  open, onClose, filters, setFilters,
}: {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  setFilters: (f: Filters) => void;
}) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters({ ...filters, [key]: filters[key] === value ? null : value });

  const Group = ({ label, children }: { label: string; children: ReactNode }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 10 }}>{label}</div>
      <div className="chip-row">{children}</div>
    </div>
  );

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 20 }}>Filtros</h2>
      <Group label="Costo">
        <FilterChip on={filters.cost === 1} label="$" onClick={() => set('cost', 1)} />
        <FilterChip on={filters.cost === 2} label="$$" onClick={() => set('cost', 2)} />
        <FilterChip on={filters.cost === 3} label="$$$" onClick={() => set('cost', 3)} />
      </Group>
      <Group label="Tiempo">
        <FilterChip on={filters.duration === 'corto'} label="Menos de 2 horas" onClick={() => set('duration', 'corto')} />
        <FilterChip on={filters.duration === 'tarde'} label="Toda la tarde" onClick={() => set('duration', 'tarde')} />
        <FilterChip on={filters.duration === 'dia'} label="Todo el día" onClick={() => set('duration', 'dia')} />
      </Group>
      <Group label="Lugar">
        <FilterChip on={filters.setting === 'casa'} label="🏠 Casa" onClick={() => set('setting', 'casa')} />
        <FilterChip on={filters.setting === 'exterior'} label="🌆 Exterior" onClick={() => set('setting', 'exterior')} />
      </Group>
      <Group label="Clima">
        <FilterChip on={filters.weather === 'lluvia'} label="🌧️ Con lluvia" onClick={() => set('weather', 'lluvia')} />
        <FilterChip on={filters.weather === 'buenclima'} label="☀️ Buen clima" onClick={() => set('weather', 'buenclima')} />
      </Group>
      <Group label="Energía">
        <FilterChip on={filters.energy === 'alta'} label="⚡ Alta energía" onClick={() => set('energy', 'alta')} />
        <FilterChip on={filters.energy === 'baja'} label="🛋️ Baja energía" onClick={() => set('energy', 'baja')} />
      </Group>
      <Group label="Estado">
        <FilterChip on={filters.status === 'pendiente'} label="Pendiente" onClick={() => set('status', 'pendiente')} />
        <FilterChip on={filters.status === 'agendado'} label="Agendado" onClick={() => set('status', 'agendado')} />
        <FilterChip on={filters.status === 'realizado'} label="Realizado" onClick={() => set('status', 'realizado')} />
      </Group>
      <button className="btn-primary" onClick={onClose}>Ver resultados</button>
      <button className="btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Limpiar filtros</button>
    </Sheet>
  );
}
