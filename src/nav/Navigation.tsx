import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';

export type TabId = 'inicio' | 'explorar' | 'hoy' | 'recuerdos' | 'perfil';

export interface StackEntry {
  key: number;
  name: string;
  params?: Record<string, unknown>;
  exiting?: boolean;
}

interface NavState {
  tab: TabId;
  stack: StackEntry[];
  setTab: (t: TabId) => void;
  push: (name: string, params?: Record<string, unknown>) => void;
  pop: () => void;
  popAll: () => void;
}

const NavContext = createContext<NavState | null>(null);

let keyCounter = 1;
const POP_ANIM_MS = 300;

export function NavProvider({ children }: { children: ReactNode }) {
  const [tab, setTabState] = useState<TabId>('inicio');
  const [stack, setStack] = useState<StackEntry[]>([]);
  const popping = useRef(false);

  const setTab = useCallback((t: TabId) => {
    setTabState(t);
    setStack([]);
    popping.current = false;
  }, []);

  const push = useCallback((name: string, params?: Record<string, unknown>) => {
    const key = keyCounter++;
    setStack((s) => [...s, { key, name, params }]);
  }, []);

  // Pop en dos fases: marca la pantalla como saliente (animación CSS)
  // y la elimina al terminar. No depende de requestAnimationFrame.
  const pop = useCallback(() => {
    if (popping.current) return;
    popping.current = true;
    setStack((s) => {
      const live = s.filter((e) => !e.exiting);
      if (live.length === 0) { popping.current = false; return s; }
      const target = live[live.length - 1];
      return s.map((e) => (e.key === target.key ? { ...e, exiting: true } : e));
    });
    setTimeout(() => {
      setStack((s) => s.filter((e) => !e.exiting));
      popping.current = false;
    }, POP_ANIM_MS);
  }, []);

  const popAll = useCallback(() => {
    setStack([]);
    popping.current = false;
  }, []);

  return (
    <NavContext.Provider value={{ tab, stack, setTab, push, pop, popAll }}>
      {children}
    </NavContext.Provider>
  );
}

export function useNav(): NavState {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error('useNav fuera de NavProvider');
  return ctx;
}
