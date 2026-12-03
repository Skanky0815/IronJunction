import { Crosshair, Flag, Hand, Minus, Plus, Video, X } from 'lucide-react';
import type { AppCtx } from './derive';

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
    </div>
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
      {following ? `Folgt ${vehicleLabel(ctx, following)}` : 'Verfolgen'}
      {following && <X size={13} />}
    </button>
  );
}

function MapInstruction({ ctx }: { ctx: AppCtx }) {
  const { mode, setMode } = ctx.ui.nav;
  return (
    <div className={`map-instruction ${mode === 'route' ? 'highlight' : ''}`}>
      <span className="instruction-icon">
        {mode === 'route' ? <Flag size={17} /> : <Hand size={17} />}
      </span>
      {mode === 'route' ? (
        <>
          <b>Fahrziel wählen</b>
          <span>Auf einen Punkt im Gleisnetz klicken</span>
          <button
            aria-label="Zielauswahl abbrechen"
            onClick={() => setMode('select')}
          >
            <X size={15} />
          </button>
        </>
      ) : (
        <>
          <b>Karte erkunden</b>
          <span>Ziehen zum Verschieben · Mausrad zum Zoomen</span>
        </>
      )}
    </div>
  );
}

export function MapOverlays({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <MapBadge ctx={ctx} />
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
