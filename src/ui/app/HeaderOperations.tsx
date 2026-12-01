import { ChevronDown, Pause, Play } from 'lucide-react';
import type { AppCtx } from './derive';
import { clock } from './derive';

function PauseButton({ ctx }: { ctx: AppCtx }) {
  const { state, command } = ctx;
  return (
    <button
      aria-label={
        state.paused ? 'Simulation fortsetzen' : 'Simulation pausieren'
      }
      className="pause-button"
      onClick={() => command({ type: 'pause' })}
    >
      {state.paused ? (
        <Play size={16} fill="currentColor" />
      ) : (
        <Pause size={16} fill="currentColor" />
      )}
    </button>
  );
}

function SpeedControls({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="speed-controls">
      {[1, 2, 4, 8].map((n) => (
        <button
          key={n}
          className={ctx.state.speed === n ? 'active' : ''}
          onClick={() => ctx.command({ type: 'speed', speed: n })}
        >
          {n}×
        </button>
      ))}
    </div>
  );
}

function TimeControl({ ctx }: { ctx: AppCtx }) {
  const { time } = ctx.state;
  return (
    <div className="time-control">
      <PauseButton ctx={ctx} />
      <div className="clock">
        <b>{clock(time)}</b>
        <span>
          TAG {String(Math.floor(time / 86400) + 1).padStart(2, '0')} ·
          BETRIEBSZEIT
        </span>
      </div>
      <SpeedControls ctx={ctx} />
    </div>
  );
}

export function HeaderOperations({ ctx }: { ctx: AppCtx }) {
  const latest = ctx.state.events.at(-1)!;
  const { panels } = ctx.ui;
  return (
    <div className="header-operations" aria-label="Betriebssteuerung">
      <TimeControl ctx={ctx} />
      <button
        className={`event-summary ${latest.kind}`}
        aria-label="Betriebsprotokoll öffnen"
        title={latest.message}
        onClick={() => panels.setLogOpen(!panels.logOpen)}
      >
        <span className="event-light" />
        <span>Log</span>
        <ChevronDown size={14} />
      </button>
    </div>
  );
}
