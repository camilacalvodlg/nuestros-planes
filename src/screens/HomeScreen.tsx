import { useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { setMeta } from '../db/repo';
import { todaySeed } from '../data/ideaGenerator';
import { useNav } from '../nav/Navigation';
import { SectionHeader, PlanTile, PlanRow, EmptyState } from '../components/PlanBits';
import { useBlobUrl, compressImage } from '../components/PhotoBits';
import { durationLabel, costLabel, formatDate } from '../data/constants';
import { Stars } from '../components/Stars';
import type { Plan } from '../types';

function pickDaily<T>(arr: T[], seed: number): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[seed % arr.length];
}

export function HomeScreen() {
  const { push } = useNav();
  const heroInputRef = useRef<HTMLInputElement>(null);
  const [randomPlan, setRandomPlan] = useState<Plan | null>(null);

  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];
  const heroPhotoId = useLiveQuery(async () => (await db.meta.get('heroPhotoId'))?.value, []);
  const heroPhoto = useLiveQuery(
    async () => (heroPhotoId ? db.photos.get(Number(heroPhotoId)) : undefined),
    [heroPhotoId],
  );
  const heroUrl = useBlobUrl(heroPhoto?.blob);

  const memories = useLiveQuery(
    async () => {
      const done = await db.plans.where('status').equals('realizado').toArray();
      return done.sort((a, b) => (b.completedDate ?? '').localeCompare(a.completedDate ?? ''));
    },
    [],
  ) ?? [];

  const pending = useMemo(() => plans.filter((p) => p.status === 'pendiente'), [plans]);
  const scheduled = useMemo(() => plans.filter((p) => p.status === 'agendado'), [plans]);
  const favorites = useMemo(() => plans.filter((p) => p.favorite), [plans]);
  const latest = useMemo(
    () => [...plans].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8),
    [plans],
  );

  const suggestion = useMemo(() => pickDaily(pending, todaySeed()), [pending]);

  const rollRandom = () => {
    if (pending.length === 0) return;
    let next = pending[Math.floor(Math.random() * pending.length)];
    if (randomPlan && pending.length > 1) {
      while (next.id === randomPlan.id) {
        next = pending[Math.floor(Math.random() * pending.length)];
      }
    }
    setRandomPlan(next);
  };

  const onHeroPhoto = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const blob = await compressImage(file, 1800);
    const previous = heroPhotoId ? Number(heroPhotoId) : null;
    const id = await db.photos.add({ blob, createdAt: Date.now() });
    await setMeta('heroPhotoId', String(id));
    if (previous) await db.photos.delete(previous);
  };

  const shownRandom = randomPlan && pending.some((p) => p.id === randomPlan.id) ? randomPlan : null;

  return (
    <div className="screen-scroll">
      <div style={{ padding: '8px 0 18px' }}>
        <div className="big-title">Nuestra lista de planes</div>
        <div className="subtitle">Cada plan termina siendo un recuerdo.</div>
      </div>

      {/* Tarjeta hero con foto */}
      <div className="hero-card rise-in">
        {heroUrl && <img src={heroUrl} alt="Nosotros" />}
        <div className="hero-shade" />
        <button className="hero-photo-btn" onClick={() => heroInputRef.current?.click()} aria-label="Cambiar foto">
          📷
        </button>
        <input ref={heroInputRef} type="file" accept="image/*" hidden onChange={(e) => onHeroPhoto(e.target.files)} />
        <div className="hero-text">
          <h1>Nuestra lista de planes</h1>
          <p>Cada plan termina siendo un recuerdo.</p>
        </div>
      </div>

      {/* Sugerencia del día + plan aleatorio */}
      <div className="duo-grid">
        <motion.button
          className="mini-card"
          whileTap={{ scale: 0.96 }}
          onClick={() => suggestion && push('plan', { id: suggestion.id })}
        >
          <span className="mini-label">Sugerencia del día ✨</span>
          <span className="mini-emoji">{suggestion?.emoji ?? '🌱'}</span>
          <span className="mini-title">{suggestion?.name ?? 'Agrega tu primer plan'}</span>
        </motion.button>

        <motion.button
          className="mini-card"
          whileTap={{ scale: 0.96 }}
          onClick={() => (shownRandom ? push('plan', { id: shownRandom.id }) : rollRandom())}
        >
          <span className="mini-label">
            Plan aleatorio
            <span
              role="button"
              style={{ marginLeft: 'auto', fontSize: 15 }}
              onClick={(e) => { e.stopPropagation(); rollRandom(); }}
            >
              🔀
            </span>
          </span>
          <motion.span className="mini-emoji" key={shownRandom?.id ?? 'dice'} initial={{ rotate: -18, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }}>
            {shownRandom?.emoji ?? '🎲'}
          </motion.span>
          <span className="mini-title">{shownRandom?.name ?? 'Toca para girar'}</span>
        </motion.button>
      </div>

      {/* Últimos agregados */}
      <SectionHeader title="Últimos planes agregados" onSeeAll={() => push('lista', { mode: 'recientes' })} />
      <div className="h-scroll">
        {latest.map((p) => <PlanTile key={p.id} plan={p} />)}
      </div>

      {/* Agendados */}
      {scheduled.length > 0 && (
        <>
          <SectionHeader title="Agendados" />
          <div className="list-stack">
            {scheduled.slice(0, 3).map((p) => (
              <div key={p.id} style={{ position: 'relative' }}>
                <PlanRow plan={p} />
                {p.scheduledDate && (
                  <span className="badge blue" style={{ position: 'absolute', top: -8, right: 12 }}>
                    📅 {formatDate(p.scheduledDate)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Favoritos */}
      <SectionHeader title="Favoritos" onSeeAll={() => push('lista', { mode: 'favoritos' })} />
      {favorites.length === 0 ? (
        <EmptyState emoji="🤍" title="Aún sin favoritos" text="Marca con el corazón los planes que más ilusión les den." />
      ) : (
        <div className="h-scroll">
          {favorites.slice(0, 8).map((p) => <PlanTile key={p.id} plan={p} />)}
        </div>
      )}

      {/* Pendientes */}
      <SectionHeader title="Planes pendientes" onSeeAll={() => push('lista', { mode: 'pendientes' })} />
      <div className="list-stack">
        {pending.slice(0, 4).map((p) => <PlanRow key={p.id} plan={p} />)}
      </div>

      {/* Recuerdos recientes */}
      <SectionHeader title="Recuerdos recientes" onSeeAll={() => push('recuerdos-all')} />
      {memories.length === 0 ? (
        <EmptyState emoji="📸" title="Su álbum está esperando" text="Cuando completen un plan, aparecerá aquí como un recuerdo." />
      ) : (
        <div className="list-stack">
          {memories.slice(0, 3).map((p) => <MemoryPeek key={p.id} plan={p} />)}
        </div>
      )}
    </div>
  );
}

function MemoryPeek({ plan }: { plan: Plan }) {
  const { push } = useNav();
  const photo = useLiveQuery(() => db.photos.where('planId').equals(plan.id!).first(), [plan.id]);
  const url = useBlobUrl(photo?.blob);
  return (
    <motion.button className="memory-card" whileTap={{ scale: 0.98 }} onClick={() => push('plan', { id: plan.id })}>
      <div className="memory-img">{url ? <img src={url} alt="" /> : plan.emoji}</div>
      <div style={{ flex: 1, minWidth: 0, paddingTop: 4 }}>
        <div className="row-name">{plan.name}</div>
        <div className="row-meta" style={{ margin: '4px 0 6px' }}>
          {plan.completedDate && <span>{formatDate(plan.completedDate)}</span>}
          {plan.location && <span>· {plan.location}</span>}
        </div>
        {plan.rating ? <Stars value={plan.rating} small /> : null}
      </div>
    </motion.button>
  );
}

