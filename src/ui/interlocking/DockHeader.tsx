import { Bot, Crosshair } from 'lucide-react';
import { interlockingFocusPoint } from '../../rendering/interlocking-building-placement';
import { locate } from '../../simulation/track';
import { automaticBox, automaticTitle } from './automatic';
import { sortWestToEast } from '../../simulation/interlocking-order';
import type {
  Command,
  GameState,
  Interlocking,
  Point,
  RouteReservation,
  Selection,
} from '../../shared/types';
import { ReleaseRoute } from '../RouteOperations';

type CommandFn = (command: Command) => void;

type NavProps = {
  state: GameState;
  box: Interlocking;
  select: (selection: Selection) => void;
  focus: (point: Point) => void;
};

function NavButton({
  state,
  box,
  select,
  focus,
  b,
}: NavProps & { b: Interlocking }) {
  const automatic = automaticBox(state, b);
  return (
    <button
      className={`secondary compact ${b.id === box.id ? 'selected' : ''} ${automatic ? 'automatic' : ''}`}
      aria-label={`${b.id} ${b.name}`}
      title={automaticTitle(state, b)}
      data-automatic={automatic}
      onClick={() => {
        select({ kind: 'interlocking', id: b.id });
        focus(interlockingFocusPoint(b));
      }}
    >
      {automatic && <Bot size={11} aria-hidden="true" />}
      {b.id}
    </button>
  );
}

export function InterlockingNav(props: NavProps) {
  const boxes = sortWestToEast(
    props.state.network.interlockings,
    (b) => b.point,
  );
  return (
    <nav aria-label="Örtliche Stellwerke">
      {boxes.map((b) => (
        <NavButton key={b.id} {...props} b={b} />
      ))}
    </nav>
  );
}

export function BoxTitle({ state, box, focus }: Omit<NavProps, 'select'>) {
  return (
    <>
      <h2>
        {automaticBox(state, box) && (
          <Bot
            size={15}
            className="automatic-icon"
            aria-label="automatisch gesteuert"
          />
        )}
        {box.name}
      </h2>
      <button
        className="box-focus icon-button secondary compact"
        aria-label={`Zu Stellwerk ${box.id} springen`}
        title="Auf der Karte zum Stellwerk springen"
        onClick={() => focus(interlockingFocusPoint(box))}
      >
        <Crosshair size={14} />
      </button>
    </>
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
        {/^g[0-4]$/.test(end.edgeId)
          ? `Gl${Number(end.edgeId.slice(1)) + 1}`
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
