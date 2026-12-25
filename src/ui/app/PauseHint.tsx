import { Pause, Play } from 'lucide-react';
import type { AppCtx } from './derive';
import type { PauseReason } from './pause-guard';
import { ACTIONS } from '../keyboard/actions';
import { keysFor, useBindings } from '../keyboard/bindings';
import { keysLabel } from '../keyboard/keys';
import { developmentLevel, tutorialActive } from '../../test-levels/requested';

const REASONS: Record<PauseReason, string> = {
  start: 'Das Spiel startet pausiert.',
  background: 'Angehalten, während das Spiel im Hintergrund war.',
  options: 'Angehalten, während die Optionen offen waren.',
  manual: 'Die Simulation steht still.',
};

function pauseKeys() {
  const action = ACTIONS.find((a) => a.id === 'pause');
  return action ? keysFor(action) : [];
}

export function PauseHint({ ctx }: { ctx: AppCtx }) {
  useBindings();
  const { pauseHint, mapReady } = ctx.ui.panels;
  if (!mapReady || !ctx.state.paused || ctx.ui.menu.menu) return null;
  if (ctx.state.linked) return null;
  if (!pauseHint && (developmentLevel() || tutorialActive())) return null;
  const reason = pauseHint ?? 'manual';
  const keys = pauseKeys();
  return (
    <div className="pause-hint" role="status" aria-label="Spiel pausiert">
      <Pause size={18} aria-hidden="true" />
      <div>
        <b>Spiel pausiert</b>
        <span>
          {REASONS[reason]} Fortsetzen mit ▶ oben rechts
          {keys.length ? ` oder der Taste ${keysLabel(keys)}` : ''}.
        </span>
      </div>
      <button
        type="button"
        className="secondary"
        onClick={() => ctx.command({ type: 'pause' })}
      >
        <Play size={14} fill="currentColor" aria-hidden="true" />
        Fortsetzen
      </button>
    </div>
  );
}
