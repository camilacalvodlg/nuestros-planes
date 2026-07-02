import { motion } from 'framer-motion';
import type { Plan } from '../types';
import { costLabel, durationLabel } from '../data/constants';
import { toggleFavorite } from '../db/repo';
import { useNav } from '../nav/Navigation';

export function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {onSeeAll && (
        <button className="section-link" onClick={onSeeAll}>Ver todo</button>
      )}
    </div>
  );
}

export function PlanTile({ plan }: { plan: Plan }) {
  const { push } = useNav();
  return (
    <motion.button
      className="plan-tile"
      whileTap={{ scale: 0.95 }}
      onClick={() => push('plan', { id: plan.id })}
    >
      <div className="tile-emoji">{plan.emoji}</div>
      <div className="tile-name">{plan.name}</div>
      <div className="tile-meta">
        {durationLabel(plan.durationMin)} · {costLabel(plan.cost)}
      </div>
    </motion.button>
  );
}

export function PlanRow({ plan }: { plan: Plan }) {
  const { push } = useNav();
  return (
    <motion.div
      className="plan-row"
      whileTap={{ scale: 0.98 }}
      onClick={() => push('plan', { id: plan.id })}
      role="button"
      layout
    >
      <div className="row-emoji">{plan.emoji}</div>
      <div className="row-body">
        <div className="row-name">{plan.name}</div>
        <div className="row-meta">
          {plan.location && <span>📍 {plan.location}</span>}
          <span>⏱ {durationLabel(plan.durationMin)}</span>
          <span>{costLabel(plan.cost)}</span>
        </div>
      </div>
      <button
        className="row-fav"
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(plan);
        }}
        aria-label="Favorito"
      >
        {plan.favorite ? '❤️' : '🤍'}
      </button>
    </motion.div>
  );
}

export function EmptyState({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="empty">
      <span className="empty-emoji">{emoji}</span>
      <div className="empty-title">{title}</div>
      <p>{text}</p>
    </div>
  );
}
