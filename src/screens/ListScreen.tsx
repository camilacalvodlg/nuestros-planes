import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useNav } from '../nav/Navigation';
import { PlanRow, EmptyState } from '../components/PlanBits';

const TITLES: Record<string, string> = {
  recientes: 'Últimos agregados',
  favoritos: 'Favoritos',
  pendientes: 'Planes pendientes',
  casa: '🏠 Para quedarnos en casa',
  salir: '🚗 Para salir',
};

export function ListScreen({ mode }: { mode: string }) {
  const { pop } = useNav();
  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];

  const list = useMemo(() => {
    switch (mode) {
      case 'recientes':
        return [...plans].sort((a, b) => b.createdAt - a.createdAt);
      case 'favoritos':
        return plans.filter((p) => p.favorite);
      case 'pendientes':
        return plans.filter((p) => p.status === 'pendiente');
      case 'casa':
        return plans.filter((p) => p.setting !== 'exterior' && p.status !== 'realizado');
      case 'salir':
        return plans.filter((p) => p.setting !== 'casa' && p.status !== 'realizado');
      default:
        return plans;
    }
  }, [plans, mode]);

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>{TITLES[mode] ?? 'Planes'}</h1>
          <div className="nav-spacer" />
        </div>
        {list.length === 0 ? (
          <EmptyState emoji="🌱" title="Nada por aquí todavía" text="Agreguen planes y esta lista cobrará vida." />
        ) : (
          <div className="list-stack">
            {list.map((p) => <PlanRow key={p.id} plan={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
