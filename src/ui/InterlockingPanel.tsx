import { LineBlockApparatus } from './interlocking/LineBlockApparatus';
import { interlockingConfiguration } from '../simulation/interlocking-system';
import type { RouteOption } from '../simulation/detected-routes';
import { RoutePreparation } from './RoutePreparation';
import { TrackDetection } from './TrackDetection';
import { ShuntLimitPermits } from './interlocking/ShuntLimitPermits';
import { LineDispatch } from './interlocking/LineDispatch';
import type {
  Command,
  GameState,
  Interlocking,
  Point,
  Selection,
} from '../shared/types';
import { SignalLeverBank } from './SignalPanel';
import { PointsLeverBank } from './interlocking/PointsLeverBank';
import {
  BoxTitle,
  DockRoutes,
  InterlockingNav,
} from './interlocking/DockHeader';
type Props = {
  onHover: (selection: Selection) => void;
  onRouteHover: (route: RouteOption | null) => void;
  onBlockHover: (blockId: string | null) => void;
  onNotice: (message: string) => void;
  state: GameState;
  box: Interlocking;
  command: (command: Command) => void;
  select: (selection: Selection) => void;
  focus: (point: Point) => void;
};

function localRoutes(state: GameState, box: Interlocking) {
  const config = interlockingConfiguration(state.network, box.id)!;
  const localEdges = [
    ...new Set([
      ...config.switches.flatMap((sw) => [sw.stem, ...sw.branches]),
      ...config.signals.map((sig) => sig.position.edgeId),
    ]),
  ];
  const routes = state.reservations.filter(
    (r) =>
      r.switches.some((l) => box.switchIds.includes(l.switchId)) ||
      r.sections.some((section) => localEdges.includes(section.edgeId)),
  );
  return { switches: config.switches, routes };
}

function DockHeader(props: Props) {
  const { state, box, command, select, focus, onBlockHover } = props;
  const { routes } = localRoutes(state, box);
  return (
    <header className="interlocking-dock-header">
      <BoxTitle state={state} box={box} focus={focus} />
      <InterlockingNav state={state} box={box} select={select} focus={focus} />
      <TrackDetection
        state={state}
        box={box}
        command={command}
        onHover={onBlockHover}
      />
      {routes.length > 0 && (
        <DockRoutes state={state} routes={routes} command={command} />
      )}
      <button
        className="icon-button compact dock-close"
        data-shortcut="close"
        aria-keyshortcuts="Escape"
        aria-label="Stellwerkleiste schließen"
        onClick={() => select(null)}
      >
        ×
      </button>
    </header>
  );
}

export function InterlockingPanel(props: Props) {
  return (
    <div className="panel-content interlocking-panel">
      <DockHeader {...props} />
      <LeverStrip {...props} />
    </div>
  );
}

function LeverStrip(props: Props) {
  const { state, box, command } = props;
  return (
    <div className="interlocking-strip" aria-label="Horizontale Hebelbank">
      <CombinedLeverBank {...props} />
      <BlockAndRoutes {...props} />
      <Requests state={state} boxId={box.id} command={command} />
    </div>
  );
}

function BlockAndRoutes(props: Props) {
  const { state, box, command, onRouteHover, onNotice } = props;
  return (
    <section
      className="block-route-stack"
      aria-label="Blockapparat und Fahrstraßensperren"
    >
      <LineBlockApparatus {...props} />
      <RoutePreparation
        state={state}
        box={box}
        command={command}
        onHover={onRouteHover}
        onNotice={onNotice}
      />
    </section>
  );
}

function CombinedLeverBank(props: Props) {
  const { state, box, command, select, onHover } = props;
  const { switches } = localRoutes(state, box);
  return (
    <section
      className="combined-lever-bank"
      aria-label="Weichen- und Signalhebel"
    >
      {switches.length > 0 && (
        <PointsLeverBank {...{ state, command, onHover, select, switches }} />
      )}
      <section className="signals-unit">
        <SignalLeverBank
          compact
          onHover={onHover}
          state={state}
          interlockingId={box.id}
          command={command}
          select={select}
        />
      </section>
    </section>
  );
}

function Requests(props: {
  state: GameState;
  boxId: string;
  command: (c: Command) => void;
}) {
  return (
    <>
      <ShuntLimitPermits {...props} />
      <LineDispatch {...props} />
    </>
  );
}
