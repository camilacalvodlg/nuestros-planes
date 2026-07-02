import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NavProvider, useNav, type TabId, type StackEntry } from './nav/Navigation';
import { ensureSeeded } from './data/seed';
import { HomeScreen } from './screens/HomeScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { TodayScreen } from './screens/TodayScreen';
import { MemoriesScreen } from './screens/MemoriesScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SurpriseScreen } from './screens/SurpriseScreen';
import { PlanDetailScreen } from './screens/PlanDetailScreen';
import { PlanEditScreen } from './screens/PlanEditScreen';
import { ListScreen } from './screens/ListScreen';
import { TripsScreen, TripDetailScreen } from './screens/TripsScreen';
import { StatsScreen } from './screens/StatsScreen';
import { QuickAddSheet } from './components/QuickAddSheet';

const TABS: { id: TabId; icon: string; label: string }[] = [
  { id: 'inicio', icon: '🏡', label: 'Inicio' },
  { id: 'explorar', icon: '🔍', label: 'Explorar' },
  { id: 'hoy', icon: '', label: '' },
  { id: 'recuerdos', icon: '📖', label: 'Recuerdos' },
  { id: 'perfil', icon: '👥', label: 'Perfil' },
];

function TabScreen({ tab }: { tab: TabId }) {
  switch (tab) {
    case 'inicio': return <HomeScreen />;
    case 'explorar': return <ExploreScreen />;
    case 'hoy': return <TodayScreen />;
    case 'recuerdos': return <MemoriesScreen />;
    case 'perfil': return <ProfileScreen />;
  }
}

function StackScreen({ entry }: { entry: StackEntry }) {
  const params = entry.params ?? {};
  switch (entry.name) {
    case 'plan': return <PlanDetailScreen id={params.id as number} />;
    case 'editar': return <PlanEditScreen id={params.id as number | undefined} />;
    case 'lista': return <ListScreen mode={params.mode as string} />;
    case 'sorprendenos': return <SurpriseScreen />;
    case 'viajes': return <TripsScreen />;
    case 'viaje': return <TripDetailScreen id={params.id as number} />;
    case 'stats': return <StatsScreen />;
    case 'recuerdos-all': return <MemoriesScreen pushed />;
    default: return null;
  }
}

function Shell() {
  const { tab, setTab, stack, push } = useNav();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <div className="phone">
      {/* Pantalla base del tab activo (animación CSS, robusta ante rAF throttled) */}
      <div key={tab} className="screen tab-anim">
        <TabScreen tab={tab} />
      </div>

      {/* Stack de pantallas empujadas (push estilo iOS con animación CSS) */}
      {stack.map((entry) => (
        <div key={entry.key} className={`stack-screen${entry.exiting ? ' exiting' : ''}`}>
          <StackScreen entry={entry} />
        </div>
      ))}

      {/* FAB para agregar ideas rápido */}
      {stack.length === 0 && tab !== 'hoy' && (
        <motion.button
          className="fab pop-in"
          whileTap={{ scale: 0.85 }}
          onClick={() => setQuickAddOpen(true)}
          aria-label="Agregar idea"
        >
          ＋
        </motion.button>
      )}

      {/* Tab bar */}
      {stack.length === 0 && (
        <nav className="tabbar">
          {TABS.map((t) =>
            t.id === 'hoy' ? (
              <button key={t.id} className="tab-dice" onClick={() => setTab('hoy')} aria-label="¿Qué hacemos hoy?">
                🎲
              </button>
            ) : (
              <button
                key={t.id}
                className={`tab-item${tab === t.id ? ' active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span className="tab-icon" style={{ filter: tab === t.id ? 'none' : 'grayscale(1) opacity(0.55)' }}>
                  {t.icon}
                </span>
                {t.label}
              </button>
            ),
          )}
        </nav>
      )}

      <QuickAddSheet open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureSeeded().then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="phone" style={{ display: 'grid', placeItems: 'center' }}>
        <motion.div
          style={{ fontSize: 52 }}
          animate={{ rotate: [0, 12, -12, 0] }}
          transition={{ duration: 1.1, repeat: Infinity }}
        >
          🎲
        </motion.div>
      </div>
    );
  }

  return (
    <NavProvider>
      <Shell />
    </NavProvider>
  );
}
