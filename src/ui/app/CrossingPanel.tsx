import { ChevronRight, Crosshair, GitBranch } from 'lucide-react';
import type { TrackCrossing } from '../../shared/types';
import { TRACK_GAUGE } from '../../simulation/trackwork';
import { crossingLockReason } from '../../simulation/signalling';
import type { AppCtx } from './derive';

type Props = { ctx: AppCtx; crossing: TrackCrossing };

function CrossingDiagram({ ctx, crossing }: Props) {
  return (
    <div className="crossing-diagram">
      <svg viewBox="0 0 180 110" aria-label="Gleiskreuzung ohne Abzweig">
        <path
          d="M15 49H165 M15 61H165 M67 12L103 98 M79 12L115 98"
          stroke="#84937b"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M68 45H85 M95 65H112 M81 36L87 50 M96 60L102 74"
          stroke="#bd9a57"
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <span>
        {crossingLockReason(ctx.state, crossing.id) || 'Kreuzungsbereich frei'}
      </span>
    </div>
  );
}

const crossingAngle = (crossing: TrackCrossing) =>
  (
    (Math.acos(
      Math.abs(Math.cos(crossing.members[0].angle - crossing.members[1].angle)),
    ) *
      180) /
    Math.PI
  ).toFixed(1);

function CrossingSpecs({ crossing }: { crossing: TrackCrossing }) {
  return (
    <dl className="specs geometry-specs">
      <div>
        <dt>Kreuzungswinkel</dt>
        <dd>{crossingAngle(crossing)}°</dd>
      </div>
      <div>
        <dt>Spurweite</dt>
        <dd>{TRACK_GAUGE.toFixed(3)} m</dd>
      </div>
      <div>
        <dt>Gleisverbindungen</dt>
        <dd>Nur gerade Durchfahrt</dd>
      </div>
    </dl>
  );
}

function CrossedTracks({ ctx, crossing }: Props) {
  return (
    <div className="switch-list">
      {crossing.members.map((m) => (
        <button
          key={m.edgeId}
          onClick={() => ctx.ui.select({ kind: 'track', id: m.edgeId })}
        >
          <GitBranch size={16} />
          <span>{ctx.state.network.edges[m.edgeId].name}</span>
          <ChevronRight size={14} />
        </button>
      ))}
    </div>
  );
}

export function CrossingPanel({ ctx, crossing }: Props) {
  return (
    <div className="panel-content geometry-panel">
      <span className="type-pill">GLEISKREUZUNG · OHNE ABBIEGEN</span>
      <h2>{crossing.id} · Werkskreuzung</h2>
      <p className="panel-description">
        Zwei unabhängige Gleise kreuzen sich niveaugleich. Der gemeinsame
        Kreuzungsbereich wird exklusiv gesichert.
      </p>
      <CrossingDiagram ctx={ctx} crossing={crossing} />
      <button
        className="primary full"
        onClick={() => ctx.controls.current?.focus(crossing.point)}
      >
        <Crosshair size={16} />
        Kreuzung im Detail
      </button>
      <CrossingSpecs crossing={crossing} />
      <div className="section-title">GEKREUZTE GLEISE</div>
      <CrossedTracks ctx={ctx} crossing={crossing} />
      <p className="subtle">
        Radlenker und Herzstücke sind aus den Schienenlinien abgeleitet. Die
        Freigabe erfolgt nach der hintersten Fahrzeugkante außerhalb des
        Konfliktbereichs.
      </p>
    </div>
  );
}
