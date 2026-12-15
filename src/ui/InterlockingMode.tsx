import type { Command, GameState } from '../shared/types';

function modeTitle(state: GameState) {
  return state.reservations.length || state.preparedRoutes.length
    ? 'Vor Wechsel alle Fahrstraßen auflösen.'
    : 'Automatisch stellt Fahrwege; manuell bedienst du die Hebel und Fahrstraßen.';
}

const modeCommand = (mode: string): Command => ({
  type: 'interlockingMode',
  mode: mode as 'manual' | 'automatic',
});

export function InterlockingMode({
  state,
  label = 'Stellwerksbedienung',
  command,
  guide,
}: {
  guide?: string;
  state: GameState;
  label?: string;
  command: (c: Command) => void;
}) {
  const busy = state.reservations.length > 0 || state.preparedRoutes.length > 0;
  return (
    <label className="interlocking-mode">
      Stellwerk{' '}
      <select
        data-guide={guide}
        aria-label={label}
        value={state.interlockingMode}
        disabled={busy}
        title={modeTitle(state)}
        onChange={(e) => command(modeCommand(e.target.value))}
      >
        <option value="manual">Manuell</option>
        <option value="automatic">Automatisch</option>
      </select>
    </label>
  );
}
