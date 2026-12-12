import { parallelOffset } from '../simulation/geometry';
import type { GameState, Signal } from '../shared/types';
import { networkState } from '../simulation/world';
import { initialFleet } from '../simulation/world-fleet';
import { expressGoodsWagon } from '../simulation/express-goods';
import { levelNetwork, parked, withTurnouts } from './kit';

type Direction = 1 | -1;
const nodes = {
  start: { x: 0, y: 0 },
  toe: { x: 200, y: 0 },
  end: { x: 400, y: 0 },
  branch: { x: 400, y: 22 },
};
type Node = keyof typeof nodes;
function tracks(direction: Direction) {
  const key = (name: string) => name + (direction === 1 ? '1' : '2');
  function edge(name: string, a: Node, b: Node) {
    const from = direction === 1 ? a : b,
      to = direction === 1 ? b : a;
    return {
      id: key(name),
      name,
      from,
      to,
      segments: parallelOffset(
        nodes[from],
        direction === 1 ? 0 : Math.PI,
        200,
        (nodes[to].y - nodes[from].y) * direction,
      ),
    };
  }
  const network = levelNetwork(nodes, [
    edge('Zulauf', 'start', 'toe'),
    edge('Gerade', 'toe', 'end'),
    edge('Abzweig', 'toe', 'branch'),
  ]);
  return { network, key };
}
function layout(direction: Direction) {
  const { network, key } = tracks(direction);
  const [stem, track, side] = Object.keys(network.edges);
  const at = (edgeId: string, metres: number) => ({
    edgeId,
    direction,
    distance:
      direction === 1 ? metres : network.edges[edgeId].geometry.length - metres,
  });
  return {
    network,
    stem,
    track,
    side,
    at,
    main: key('H'),
    ground: key('Sp'),
    point: key('W'),
    box: key('St'),
  };
}
type Layout = ReturnType<typeof layout>;
function station({ network, stem, track, side, box, point }: Layout) {
  network.switches = [
    { id: point, nodeId: 'toe', stem, branches: [track, side], active: track },
  ];
  network.interlockings = [
    {
      id: box,
      name: 'Testbahnhof',
      point: { x: 180, y: -12 },
      switchIds: [point],
    },
  ];
  network.stations = [
    {
      id: box,
      name: 'Testbahnhof',
      trackIds: [track, side],
      freightTrackIds: [side],
    },
  ];
}
function markers({ network, track, side, at }: Layout) {
  network.stopMarkers = [track, side].map((id) => ({
    id: 'H-' + id,
    name: id,
    kind: 'stop',
    position: at(id, 160),
    platform: true,
    board: true,
  }));
}
function signals({ network, stem, main, ground, box, at }: Layout) {
  function signal(id: string, kind: Signal['kind'], metres: number): Signal {
    return {
      id,
      name: id,
      kind,
      position: at(stem, metres),
      interlockingId: box,
      enabled: false,
    };
  }
  network.signals = [
    signal(main, 'semaphore', 120),
    { ...signal(ground, 'ground', 115), trainControlledBy: main },
  ];
}
export function signalScene(
  direction: Direction,
  obstacle?: 'target' | 'switch',
) {
  const plan = layout(direction);
  station(plan);
  markers(plan);
  signals(plan);
  const c = parked('engine', ['lok-01'], plan.stem, 60, 'Bereit');
  c.path[0].direction = direction;
  const fleet = initialFleet();
  const s = networkState(
    withTurnouts(plan.network),
    { 'lok-01': fleet['lok-01'] },
    [c],
  );
  if (obstacle) addStock(s, plan.track, direction, obstacle);
  return { ...plan, s, c };
}

function addStock(
  s: GameState,
  track: string,
  direction: Direction,
  obstacle: 'target' | 'switch',
) {
  const wagon = expressGoodsWagon();
  s.vehicles[wagon.id] = wagon;
  const w = parked(
    'stock',
    [wagon.id],
    track,
    obstacle === 'target' ? 100 + wagon.length : 15,
    'Abgestellt',
  );
  w.path[0].direction = direction;
  s.consists.push(w);
}
