import {
  BookOpen,
  Building2,
  CalendarClock,
  Library,
  CircleHelp,
  Download,
  Radio,
  Save,
  TrainFront,
  Truck,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { GameState } from '../../shared/types';
import { loadGame, saveGame } from '../../persistence/save';
import type { AppCtx } from './derive';
import type { InspectorTab } from './useAppUi';
import { HeaderOperations } from './HeaderOperations';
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

function TabButton({
  ctx,
  tab,
  children,
}: {
  ctx: AppCtx;
  tab: InspectorTab;
  children: ReactNode;
}) {
  const { nav } = ctx.ui;
  return (
    <button
      className={nav.tab === tab ? 'active' : ''}
      onClick={() => nav.setTab(tab)}
    >
      {children}
    </button>
  );
}

function MainNav({ ctx }: { ctx: AppCtx }) {
  const { nav } = ctx.ui;
  const interlocking = ctx.sel.interlocking;
  return (
    <nav aria-label="Hauptnavigation">
      <button
        className={nav.tab === 'betrieb' && !interlocking ? 'active' : ''}
        onClick={() => nav.setTab('betrieb')}
      >
        <Radio size={15} />
        Betrieb
      </button>
      <TabButton ctx={ctx} tab="fahrzeuge">
        <TrainFront size={15} />
        Fahrzeuge{' '}
        <span className="nav-count">
          {Object.keys(ctx.state.vehicles).length}
        </span>
      </TabButton>
      <InterlockingTab
        ctx={ctx}
        active={!!interlocking && nav.tab === 'betrieb'}
      />
      <SecondaryTabs ctx={ctx} />
    </nav>
  );
}

function SecondaryTabs({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <TabButton ctx={ctx} tab="fahrplan">
        <CalendarClock size={15} />
        Fahrplan
      </TabButton>
      <button onClick={() => ctx.ui.panels.setCatalog(true)}>
        <Library size={15} />
        Katalog
      </button>
      <TabButton ctx={ctx} tab="auftraege">
        <Truck size={15} />
        Aufträge
      </TabButton>
      <TabButton ctx={ctx} tab="handbuch">
        <BookOpen size={15} />
        Handbuch
      </TabButton>
    </>
  );
}

function useSaveActions(ctx: AppCtx, restore: (s: GameState) => void) {
  const save = async () => {
    try {
      await saveGame(ctx.state);
      ctx.ui.notify('Spielstand lokal gespeichert.');
    } catch (e) {
      ctx.ui.notify(`Speichern fehlgeschlagen: ${String(e)}`);
    }
  };
  const load = async () => {
    try {
      restore(await loadGame());
      ctx.ui.nav.setMode('select');
      ctx.ui.notify('Spielstand geladen.');
    } catch (e) {
      ctx.ui.notify(e instanceof Error ? e.message : String(e));
    }
  };
  return { save, load };
}

function TopActions({
  ctx,
  restore,
}: {
  ctx: AppCtx;
  restore: (s: GameState) => void;
}) {
  const { save, load } = useSaveActions(ctx, restore);
  return (
    <div className="top-actions">
      <button
        className="icon-button"
        title="Spielstand speichern"
        aria-label="Spielstand speichern"
        onClick={() => void save()}
      >
        <Save size={18} />
      </button>
      <button
        className="icon-button"
        title="Spielstand laden"
        aria-label="Spielstand laden"
        onClick={() => void load()}
      >
        <Download size={18} />
      </button>
      <HelpButton ctx={ctx} />
    </div>
  );
}

function HelpButton({ ctx }: { ctx: AppCtx }) {
  return (
    <button
      className="icon-button"
      title="Hilfe"
      aria-label="Hilfe"
      onClick={() => ctx.ui.panels.setHelp(true)}
    >
      <CircleHelp size={18} />
    </button>
  );
}

export function AppHeader({
  ctx,
  restore,
}: {
  ctx: AppCtx;
  restore: (s: GameState) => void;
}) {
  return (
    <header className="topbar">
      <Brand ctx={ctx} />
      <MainNav ctx={ctx} />
      <HeaderOperations ctx={ctx} />
      <TopActions ctx={ctx} restore={restore} />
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
