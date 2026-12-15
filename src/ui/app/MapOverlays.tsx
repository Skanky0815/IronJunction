import { Albrecht } from '../tutorial/Albrecht';
import { tutorialActive } from './scene';
import { FpsCounter } from './FpsCounter';
import { JumpBar } from '../jump/JumpBar';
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
  X,
} from 'lucide-react';
import type { AppCtx } from './derive';
import { RadioToasts } from '../radio/RadioToasts';
import { PauseHint } from './PauseHint';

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

function MapButton({
  label,
  Icon,
  run,
}: {
  label: string;
  Icon: typeof Plus;
  run: () => void;
}) {
  return (
    <button
      data-guide={Icon === Plus ? 'zoom' : undefined}
      className="icon-button"
      aria-label={label}
      onClick={run}
    >
      <Icon size={17} />
    </button>
  );
}

export function ZoomControls({ ctx }: { ctx: AppCtx }) {
  const { controls } = ctx;
  return (
    <div className="zoom-controls">
      <MapButton
        label="Vergrößern"
        Icon={Plus}
        run={() => controls.current?.zoom(1.25)}
      />
      <MapButton
        label="Verkleinern"
        Icon={Minus}
        run={() => controls.current?.zoom(0.8)}
      />
      <span />
      <MapButton
        label="Ansicht zurücksetzen"
        Icon={Crosshair}
        run={() => controls.current?.fit()}
      />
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
          className="icon-button"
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

const INSTRUCTIONS = {
  route: [
    'Fahrziel wählen',
    'Auf einen Punkt im Gleisnetz klicken',
    'Zielauswahl abbrechen',
  ],
  pick: [
    'Rangierschritt wählen',
    'Wagen, Gleis, Ladegleis, Wasserkran oder Bekohlung · der Hinweis am Zeiger zeigt die Aktion',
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
        className="icon-button compact"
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
      <RadioToasts ctx={ctx} />
      <PauseHint ctx={ctx} />
      <MapLegend />
      <ZoomControls ctx={ctx} />
      {tutorialActive() && <Albrecht ctx={ctx} />}
      {(!tutorialActive() || ctx.ui.nav.mode !== 'select') && (
        <MapInstruction ctx={ctx} />
      )}
      <JumpBar ctx={ctx} />
      {ctx.ui.view.showFps && <FpsCounter />}
      <div className="scale">
        <span />
        {ctx.ui.panels.mapScale} m
      </div>
    </>
  );
}
