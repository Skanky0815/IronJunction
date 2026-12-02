import {
  BookOpen,
  Building2,
  CalendarClock,
  Library,
  Settings2,
  TrainFront,
  Truck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { AppCtx } from './derive';
import type { InspectorTab } from './useAppUi';
import { HeaderOperations } from './HeaderOperations';
import { SCENE } from './scene';
import { useShortcut } from '../keyboard/useShortcut';

function Brand({ ctx }: { ctx: AppCtx }) {
  return (
    <a
      className="brand"
      href="#"
      aria-label="Rail and Freight Startansicht"
      onClick={(e) => {
        e.preventDefault();
        ctx.ui.nav.setTab('betrieb');
        ctx.controls.current?.fit();
      }}
    >
      <span className="brand-mark">
        <TrainFront size={25} strokeWidth={1.6} />
      </span>
      <span>
        RAIL <i>&</i> FREIGHT<small>RAILWAY OPERATIONS SIMULATOR</small>
      </span>
    </a>
  );
}

function SceneName() {
  return (
    <div className="scene-name" aria-label={`Betriebsstelle ${SCENE.name}`}>
      <b>{SCENE.name}</b>
      <small>{SCENE.kind}</small>
    </div>
  );
}

type NavItem = 'fahrplan' | 'auftraege' | 'stellwerke' | 'fahrzeuge';

function activeNav(ctx: AppCtx): NavItem | null {
  const { tab, selection } = ctx.ui.nav;
  if (tab !== 'betrieb') return tab;
  if (selection?.kind === 'interlocking') return 'stellwerke';
  return selection?.kind === 'vehicle' ? 'fahrzeuge' : null;
}

function navClass(ctx: AppCtx, item: NavItem, primary = false) {
  const active = activeNav(ctx) === item;
  return [active && 'active', primary && 'primary-tab']
    .filter(Boolean)
    .join(' ');
}

function TabButton({
  ctx,
  tab,
  primary = false,
  children,
}: {
  ctx: AppCtx;
  tab: Exclude<InspectorTab, 'betrieb'>;
  primary?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      className={navClass(ctx, tab, primary)}
      aria-current={activeNav(ctx) === tab ? 'page' : undefined}
      onClick={() => ctx.ui.nav.setTab(tab)}
    >
      {children}
    </button>
  );
}

function MainNav({ ctx }: { ctx: AppCtx }) {
  return (
    <nav aria-label="Hauptnavigation">
      <span className="nav-primary">
        <TabButton ctx={ctx} tab="fahrplan" primary>
          <CalendarClock size={15} />
          Fahrplan
        </TabButton>
        <TabButton ctx={ctx} tab="auftraege" primary>
          <Truck size={15} />
          Aufträge
        </TabButton>
      </span>
      <InterlockingTab ctx={ctx} />
      <TabButton ctx={ctx} tab="fahrzeuge">
        <TrainFront size={15} />
        Fahrzeuge{' '}
        <span className="nav-count">
          {Object.keys(ctx.state.vehicles).length}
        </span>
      </TabButton>
      <button onClick={() => ctx.ui.panels.setCatalog(true)}>
        <Library size={15} />
        Katalog
      </button>
    </nav>
  );
}

function TopActions({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  return (
    <div className="top-actions">
      <HandbookButton ctx={ctx} />
      <button
        className={`icon-button ${panels.optionsOpen ? 'active' : ''}`}
        title="Optionen"
        aria-label="Optionen"
        aria-expanded={panels.optionsOpen}
        onClick={() => panels.setOptionsOpen(!panels.optionsOpen)}
      >
        <Settings2 size={18} />
      </button>
    </div>
  );
}

function HandbookButton({ ctx }: { ctx: AppCtx }) {
  return (
    <button
      className="icon-button"
      title="Handbuch"
      aria-label="Handbuch"
      onClick={() => ctx.ui.panels.setHandbook(true)}
    >
      <BookOpen size={18} />
    </button>
  );
}

export function AppHeader({ ctx }: { ctx: AppCtx }) {
  return (
    <header className="topbar">
      <Brand ctx={ctx} />
      <SceneName />
      <MainNav ctx={ctx} />
      <HeaderOperations ctx={ctx} />
      <TopActions ctx={ctx} />
    </header>
  );
}

function InterlockingTab({ ctx }: { ctx: AppCtx }) {
  const shortcut = useShortcut('interlocking', 'Stellwerkleiste öffnen');
  const active = activeNav(ctx) === 'stellwerke';
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className={active ? 'active' : ''}
      aria-current={active ? 'page' : undefined}
      onClick={() => ctx.ui.select({ kind: 'interlocking', id: 'Fw' })}
    >
      <Building2 size={15} />
      Stellwerke
    </button>
  );
}
