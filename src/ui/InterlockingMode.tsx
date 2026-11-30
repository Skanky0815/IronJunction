import type { Command, GameState } from '../shared/types';
export function InterlockingMode({
  state,
  label = 'Stellwerksbedienung',
  command,
}: {
  state: GameState;
  label?: string;
  command: (c: Command) => void;
}) {
  return (
    <label className="interlocking-mode">
      Stellwerk{' '}
      <select
        aria-label={label}
        value={state.interlockingMode}
        disabled={
          state.reservations.length > 0 || state.preparedRoutes.length > 0
        }
        title={
          state.reservations.length || state.preparedRoutes.length
            ? 'Vor Wechsel alle Fahrstraßen auflösen.'
            : 'Automatisch stellt Fahrwege; manuell bedienst du die Hebel und Fahrstraßen.'
        }
        onChange={(e) =>
          command({
            type: 'interlockingMode',
            mode: e.target.value as 'manual' | 'automatic',
          })
        }
      >
        <option value="manual">Manuell</option>
        <option value="automatic">Automatisch</option>
      </select>
    </label>
  );
}
