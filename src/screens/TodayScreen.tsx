import { motion } from 'framer-motion';
import { useNav } from '../nav/Navigation';

const OPTIONS = [
  {
    icon: '🎲', title: 'Sorpréndenos', sub: 'Elige un plan al azar por nosotros',
    bg: 'var(--sage-soft)', action: 'sorprendenos',
  },
  {
    icon: '🏠', title: 'Quedarnos en casa', sub: 'Planes para disfrutar desde casa',
    bg: 'var(--rose-soft)', action: 'casa',
  },
  {
    icon: '🚗', title: 'Salir', sub: 'Planes para salir y explorar',
    bg: 'var(--blue-soft)', action: 'salir',
  },
  {
    icon: '✈️', title: 'Planear un viaje', sub: 'Escapadas y aventuras',
    bg: '#eae6f2', action: 'viajes',
  },
];

export function TodayScreen() {
  const { push } = useNav();

  const go = (action: string) => {
    if (action === 'sorprendenos') push('sorprendenos');
    else if (action === 'casa') push('lista', { mode: 'casa' });
    else if (action === 'salir') push('lista', { mode: 'salir' });
    else if (action === 'viajes') push('viajes');
  };

  return (
    <div className="screen-scroll">
      <div className="nav-header">
        <div className="nav-spacer" />
        <h1>¿Qué hacemos hoy?</h1>
        <div className="nav-spacer" />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 10 }}>
        {OPTIONS.map((o, i) => (
          <motion.button
            key={o.action}
            className="huge-btn rise-in"
            style={{ background: o.bg, animationDelay: `${i * 0.07}s` }}
            whileTap={{ scale: 0.96 }}
            onClick={() => go(o.action)}
          >
            <div className="huge-icon">{o.icon}</div>
            <div>
              <div className="huge-title">{o.title}</div>
              <div className="huge-sub">{o.sub}</div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
