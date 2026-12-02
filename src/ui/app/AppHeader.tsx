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

function TabButton({
  ctx,
  tab,
  primary = false,
  children,
}: {
  ctx: AppCtx;
  tab: InspectorTab;
  primary?: boolean;
  children: ReactNode;
}) {
  const { nav } = ctx.ui;
  const active = nav.tab === tab && !ctx.sel.interlocking;
  return (
    <button
      className={`${active ? 'active' : ''} ${primary ? 'primary-tab' : ''}`}
      onClick={() => nav.setTab(tab)}
    >
      {children}
    </button>
  );
}

function MainNav({ ctx }: { ctx: AppCtx }) {
  const { nav } = ctx.ui;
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
      <InterlockingTab
        ctx={ctx}
        active={!!ctx.sel.interlocking && nav.tab === 'betrieb'}
      />
      <TabButton ctx={ctx} tab="fahrzeuge">
        <TrainFront size={15} />
        Fahrzeuge{' '}
        <span className="nav-count">
          {Object.keys(ctx.state.vehicles).length}
        </span>
      </TabButton>
      <DialogTabs ctx={ctx} />
    </nav>
  );
}

function DialogTabs({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  return (
    <>
      <button onClick={() => panels.setCatalog(true)}>
        <Library size={15} />
        Katalog
      </button>
    </>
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

function InterlockingTab({ ctx, active }: { ctx: AppCtx; active: boolean }) {
  const shortcut = useShortcut('interlocking', 'Stellwerkleiste öffnen');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className={active ? 'active' : ''}
      onClick={() => ctx.ui.select({ kind: 'interlocking', id: 'Fw' })}
    >
      <Building2 size={15} />
      Stellwerke
    </button>
  );
}
