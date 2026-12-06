import {
  ChevronsDown,
  ChevronsUp,
  Crosshair,
  Flag,
  Hand,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Video,
  X,
} from 'lucide-react';
import type { AppCtx } from './derive';
import { RadioToasts } from '../radio/RadioToasts';
import { PauseHint } from './PauseHint';

function MapBadge({ ctx }: { ctx: AppCtx }) {
  const { state } = ctx;
  const moving = state.reservations.filter((r) => r.phase === 'active').length;
  return (
    <div className="map-badge">
      <span className="live-dot" />
      {state.paused ? 'Simulation pausiert' : 'Betrieb läuft'}
      <span className="map-badge-line" />
      {moving} {moving === 1 ? 'Fahrt' : 'Fahrten'} aktiv
    </div>
  );
}

function MapLegend() {
  return (
    <div className="map-legend">
      <span>
        <i className="legend-line" />
        Gleisnetz
      </span>
      <span>
        <i className="legend-dot" />
        Weiche
      </span>
      <span>
        <i className="legend-vehicle" />
        Fahrzeug
      </span>
    </div>
  );
}

function ZoomControls({ ctx }: { ctx: AppCtx }) {
  const { controls } = ctx;
  return (
    <div className="zoom-controls">
      <button
        aria-label="Vergrößern"
        onClick={() => controls.current?.zoom(1.25)}
      >
        <Plus size={17} />
      </button>
      <button
        aria-label="Verkleinern"
        onClick={() => controls.current?.zoom(0.8)}
      >
        <Minus size={17} />
      </button>
      <span />
      <button
        aria-label="Ansicht zurücksetzen"
        onClick={() => controls.current?.fit()}
      >
        <Crosshair size={17} />
      </button>
      <span />
      <ViewButtons ctx={ctx} />
    </div>
  );
}

const VIEW_BUTTONS = [
  {
    label: 'Ansicht nach links drehen',
    Icon: RotateCcw,
    run: 'rotate',
    step: -1,
  },
  {
    label: 'Ansicht nach rechts drehen',
    Icon: RotateCw,
    run: 'rotate',
    step: 1,
  },
  { label: 'Ansicht steiler', Icon: ChevronsUp, run: 'tilt', step: 1 },
  { label: 'Ansicht flacher', Icon: ChevronsDown, run: 'tilt', step: -1 },
] as const;

function ViewButtons({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      {VIEW_BUTTONS.map(({ label, Icon, run, step }) => (
        <button
          key={label}
          aria-label={label}
          title={label}
          onClick={() => ctx.controls.current?.[run](step)}
        >
          <Icon size={17} />
        </button>
      ))}
    </>
  );
}

function vehicleLabel(ctx: AppCtx, id: string) {
  const number = ctx.state.vehicles[id]?.number ?? id;
  return number.replace(/^K\.P\.E\.V\.\s*/, '');
}

function FollowControl({ ctx }: { ctx: AppCtx }) {
  const { following } = ctx.ui.panels;
  const selection = ctx.ui.nav.selection;
  const target =
    following ?? (selection?.kind === 'vehicle' ? selection.id : null);
  if (!target) return null;
  return (
    <button
      className={`follow-control ${following ? 'active' : ''}`}
      data-testid="follow-toggle"
      aria-pressed={!!following}
      title={
        following ? 'Kameraverfolgung beenden' : 'Kamera folgt dem Fahrzeug'
      }
      onClick={() => ctx.controls.current?.follow(following ? null : target)}
    >
      <Video size={14} />
      {following ? `Folgt ${vehicleLabel(ctx, following)}` : 'Lok verfolgen'}
      {following && <X size={13} />}
    </button>
  );
}

const INSTRUCTIONS = {
  route: [
    'Fahrziel wählen',
    'Auf einen Punkt im Gleisnetz klicken',
    'Zielauswahl abbrechen',
  ],
  pick: [
    'Rangierschritt wählen',
    'Wagen zum Ankuppeln oder Abstellen, Gleis zum Hinfahren',
    'Kartenwahl beenden',
  ],
} as const;

function MapInstruction({ ctx }: { ctx: AppCtx }) {
  const { mode, setMode, setPicker } = ctx.ui.nav;
  if (mode === 'select')
    return (
      <div className="map-instruction">
        <span className="instruction-icon">
          <Hand size={17} />
        </span>
        <b>Karte erkunden</b>
        <span>Ziehen zum Verschieben · Mausrad zum Zoomen</span>
      </div>
    );
  const [title, text, cancel] = INSTRUCTIONS[mode];
  return (
    <div className="map-instruction highlight">
      <span className="instruction-icon">
        <Flag size={17} />
      </span>
      <b>{title}</b>
      <span>{text}</span>
      <button
        aria-label={cancel}
        onClick={() => (setMode('select'), setPicker(null))}
      >
        <X size={15} />
      </button>
    </div>
  );
}

export function MapOverlays({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <MapBadge ctx={ctx} />
      <RadioToasts ctx={ctx} />
      <PauseHint ctx={ctx} />
      <FollowControl ctx={ctx} />
      <MapLegend />
      <ZoomControls ctx={ctx} />
      <MapInstruction ctx={ctx} />
      <div className="scale">
        <span />
        {ctx.ui.panels.mapScale} m
      </div>
    </>
  );
}
