import { useEffect, useState } from 'react';
import { db } from '../db/db';
import { addPlan, updatePlan } from '../db/repo';
import { CATEGORIES, MOODS } from '../data/constants';
import { useNav } from '../nav/Navigation';
import type { Plan, CategoryId, MoodId, Cost, Energy, Setting } from '../types';

const EMOJIS = ['✨', '🍜', '🍣', '🍕', '☕', '🍰', '🍨', '🎬', '📺', '🍥', '🎮', '🕹️', '🏀', '⚽', '🎳', '🌴', '🌊', '🥾', '🚲', '🚗', '✈️', '🏝️', '🎨', '📚', '🎲', '🧩', '🎤', '🌅', '📸', '🧺', '💆', '🎭', '🥞', '🌮', '🍔', '🍿'];

export function PlanEditScreen({ id }: { id?: number }) {
  const { pop } = useNav();
  const editing = id !== undefined;

  const [emoji, setEmoji] = useState('✨');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [durationMin, setDurationMin] = useState(120);
  const [cost, setCost] = useState<Cost>(1);
  const [energy, setEnergy] = useState<Energy>('media');
  const [setting, setSetting] = useState<Setting>('mixto');
  const [goodForRain, setGoodForRain] = useState(true);
  const [categories, setCategories] = useState<CategoryId[]>([]);
  const [moods, setMoods] = useState<MoodId[]>([]);
  const [tags, setTags] = useState('');
  const [notes, setNotes] = useState('');
  const [loaded, setLoaded] = useState(!editing);

  useEffect(() => {
    if (!editing) return;
    db.plans.get(id).then((p) => {
      if (!p) return;
      setEmoji(p.emoji); setName(p.name); setDescription(p.description);
      setLocation(p.location); setDurationMin(p.durationMin); setCost(p.cost);
      setEnergy(p.energy); setSetting(p.setting); setGoodForRain(p.goodForRain);
      setCategories(p.categories); setMoods(p.moods);
      setTags(p.tags.join(', ')); setNotes(p.notes ?? '');
      setLoaded(true);
    });
  }, [id, editing]);

  const toggleIn = <T,>(arr: T[], v: T): T[] =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  const save = async () => {
    if (!name.trim()) return;
    const data: Partial<Plan> = {
      emoji, name: name.trim(), description: description.trim(), location: location.trim(),
      durationMin, cost, energy, setting, goodForRain, categories, moods,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      notes: notes.trim() || undefined,
    };
    if (editing) {
      await updatePlan(id, data);
    } else {
      await addPlan({
        ...(data as Omit<Plan, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'favorite'>),
        status: 'pendiente',
        favorite: false,
      });
    }
    pop();
  };

  if (!loaded) return <div className="screen" />;

  return (
    <div className="screen">
      <div className="screen-scroll">
        <div className="nav-header">
          <button className="nav-back" onClick={pop}>←</button>
          <h1>{editing ? 'Editar plan' : 'Agregar plan'}</h1>
          <button className="nav-back" style={{ color: 'var(--sage-strong)', fontWeight: 700 }} onClick={save} disabled={!name.trim()}>
            ✓
          </button>
        </div>

        <div className="field">
          <label>¿Qué plan tienes en mente?</label>
          <input placeholder="Escribe el nombre del plan" value={name} onChange={(e) => setName(e.target.value)} autoFocus={!editing} />
        </div>

        <div className="field">
          <label>Emoji</label>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                style={{
                  fontSize: 22, width: 42, height: 42, flexShrink: 0,
                  borderRadius: 12,
                  background: emoji === e ? 'var(--sage-soft)' : 'var(--surface-2)',
                  border: `1.5px solid ${emoji === e ? 'var(--sage)' : 'transparent'}`,
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Descripción corta</label>
          <textarea placeholder="¿De qué se trata este plan?" value={description} onChange={(e) => setDescription(e.target.value)} style={{ minHeight: 54 }} />
        </div>

        <div className="field">
          <label>¿Dónde?</label>
          <input placeholder="Ubicación" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>

        <div className="field">
          <label>Tiempo estimado</label>
          <div className="segmented">
            {([
              [60, '1 h'], [120, '2 h'], [180, '2–3 h'], [300, 'Tarde'], [480, 'Día'],
            ] as [number, string][]).map(([v, l]) => (
              <button key={v} className={durationMin === v ? 'on' : ''} onClick={() => setDurationMin(v)}>{l}</button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Costo</label>
          <div className="segmented">
            {([1, 2, 3] as Cost[]).map((c) => (
              <button key={c} className={cost === c ? 'on' : ''} onClick={() => setCost(c)}>{'$'.repeat(c)}</button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Nivel de energía</label>
          <div className="segmented">
            {(['baja', 'media', 'alta'] as Energy[]).map((e) => (
              <button key={e} className={energy === e ? 'on' : ''} onClick={() => setEnergy(e)}>
                {e === 'baja' ? '🛋️ Baja' : e === 'media' ? '🚶 Media' : '⚡ Alta'}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Lugar</label>
          <div className="segmented">
            {(['casa', 'mixto', 'exterior'] as Setting[]).map((s) => (
              <button key={s} className={setting === s ? 'on' : ''} onClick={() => setSetting(s)}>
                {s === 'casa' ? '🏠 Casa' : s === 'mixto' ? '🔀 Mixto' : '🌆 Exterior'}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>¿Funciona con lluvia?</label>
          <div className="segmented">
            <button className={goodForRain ? 'on' : ''} onClick={() => setGoodForRain(true)}>🌧️ Sí</button>
            <button className={!goodForRain ? 'on' : ''} onClick={() => setGoodForRain(false)}>☀️ Mejor con sol</button>
          </div>
        </div>

        <div className="field">
          <label>Categorías</label>
          <div className="chip-row" style={{ marginTop: 4 }}>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`chip${categories.includes(c.id) ? ' selected' : ''}`}
                onClick={() => setCategories(toggleIn(categories, c.id))}
              >
                {c.emoji} {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>¿Para qué ánimo funciona?</label>
          <div className="chip-row" style={{ marginTop: 4 }}>
            {MOODS.map((m) => (
              <button
                key={m.id}
                className={`chip${moods.includes(m.id) ? ' selected' : ''}`}
                onClick={() => setMoods(toggleIn(moods, m.id))}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Etiquetas</label>
          <input placeholder="sushi, anime, noche (separadas por coma)" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>

        <div className="field">
          <label>Notas</label>
          <textarea placeholder="Notas opcionales…" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <button className="btn-primary" style={{ marginTop: 8 }} onClick={save} disabled={!name.trim()}>
          {editing ? 'Guardar cambios' : 'Agregar a nuestra lista'}
        </button>
      </div>
    </div>
  );
}
