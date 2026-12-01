import { locate } from '../../simulation/track';
import type {
  Command,
  GameState,
  Interlocking,
  RouteReservation,
  Selection,
} from '../../shared/types';
import { ReleaseRoute } from '../RouteOperations';

type CommandFn = (command: Command) => void;

export function InterlockingNav({
  state,
  box,
  select,
}: {
  state: GameState;
  box: Interlocking;
  select: (selection: Selection) => void;
}) {
  return (
    <nav aria-label="Örtliche Stellwerke">
      {state.network.interlockings.map((b) => (
        <button
          key={b.id}
          className={b.id === box.id ? 'selected' : ''}
          aria-label={`${b.id} ${b.name}`}
          title={b.name}
          onClick={() => select({ kind: 'interlocking', id: b.id })}
        >
          {b.id}
        </button>
      ))}
    </nav>
  );
}

function DockRoute({
  state,
  r,
  command,
}: {
  state: GameState;
  r: RouteReservation;
  command: CommandFn;
}) {
  const c = state.consists.find((c) => c.id === r.consistId)!;
  const end = locate(state.network, c.path, r.end);
  return (
    <div className="dock-route">
      <span>
        {r.id} ·{' '}
        {end.edgeId.startsWith('g')
          ? `Gl${end.edgeId.slice(1)}`
          : state.network.edges[end.edgeId].name.split(' · ')[0]}
      </span>
      <ReleaseRoute autoStart={!!c.journey} route={r} command={command} />
    </div>
  );
}

export function DockRoutes({
  state,
  routes,
  command,
}: {
  state: GameState;
  routes: RouteReservation[];
  command: CommandFn;
}) {
  return (
    <div className="interlocking-routes">
      {routes.map((r) => (
        <DockRoute key={r.id} state={state} r={r} command={command} />
      ))}
    </div>
  );
}
