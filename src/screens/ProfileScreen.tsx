import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { generateIdeas } from '../data/ideaGenerator';
import { useNav } from '../nav/Navigation';

export function ProfileScreen() {
  const { push } = useNav();
  const plans = useLiveQuery(() => db.plans.toArray(), []) ?? [];
  const trips = useLiveQuery(() => db.trips.toArray(), []) ?? [];
  const [generating, setGenerating] = useState(false);
  const [justGenerated, setJustGenerated] = useState(0);

  const done = plans.filter((p) => p.status === 'realizado').length;
  const pending = plans.filter((p) => p.status !== 'realizado').length;

  const discoverIdeas = async () => {
    setGenerating(true);
    const names = plans.map((p) => p.name);
    const ideas = generateIdeas(names, 5);
    const now = Date.now();
    await db.plans.bulkAdd(ideas.map((p) => ({ ...p, createdAt: now, updatedAt: now })));
    setTimeout(() => {
      setGenerating(false);
      setJustGenerated(ideas.length);
      setTimeout(() => setJustGenerated(0), 3000);
    }, 900);
  };

  const Row = ({ emoji, title, sub, onClick }: { emoji: string; title: string; sub: string; onClick: () => void }) => (
    <motion.button className="plan-row" whileTap={{ scale: 0.98 }} onClick={onClick}>
      <div className="row-emoji">{emoji}</div>
      <div className="row-body">
        <div className="row-name">{title}</div>
        <div className="row-meta">{sub}</div>
      </div>
      <span style={{ color: 'var(--ink-3)' }}>›</span>
    </motion.button>
  );

  return (
    <div className="screen-scroll">
      <div style={{ padding: '8px 0 16px' }}>
        <div className="big-title">Nosotros</div>
        <div className="subtitle">
          {pending} planes por vivir · {done} recuerdos guardados
        </div>
      </div>

      <div className="list-stack">
        <Row emoji="📊" title="Estadísticas" sub="Todo lo que han vivido, en números" onClick={() => push('stats')} />
        <Row emoji="🗺️" title="Wishlist de viajes" sub={`${trips.length} ${trips.length === 1 ? 'destino soñado' : 'destinos soñados'}`} onClick={() => push('viajes')} />
        <Row emoji="📖" title="Todos los recuerdos" sub="El álbum completo" onClick={() => push('recuerdos-all')} />
      </div>

      <div className="section-header"><h2>Generador de ideas</h2></div>
      <div className="card" style={{ padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 38 }}>✨</div>
        <p style={{ fontSize: 14.5, color: 'var(--ink-2)', margin: '10px 0 16px', lineHeight: 1.45 }}>
          Combina actividades y antojos para crear planes nuevos.
          Cada día que abren la app aparecen ideas frescas.
        </p>
        <button className="btn-primary" onClick={discoverIdeas} disabled={generating}>
          {generating ? 'Creando ideas…' : justGenerated ? `¡${justGenerated} ideas nuevas! 🎉` : 'Descubrir 5 ideas nuevas'}
        </button>
      </div>

      <div className="section-header"><h2>Sus datos</h2></div>
      <div className="card" style={{ padding: 16 }}>
        <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
          🔒 Todo se guarda localmente en este dispositivo y nunca se pierde entre
          sesiones: planes, fotos, recuerdos y estadísticas. La arquitectura está
          lista para sincronización en la nube en el futuro.
        </p>
      </div>

      <p style={{ textAlign: 'center', color: 'var(--ink-3)', fontSize: 12.5, marginTop: 28 }}>
        Hecho con 💛 para nosotros dos.
      </p>
    </div>
  );
}
