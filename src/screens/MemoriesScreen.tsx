import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { useNav } from '../nav/Navigation';
import { EmptyState } from '../components/PlanBits';
import { useBlobUrl } from '../components/PhotoBits';
import { Stars } from '../components/Stars';
import type { Plan } from '../types';

type Filter = 'todos' | 'favoritos' | 'mes';

export function MemoriesScreen({ pushed }: { pushed?: boolean }) {
  const { pop } = useNav();
  const [filter, setFilter] = useState<Filter>('todos');

  const memories = useLiveQuery(
    async () => {
      const done = await db.plans.where('status').equals('realizado').toArray();
      return done.sort((a, b) => (b.completedDate ?? '').localeCompare(a.completedDate ?? ''));
    },
    [],
  ) ?? [];

  const filtered = useMemo(() => {
    if (filter === 'favoritos') return memories.filter((m) => m.favorite);
    if (filter === 'mes') {
      const now = new Date();
      const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      return memories.filter((m) => m.completedDate?.startsWith(prefix));
    }
    return memories;
  }, [memories, filter]);

  const content = (
    <>
      {pushed ? (
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>Recuerdos</h1>
          <div className="nav-spacer" />
        </div>
      ) : (
        <div style={{ padding: '8px 0 16px' }}>
          <div className="big-title">Recuerdos</div>
          <div className="subtitle">Su álbum de experiencias.</div>
        </div>
      )}

      <div className="chip-row" style={{ marginBottom: 18 }}>
        {([['todos', 'Todos'], ['favoritos', 'Favoritos'], ['mes', 'Este mes']] as [Filter, string][]).map(([f, l]) => (
          <button key={f} className={`chip${filter === f ? ' selected' : ''}`} onClick={() => setFilter(f)}>{l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          emoji="📖"
          title="Su álbum está en blanco"
          text="Cada plan que completen se convertirá en una página de este diario."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((m, i) => <MemoryCard key={m.id} plan={m} index={i} />)}
        </div>
      )}
    </>
  );

  if (pushed) {
    return (
      <div className="screen">
        <div className="screen-scroll">{content}</div>
      </div>
    );
  }
  return <div className="screen-scroll">{content}</div>;
}

function MemoryCard({ plan, index }: { plan: Plan; index: number }) {
  const { push } = useNav();
  const photo = useLiveQuery(() => db.photos.where('planId').equals(plan.id!).first(), [plan.id]);
  const url = useBlobUrl(photo?.blob);

  const date = plan.completedDate ? new Date(plan.completedDate + 'T12:00:00') : null;

  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <div className="timeline-date">
        <div className="td-day">{date ? date.getDate() : '·'}</div>
        <div className="td-month">
          {date ? date.toLocaleDateString('es-PA', { month: 'short' }).replace('.', '') : ''}
        </div>
      </div>
      <motion.button
        className="memory-card rise-in"
        style={{ animationDelay: `${Math.min(index * 0.05, 0.4)}s` }}
        whileTap={{ scale: 0.98 }}
        onClick={() => push('plan', { id: plan.id })}
      >
        <div className="memory-img">{url ? <img src={url} alt="" /> : plan.emoji}</div>
        <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
          <div className="row-name">{plan.name}</div>
          {plan.location && (
            <div className="row-meta" style={{ margin: '3px 0' }}>📍 {plan.location}</div>
          )}
          {plan.rating ? <div style={{ margin: '4px 0' }}><Stars value={plan.rating} small /></div> : null}
          {plan.memoryComment && (
            <div style={{
              fontSize: 12.5, color: 'var(--ink-2)', fontStyle: 'italic',
              overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }}>
              “{plan.memoryComment}”
            </div>
          )}
        </div>
      </motion.button>
    </div>
  );
}
