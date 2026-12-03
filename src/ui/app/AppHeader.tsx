import {
  BookOpen,
  Building2,
  CalendarClock,
  Library,
  Settings2,
  TrainFront,
  Truck,
  Factory,
  Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { AppCtx } from './derive';
import type { InspectorTab } from './useAppUi';
import { HeaderOperations } from './HeaderOperations';
import { SCENE } from './scene';
import { useShortcut } from '../keyboard/useShortcut';
import { mark } from '../ledger/format';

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

type NavItem =
  'fahrplan' | 'auftraege' | 'kasse' | 'stellwerke' | 'betriebe' | 'fahrzeuge';

const DIALOG_NAV = {
  timetable: 'fahrplan',
  orders: 'auftraege',
  cashbook: 'kasse',
} as const;

function activeNav(ctx: AppCtx): NavItem | null {
  const { tab, selection } = ctx.ui.nav;
  const dialog = ctx.ui.panels.serviceDialog;
  if (dialog) return DIALOG_NAV[dialog];
  if (ctx.ui.panels.industryDialog) return 'betriebe';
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
      onClick={() => {
        ctx.ui.panels.setServiceDialog(null);
        ctx.ui.panels.setIndustryDialog(null);
        ctx.ui.nav.setTab(tab);
      }}
    >
      {children}
    </button>
  );
}

function DialogButton({
  ctx,
  item,
  children,
}: {
  ctx: AppCtx;
  item: 'fahrplan' | 'auftraege';
  children: ReactNode;
}) {
  const dialog = item === 'fahrplan' ? 'timetable' : 'orders';
  const open = ctx.ui.panels.serviceDialog === dialog;
  return (
    <button
      className={navClass(ctx, item, true)}
      aria-current={open ? 'page' : undefined}
      aria-haspopup="dialog"
      onClick={() => {
        ctx.ui.panels.setIndustryDialog(null);
        ctx.ui.panels.setServiceDialog(open ? null : dialog);
      }}
    >
      {children}
    </button>
  );
}

function CashbookButton({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const open = panels.serviceDialog === 'cashbook';
  const balance = ctx.state.ledger.balance;
  return (
    <button
      className={`${navClass(ctx, 'kasse')} cashbook-nav`}
      aria-current={open ? 'page' : undefined}
      aria-haspopup="dialog"
      aria-label={`Kassenbuch · Kassenbestand ${mark(balance, 0)}`}
      title="Kassenbuch"
      onClick={() => {
        panels.setIndustryDialog(null);
        panels.setServiceDialog(open ? null : 'cashbook');
      }}
    >
      <Wallet size={15} />
      Kasse{' '}
      <span className={`nav-count ${balance < 0 ? 'negative' : ''}`}>
        {mark(balance, 0)}
      </span>
    </button>
  );
}

function CatalogButton({ ctx }: { ctx: AppCtx }) {
  const open = () => {
    ctx.ui.panels.setServiceDialog(null);
    ctx.ui.panels.setIndustryDialog(null);
    ctx.ui.panels.setCatalog(true);
  };
  return (
    <button
      className="icon-button"
      title="Fahrzeugkatalog"
      aria-label="Katalog"
      onClick={open}
    >
      <Library size={18} />
    </button>
  );
}

function MainNav({ ctx }: { ctx: AppCtx }) {
  return (
    <nav aria-label="Hauptnavigation">
      <span className="nav-primary">
        <DialogButton ctx={ctx} item="fahrplan">
          <CalendarClock size={15} />
          Fahrplan
        </DialogButton>
        <DialogButton ctx={ctx} item="auftraege">
          <Truck size={15} />
          Aufträge
        </DialogButton>
      </span>
      <InterlockingTab ctx={ctx} />
      <IndustriesTab ctx={ctx} />
      <CashbookButton ctx={ctx} />
      <TabButton ctx={ctx} tab="fahrzeuge">
        <TrainFront size={15} />
        Fahrzeuge{' '}
        <span className="nav-count">
          {Object.keys(ctx.state.vehicles).length}
        </span>
      </TabButton>
    </nav>
  );
}

function TopActions({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  return (
    <div className="top-actions">
      <CatalogButton ctx={ctx} />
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

function IndustriesTab({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const active = activeNav(ctx) === 'betriebe';
  const toggle = () => {
    panels.setServiceDialog(null);
    panels.setIndustryDialog(panels.industryDialog ? null : 'saw');
  };
  return (
    <button
      className={active ? 'active' : ''}
      aria-current={active ? 'page' : undefined}
      aria-haspopup="dialog"
      onClick={toggle}
    >
      <Factory size={15} />
      Betriebe
    </button>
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
