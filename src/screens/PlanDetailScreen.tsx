import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { updatePlan, deletePlan, toggleFavorite, completePlan } from '../db/repo';
import { CATEGORY_MAP, costLabel, costName, durationLabel, energyLabel, formatDate, todayISO } from '../data/constants';
import { useNav } from '../nav/Navigation';
import { Sheet } from '../components/Sheet';
import { Stars } from '../components/Stars';
import { PhotoGrid } from '../components/PhotoBits';

export function PlanDetailScreen({ id }: { id: number }) {
  const { pop, push } = useNav();
  const plan = useLiveQuery(() => db.plans.get(id), [id]);
  const photos = useLiveQuery(() => db.photos.where('planId').equals(id).toArray(), [id]) ?? [];

  const [completeOpen, setCompleteOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [scheduleDate, setScheduleDate] = useState(todayISO());

  if (!plan) return <div className="screen" />;

  const done = plan.status === 'realizado';

  const onComplete = async () => {
    await completePlan(id, { rating: rating || undefined, memoryComment: comment.trim() || undefined });
    setCompleteOpen(false);
  };

  const onSchedule = async () => {
    await updatePlan(id, { status: 'agendado', scheduledDate: scheduleDate });
    setScheduleOpen(false);
  };

  const onDelete = async () => {
    if (confirm(`¿Eliminar "${plan.name}"? Esta acción no se puede deshacer.`)) {
      await deletePlan(id);
      pop();
    }
  };

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1></h1>
          <button className="nav-back" onClick={() => toggleFavorite(plan)} aria-label="Favorito">
            {plan.favorite ? '❤️' : '🤍'}
          </button>
        </div>

        <motion.div className="detail-hero" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <span className="detail-emoji">{plan.emoji}</span>
          <h1>{plan.name}</h1>
          {plan.description && <p>{plan.description}</p>}
          <div className="chip-row" style={{ justifyContent: 'center', marginTop: 14 }}>
            {done ? (
              <span className="badge sage">✓ Realizado{plan.completedDate ? ` · ${formatDate(plan.completedDate)}` : ''}</span>
            ) : plan.status === 'agendado' ? (
              <span className="badge blue">📅 Agendado{plan.scheduledDate ? ` · ${formatDate(plan.scheduledDate)}` : ''}</span>
            ) : (
              <span className="badge">Pendiente</span>
            )}
            {plan.generated && <span className="badge gold">✨ Idea generada</span>}
          </div>
          {done && plan.rating ? (
            <div style={{ marginTop: 12 }}><Stars value={plan.rating} /></div>
          ) : null}
        </motion.div>

        <div className="info-grid">
          <div className="info-cell">
            <div className="cell-label">Ubicación</div>
            <div className="cell-value">📍 {plan.location || 'Por definir'}</div>
          </div>
          <div className="info-cell">
            <div className="cell-label">Tiempo</div>
            <div className="cell-value">⏱ {durationLabel(plan.durationMin)}</div>
          </div>
          <div className="info-cell">
            <div className="cell-label">Costo</div>
            <div className="cell-value">{costLabel(plan.cost)} · {costName(plan.cost)}</div>
          </div>
          <div className="info-cell">
            <div className="cell-label">Energía</div>
            <div className="cell-value">⚡ {energyLabel(plan.energy).replace('Energía ', '')}</div>
          </div>
        </div>

        {(plan.categories.length > 0 || plan.tags.length > 0) && (
          <>
            <div className="section-header"><h2>Categorías</h2></div>
            <div className="chip-row">
              {plan.categories.map((c) => (
                <span key={c} className="badge sage">{CATEGORY_MAP[c]?.emoji} {CATEGORY_MAP[c]?.name}</span>
              ))}
              {plan.tags.map((t) => (
                <span key={t} className="badge">#{t}</span>
              ))}
            </div>
          </>
        )}

        {plan.memoryComment && (
          <>
            <div className="section-header"><h2>Nuestro recuerdo</h2></div>
            <div className="card" style={{ padding: 16, fontSize: 15, lineHeight: 1.5, color: 'var(--ink-2)', fontStyle: 'italic' }}>
              “{plan.memoryComment}”
            </div>
          </>
        )}

        {plan.notes && (
          <>
            <div className="section-header"><h2>Notas</h2></div>
            <div className="card" style={{ padding: 16, fontSize: 15, lineHeight: 1.5, color: 'var(--ink-2)' }}>
              {plan.notes}
            </div>
          </>
        )}

        <div className="section-header"><h2>Fotos</h2></div>
        <PhotoGrid photos={photos} planId={id} editable />

        <div className="divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!done && (
            <button className="btn-primary" onClick={() => { setRating(plan.rating ?? 0); setComment(plan.memoryComment ?? ''); setCompleteOpen(true); }}>
              ✅ Marcar como realizado
            </button>
          )}
          {!done && (
            <button className="btn-secondary" onClick={() => setScheduleOpen(true)}>
              📅 {plan.status === 'agendado' ? 'Cambiar fecha' : 'Agendar'}
            </button>
          )}
          {done && (
            <button className="btn-secondary" onClick={() => { setRating(plan.rating ?? 0); setComment(plan.memoryComment ?? ''); setCompleteOpen(true); }}>
              ✏️ Editar recuerdo
            </button>
          )}
          <button className="btn-secondary" onClick={() => push('editar', { id })}>
            ✏️ Editar plan
          </button>
          <button className="btn-ghost" style={{ color: 'var(--danger)' }} onClick={onDelete}>
            Eliminar plan
          </button>
        </div>
      </div>

      {/* Sheet: completar plan */}
      <Sheet open={completeOpen} onClose={() => setCompleteOpen(false)}>
        <h2 style={{ fontSize: 21, fontWeight: 800, textAlign: 'center' }}>🎉 ¡Plan realizado!</h2>
        <p style={{ textAlign: 'center', color: 'var(--ink-2)', fontSize: 14, margin: '6px 0 22px' }}>
          Guárdenlo como un recuerdo.
        </p>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 8 }}>¿Qué tal estuvo?</div>
          <Stars value={rating} onChange={setRating} />
        </div>
        <div className="field">
          <label>Comentario</label>
          <textarea
            placeholder="¿Qué fue lo mejor? ¿Qué recordarán de este día?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', margin: '4px 0 8px' }}>Fotos del recuerdo</div>
          <PhotoGrid photos={photos} planId={id} editable />
        </div>
        <button className="btn-primary" onClick={onComplete}>Guardar recuerdo 💛</button>
      </Sheet>

      {/* Sheet: agendar */}
      <Sheet open={scheduleOpen} onClose={() => setScheduleOpen(false)}>
        <h2 style={{ fontSize: 21, fontWeight: 800, textAlign: 'center', marginBottom: 20 }}>📅 ¿Cuándo?</h2>
        <div className="field">
          <label>Fecha</label>
          <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
        </div>
        <button className="btn-primary" onClick={onSchedule}>Agendar plan</button>
        {plan.status === 'agendado' && (
          <button
            className="btn-ghost"
            onClick={async () => { await updatePlan(id, { status: 'pendiente', scheduledDate: undefined }); setScheduleOpen(false); }}
          >
            Quitar de agendados
          </button>
        )}
      </Sheet>
    </div>
  );
}
