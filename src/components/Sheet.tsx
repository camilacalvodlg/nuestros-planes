import { useEffect, useRef, useState, type ReactNode } from 'react';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

const CLOSE_ANIM_MS = 270;

/**
 * Bottom sheet estilo iOS.
 * Animado con CSS (robusto incluso con rAF throttled) y con
 * gesto nativo de swipe-down para cerrar.
 */
export function Sheet({ open, onClose, children }: SheetProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const dragDelta = useRef(0);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
    } else if (mounted) {
      setClosing(true);
      const t = setTimeout(() => { setMounted(false); setClosing(false); }, CLOSE_ANIM_MS);
      return () => clearTimeout(t);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;

  const onTouchStart = (e: React.TouchEvent) => {
    dragStart.current = e.touches[0].clientY;
    dragDelta.current = 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (dragStart.current === null || !sheetRef.current) return;
    const delta = Math.max(0, e.touches[0].clientY - dragStart.current);
    dragDelta.current = delta;
    sheetRef.current.style.transform = `translateY(${delta}px)`;
    sheetRef.current.style.animation = 'none';
  };
  const onTouchEnd = () => {
    if (!sheetRef.current) return;
    if (dragDelta.current > 110) {
      onClose();
    } else {
      sheetRef.current.style.transform = '';
      sheetRef.current.style.animation = '';
    }
    dragStart.current = null;
    dragDelta.current = 0;
  };

  return (
    <>
      <div
        className={`sheet-backdrop${closing ? ' closing' : ''}`}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className={`sheet${closing ? ' closing' : ''}`}
      >
        <div
          className="sheet-grabber"
          style={{ padding: '10px 40px', margin: '-6px auto 8px', boxSizing: 'content-box', backgroundClip: 'content-box' }}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        />
        <div className="sheet-scroll">{children}</div>
      </div>
    </>
  );
}
