import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { MOODS, durationLabel, costLabel, costName, energyLabel, todayISO } from '../data/constants';
import { recommend } from '../data/recommender';
import { updatePlan } from '../db/repo';
import { useNav } from '../nav/Navigation';
import type { MoodId, Plan } from '../types';

type Phase = 'mood' | 'shuffling' | 'reveal';

export function SurpriseScreen() {
  const { pop, push } = useNav();
  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];
  const [phase, setPhase] = useState<Phase>('mood');
  const [moods, setMoods] = useState<MoodId[]>([]);
  const [result, setResult] = useState<Plan | null>(null);
  const [seen, setSeen] = useState<number[]>([]);

  const toggle = (id: MoodId) =>
    setMoods((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const spin = (exclude: number[]) => {
    setPhase('shuffling');
    setTimeout(() => {
      const pick = recommend(plans, moods, exclude);
      setResult(pick);
      if (pick?.id) setSeen((s) => [...s, pick.id!]);
      setPhase('reveal');
    }, 1600);
  };

  const addToToday = async () => {
    if (!result) return;
    await updatePlan(result.id!, {
      status: 'agendado',
      scheduledDate: todayISO(),
    });
    push('plan', { id: result.id });
  };

  return (
    <div className="screen" style={{ zIndex: 60 }}>
      <div className="screen-scroll" style={{ display: 'flex', flexDirection: 'column' }}>
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>Sorpréndenos</h1>
          <div className="nav-spacer" />
        </div>

        {phase === 'mood' && (
          <div key="mood" className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <p style={{ textAlign: 'center', fontSize: 17, fontWeight: 700, margin: '10px 0 26px' }}>
              ¿Cómo se sienten hoy?
            </p>
            <div className="mood-grid">
              {MOODS.map((m, i) => (
                <motion.button
                  key={m.id}
                  className={`mood-cell rise-in${moods.includes(m.id) ? ' selected' : ''}`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => toggle(m.id)}
                >
                  <span className="mood-bubble">{m.emoji}</span>
                  <span className="mood-label">{m.label.replace('Queremos ', '').replace('Tenemos ', '')}</span>
                </motion.button>
              ))}
            </div>
            <div style={{ flex: 1 }} />
            <button className="btn-primary" style={{ marginTop: 28 }} onClick={() => spin([])}>
              Encontrar el plan perfecto ✨
            </button>
            <p style={{ textAlign: 'center', color: 'var(--ink-3)', fontSize: 13, marginTop: 12 }}>
              Puedes elegir varios, o ninguno y confiar en la suerte.
            </p>
          </div>
        )}

        {phase === 'shuffling' && (
          <div key="shuffle" className="surprise-stage fade-in">
            <div style={{ position: 'relative', width: 190, height: 240 }}>
              {['🍜', '🎬', '🌴', '🎮', '☕'].map((e, i) => (
                <motion.div
                  key={i}
                  style={{
                    position: 'absolute', inset: 0,
                    background: 'var(--surface)',
                    borderRadius: 24,
                    boxShadow: 'var(--shadow-float)',
                    display: 'grid', placeItems: 'center',
                    fontSize: 56,
                  }}
                  initial={{ rotate: 0, y: 0 }}
                  animate={{
                    rotate: [0, i % 2 ? 10 : -10, 0],
                    y: [0, -26 - i * 6, 0],
                    zIndex: [i, 5 + i, i],
                  }}
                  transition={{ duration: 0.55, repeat: 2, delay: i * 0.1 }}
                >
                  {e}
                </motion.div>
              ))}
            </div>
            <motion.p
              style={{ marginTop: 34, color: 'var(--ink-2)', fontWeight: 650 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            >
              Barajando planes…
            </motion.p>
          </div>
        )}

        {phase === 'reveal' && (
          <div key="reveal" className="surprise-stage fade-in">
            {result ? (
              <div className="surprise-card pop-in">
                <span className="badge sage" style={{ marginBottom: 16 }}>Tu plan recomendado</span>
                <div className="pop-in" style={{ fontSize: 72, margin: '10px 0', animationDelay: '0.2s' }}>
                  {result.emoji}
                </div>
                <h1 style={{ fontSize: 23, fontWeight: 800, letterSpacing: '-0.4px' }}>{result.name}</h1>
                {result.description && (
                  <p style={{ color: 'var(--ink-2)', fontSize: 14.5, marginTop: 10, lineHeight: 1.45 }}>
                    {result.description}
                  </p>
                )}
                <div className="chip-row" style={{ justifyContent: 'center', marginTop: 18 }}>
                  {result.location && <span className="badge">📍 {result.location}</span>}
                  <span className="badge">⏱ {durationLabel(result.durationMin)}</span>
                  <span className="badge">{costLabel(result.cost)} {costName(result.cost)}</span>
                  <span className="badge">{energyLabel(result.energy)}</span>
                </div>
                <button className="btn-primary" style={{ marginTop: 26 }} onClick={addToToday}>
                  ➕ Agendar para hoy
                </button>
                <button className="btn-ghost" onClick={() => spin(seen)}>
                  Probar otro plan 🎲
                </button>
              </div>
            ) : (
              <div className="empty">
                <span className="empty-emoji">🌵</span>
                <div className="empty-title">No encontramos un plan</div>
                <p>Agreguen más planes pendientes y vuelvan a intentar.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
