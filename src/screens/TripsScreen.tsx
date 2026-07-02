import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '../db/db';
import { addTrip, updateTrip, deleteTrip } from '../db/repo';
import { useNav } from '../nav/Navigation';
import { EmptyState } from '../components/PlanBits';
import { PhotoGrid, useBlobUrl } from '../components/PhotoBits';
import { Sheet } from '../components/Sheet';
import { formatDate } from '../data/constants';
import type { Trip, TripStatus } from '../types';

const STATUS_INFO: Record<TripStatus, { label: string; cls: string }> = {
  'soñando': { label: '💭 Soñando', cls: '' },
  'planeando': { label: '📝 Planeando', cls: 'blue' },
  'reservado': { label: '🎫 Reservado', cls: 'gold' },
  'realizado': { label: '✓ Realizado', cls: 'sage' },
};

export function TripsScreen() {
  const { pop, push } = useNav();
  const trips = useLiveQuery(() => db.trips.orderBy('createdAt').reverse().toArray(), []) ?? [];
  const [addOpen, setAddOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [emoji, setEmoji] = useState('🏝️');

  const save = async () => {
    if (!destination.trim()) return;
    const id = await addTrip({
      emoji, destination: destination.trim(),
      checklist: [], status: 'soñando',
    });
    setDestination('');
    setAddOpen(false);
    push('viaje', { id });
  };

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>Wishlist de viajes</h1>
          <button className="nav-back" onClick={() => setAddOpen(true)}>＋</button>
        </div>

        {trips.length === 0 ? (
          <EmptyState
            emoji="🗺️"
            title="¿A dónde soñamos ir?"
            text="Agreguen destinos, presupuestos y checklists. Los sueños con lista se cumplen más rápido."
          />
        ) : (
          <div className="list-stack">
            {trips.map((t, i) => <TripCard key={t.id} trip={t} index={i} />)}
          </div>
        )}
        {trips.length > 0 && (
          <button className="btn-secondary" style={{ marginTop: 18 }} onClick={() => setAddOpen(true)}>
            ＋ Agregar destino
          </button>
        )}
      </div>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)}>
        <h2 style={{ fontSize: 21, fontWeight: 800, textAlign: 'center', marginBottom: 20 }}>✈️ Nuevo destino</h2>
        <div className="field">
          <label>Destino</label>
          <input placeholder="Ej. Maldivas, Cartagena, Bocas…" value={destination} onChange={(e) => setDestination(e.target.value)} autoFocus />
        </div>
        <div className="field">
          <label>Emoji</label>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
            {['🏝️', '🏔️', '🌋', '🗼', '🗽', '🏯', '🕌', '🎡', '🚢', '⛷️', '🏜️', '🌸'].map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                style={{
                  fontSize: 22, width: 42, height: 42, flexShrink: 0, borderRadius: 12,
                  background: emoji === e ? 'var(--sage-soft)' : 'var(--surface-2)',
                  border: `1.5px solid ${emoji === e ? 'var(--sage)' : 'transparent'}`,
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={save} disabled={!destination.trim()}>Agregar a la wishlist</button>
      </Sheet>
    </div>
  );
}

function TripCard({ trip, index }: { trip: Trip; index: number }) {
  const { push } = useNav();
  const photo = useLiveQuery(() => db.photos.where('tripId').equals(trip.id!).first(), [trip.id]);
  const url = useBlobUrl(photo?.blob);
  const st = STATUS_INFO[trip.status];
  const doneCount = trip.checklist.filter((c) => c.done).length;

  return (
    <motion.button
      className="memory-card rise-in"
      style={{ animationDelay: `${Math.min(index * 0.06, 0.4)}s` }}
      whileTap={{ scale: 0.98 }}
      onClick={() => push('viaje', { id: trip.id })}
    >
      <div className="memory-img">{url ? <img src={url} alt="" /> : trip.emoji}</div>
      <div style={{ flex: 1, minWidth: 0, paddingTop: 4 }}>
        <div className="row-name">{trip.destination}</div>
        <div className="row-meta" style={{ margin: '4px 0 8px' }}>
          {trip.tentativeDate && <span>📅 {formatDate(trip.tentativeDate)}</span>}
          {trip.budget && <span>💰 {trip.budget}</span>}
          {trip.checklist.length > 0 && <span>☑︎ {doneCount}/{trip.checklist.length}</span>}
        </div>
        <span className={`badge ${st.cls}`}>{st.label}</span>
      </div>
    </motion.button>
  );
}

export function TripDetailScreen({ id }: { id: number }) {
  const { pop } = useNav();
  const trip = useLiveQuery(() => db.trips.get(id), [id]);
  const photos = useLiveQuery(() => db.photos.where('tripId').equals(id).toArray(), [id]) ?? [];
  const [newItem, setNewItem] = useState('');

  if (!trip) return <div className="screen" />;

  const set = (changes: Partial<Trip>) => updateTrip(id, changes);

  const addItem = () => {
    if (!newItem.trim()) return;
    set({ checklist: [...trip.checklist, { id: String(Date.now()), text: newItem.trim(), done: false }] });
    setNewItem('');
  };

  const toggleItem = (itemId: string) =>
    set({ checklist: trip.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)) });

  const removeItem = (itemId: string) =>
    set({ checklist: trip.checklist.filter((c) => c.id !== itemId) });

  const onDelete = async () => {
    if (confirm(`¿Eliminar el viaje a ${trip.destination}?`)) {
      await deleteTrip(id);
      pop();
    }
  };

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>{trip.destination}</h1>
          <div className="nav-spacer" />
        </div>

        <div className="detail-hero" style={{ padding: '28px 24px' }}>
          <span className="detail-emoji">{trip.emoji}</span>
          <h1>{trip.destination}</h1>
          <div className="chip-row" style={{ justifyContent: 'center', marginTop: 12 }}>
            {(Object.keys(STATUS_INFO) as TripStatus[]).map((s) => (
              <button
                key={s}
                className={`chip${trip.status === s ? ' selected' : ''}`}
                onClick={() => set({ status: s })}
              >
                {STATUS_INFO[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="info-grid">
          <div className="info-cell">
            <div className="cell-label">Presupuesto</div>
            <input
              style={{ fontSize: 15, fontWeight: 650, marginTop: 4, width: '100%' }}
              placeholder="Ej. $1,500"
              value={trip.budget ?? ''}
              onChange={(e) => set({ budget: e.target.value })}
            />
          </div>
          <div className="info-cell">
            <div className="cell-label">Fecha tentativa</div>
            <input
              type="date"
              style={{ fontSize: 15, fontWeight: 650, marginTop: 4, width: '100%' }}
              value={trip.tentativeDate ?? ''}
              onChange={(e) => set({ tentativeDate: e.target.value })}
            />
          </div>
        </div>

        <div className="section-header"><h2>Checklist</h2></div>
        <div className="card" style={{ padding: '4px 16px 12px' }}>
          {trip.checklist.map((c) => (
            <div key={c.id} className={`check-row${c.done ? ' done' : ''}`}>
              <button className="check-box" onClick={() => toggleItem(c.id)}>{c.done ? '✓' : ''}</button>
              <span className="check-text">{c.text}</span>
              <button style={{ color: 'var(--ink-3)', fontSize: 13 }} onClick={() => removeItem(c.id)}>✕</button>
            </div>
          ))}
          <div className="check-row" style={{ borderBottom: 'none' }}>
            <span className="check-box" style={{ borderStyle: 'dashed' }} />
            <input
              className="check-text"
              placeholder="Agregar a la checklist…"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
            />
            {newItem.trim() && <button style={{ color: 'var(--sage-strong)', fontWeight: 700 }} onClick={addItem}>OK</button>}
          </div>
        </div>

        <div className="section-header"><h2>Notas</h2></div>
        <div className="field">
          <textarea
            placeholder="Vuelos, hoteles, lugares que queremos ver…"
            value={trip.notes ?? ''}
            onChange={(e) => set({ notes: e.target.value })}
          />
        </div>

        <div className="section-header"><h2>Fotos e inspiración</h2></div>
        <PhotoGrid photos={photos} tripId={id} editable />

        <div className="divider" />
        <button className="btn-ghost" style={{ color: 'var(--danger)' }} onClick={onDelete}>
          Eliminar viaje
        </button>
      </div>
    </div>
  );
}
