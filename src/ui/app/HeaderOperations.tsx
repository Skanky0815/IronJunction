import { Pause, Play, ClipboardList } from 'lucide-react';
import type { AppCtx } from './derive';
import { clock } from './derive';
import { useShortcut } from '../keyboard/useShortcut';
import { unreadRadio } from '../radio/radio-view';
import { DayEndButton } from './DayEndDialog';
import { EmergencyButton } from './EmergencyDialog';

function PauseButton({ ctx }: { ctx: AppCtx }) {
  const { state, command } = ctx;
  const shortcut = useShortcut('pause', 'Pause / Fortsetzen');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      aria-label={
        state.paused ? 'Simulation fortsetzen' : 'Simulation pausieren'
      }
      className="pause-button icon-button primary"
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

function SpeedButton({ ctx, speed }: { ctx: AppCtx; speed: number }) {
  const shortcut = useShortcut(`speed-${speed}`, `Tempo ${speed}×`);
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      data-guide={speed === 2 ? 'tempo' : undefined}
      className={ctx.state.speed === speed ? 'active' : ''}
      onClick={() => ctx.command({ type: 'speed', speed })}
    >
      {speed}×
    </button>
  );
}

function SpeedControls({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="speed-controls segmented">
      {[1, 2, 4, 8].map((n) => (
        <SpeedButton key={n} ctx={ctx} speed={n} />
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
  const { panels } = ctx.ui;
  const unread = unreadRadio(ctx.state, panels.radioRead, panels.radioSeen);
  return (
    <div className="header-operations" aria-label="Betriebssteuerung">
      <TimeControl ctx={ctx} />
      <DayEndButton ctx={ctx} />
      <EmergencyButton ctx={ctx} />
      <button
        data-guide="radio"
        className={`radio-button secondary ${panels.logOpen ? 'active' : ''}`}
        aria-label={
          unread
            ? `Betriebsmeldungen öffnen, ${unread} neue ${unread === 1 ? 'Meldung' : 'Meldungen'}`
            : 'Betriebsmeldungen öffnen'
        }
        aria-pressed={panels.logOpen}
        onClick={() => panels.setLogOpen(!panels.logOpen)}
      >
        <ClipboardList size={16} />
        <span>Meldungen</span>
        {unread > 0 && <span className="radio-badge">{unread}</span>}
      </button>
    </div>
  );
}
