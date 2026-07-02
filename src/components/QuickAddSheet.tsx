import { useState } from 'react';
import { Sheet } from './Sheet';
import { quickAddPlan } from '../db/repo';
import { useNav } from '../nav/Navigation';

/**
 * Agregar una idea en segundos: solo el nombre.
 * El resto se puede completar después desde el detalle.
 */
export function QuickAddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { push } = useNav();
  const [name, setName] = useState('');

  const save = async (thenEdit: boolean) => {
    if (!name.trim()) return;
    const id = await quickAddPlan(name.trim());
    setName('');
    onClose();
    if (thenEdit) push('editar', { id });
  };

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 21, fontWeight: 800, textAlign: 'center' }}>💡 Nueva idea</h2>
      <p style={{ textAlign: 'center', color: 'var(--ink-2)', fontSize: 14, margin: '6px 0 20px' }}>
        Escríbela antes de que se escape. Los detalles pueden esperar.
      </p>
      <div className="field">
        <input
          placeholder="Ej. Picnic nocturno en la playa"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save(false)}
          autoFocus
        />
      </div>
      <button className="btn-primary" onClick={() => save(false)} disabled={!name.trim()}>
        Guardar idea ✨
      </button>
      <button className="btn-ghost" onClick={() => save(true)} disabled={!name.trim()}>
        Guardar y completar detalles
      </button>
    </Sheet>
  );
}
