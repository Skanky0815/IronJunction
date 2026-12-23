import type { GameState, Vehicle } from '../../shared/types';
import { stationDefinition } from '../../simulation/district';
import { applyCommand } from '../../simulation/engine';
import { lineState } from '../../simulation/line-blocks';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { OWN_FLEET } from '../../simulation/prices';
import { stationEngine } from '../../simulation/station-stock';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { stationState } from '../../simulation/world';
import { parked, type TestLevel } from '../kit';

type Yard = Pick<GameState, 'vehicles' | 'consists' | 'network'>;

function car(key: string, serial: number, loaded: boolean) {
  const spec = wagonClasses.find((c) => c.key === key)!;
  const number = spec.mark + ' ' + (12000 + serial);
  const v = wagonVehicle(spec, {
    id: 'wagen-' + serial,
    number,
    owner: OWN_FLEET,
  });
  const goods = spec.goods?.[0];
  if (loaded && goods) {
    v.cargo = goods.commodity;
    v.load = Math.min(v.capacity, goods.amount);
  } else if (loaded && v.kind === 'coach') {
    v.cargo = spec.loads[0];
    v.load = v.cargo === 'Reisende' ? 3 : 2;
    v.capacity = Math.max(v.capacity, v.load);
  }
  return v;
}

function engine(edge: string, model: string) {
  return stationEngine('lok-' + edge, model, locomotiveClass(model)!.number);
}

function usableTrack(s: Yard, edge: string, reverse: boolean) {
  const { from, to, geometry } = s.network.edges[edge];
  function margin(node: string) {
    const id = s.network.switches.find((sw) => sw.nodeId === node)?.id;
    const clearance = s.network.turnouts.find((t) => t.switchId === id)
      ?.clearance[edge];
    return (clearance ?? 0) + 4;
  }
  const [entry, exit] = reverse ? [to, from] : [from, to];
  return { min: margin(entry), max: geometry.length - margin(exit) };
}

function place(
  s: Yard,
  edge: string,
  model: string,
  limit = 0,
  pattern = '',
  reverse = false,
  start?: number,
) {
  const { min, max } = usableTrack(s, edge, reverse);
  const tail = start ?? min;
  limit = Math.min(limit, max - tail);
  const { vehicles, length } = formation(s, edge, model, limit, pattern);
  for (const v of vehicles) s.vehicles[v.id] = v;
  const head = start === undefined ? (min + max + length) / 2 : start + length;
  if (tail < min || head > max) throw Error('Zug zu lang für ' + edge);
  const c = parked(
    edge === 'p3' ? 'personenzug' : edge,
    vehicles.map((v) => v.id),
    edge,
    head,
    'Bereit',
  );
  if (reverse) c.path[0].direction = -1;
  s.consists.push(c);
}

function passengers(s: Yard) {
  place(
    s,
    'p1',
    'Bayerische S 3/6',
    224,
    'bay06 bay11 bay11 bay08 bay01 bay08 bay11 bay11 bay11 bay11 bay11',
    false,
    55,
  );
  place(
    s,
    'p2',
    'Preußische S 9',
    230,
    'pw4u c4u c4u bc4u ab4u b4u bc4u c4u c4u post4u',
    true,
    60,
  );
}
function localTrains(s: Yard) {
  place(
    s,
    'p3',
    'Württembergische T 18',
    178,
    'pw4|ab4 abc4 c3 c3 d3 d3 c3 c3 c3 c3',
  );
  place(
    s,
    'p4',
    'Bayerische D XI',
    138,
    'pwpostl|bcl05 cl06a cl06b cl06a cl06b',
    true,
  );
  place(s, 'post', 'Preußische T 12', 125, 'post post4u post4u pwpost');
  place(s, 'r1', '', 120, 'pw3|b3 bc3 c3 c3 d3');
  place(s, 'r2', '', 120, 'bay06 bay01 bay08 bay11 bay11 bay11');
  place(s, 'r3', '', 128, 'pw4u ab4u b4u bc4u c4u c4u');
  place(s, 'b1', 'Badische P 8');
}

function goods(s: Yard) {
  place(s, 'g1', 'Preußische G 12.1', 434, 'pwg|ommk omk otmmk ot', false, 60);
  place(
    s,
    'g2',
    'Württembergische G 12',
    440,
    'kessel kessel kessel g gmlcab',
    true,
  );
  place(s, 'g3', 'Sächsische XIII H', 370, 'sax15 sax15grau smlpr smlprcab');
  place(s, 'g4', 'Preußische G 8.1', 290, 'gml g gmlcab v vcab pfw', true);
  place(
    s,
    'g5',
    'Badische G 12',
    375,
    'bay243|bay309 bay309cab bay313 bay313cab bay310hoch',
    true,
    55,
  );
  place(s, 'g6', 'Preußische G 10', 350, 'bay351 bay356 bay349 bay358 smlru');
}
function harbour(s: Yard) {
  place(s, 'ha', 'Preußische T 16.1', 86, 'g omk gmlcab', false, 46);
  place(s, 'k1', 'Preußische T 9.2', 148, 'fischwagen');
  place(s, 'k2', '', 96, 'kessel');
  place(s, 'k3', '', 78, 'nm gml');
  place(s, 'f1', 'Sächsische I TV', 125, 'smlpr sax15 smlprcab', true);
  place(s, 'f2', 'Bayerische R 3/3', 282, 'nm gml gmlcab g');
  place(s, 'l1', 'Preußische G 3', 208, 'g iic13 gmlcab');
  place(s, 'q1', 'Württembergische T 9', 176, 'omku omk ommk', true);
  place(s, 'coal', '', 116, 'ot otmmk ommk');
}

function depot(s: Yard) {
  const stalls = [
    'Preußische T 3',
    'Badische VI c',
    'Preußische P 8',
    'Bayerische PtL 2/2',
    'Preußische G 12',
    'Preußische T 11',
  ];
  stalls.forEach((model, i) => {
    const edge = 'stall' + (i + 1);
    place(s, edge, model, 0, '', true, 4);
  });
  place(s, 'shed', 'Preußische T 18');
  place(s, 'bwBypass', 'Preußische T 9.3', 0, '', true, 28);
}

function build() {
  const station = stationDefinition('westhafen');
  const network = station.network();
  const yard: Yard = { network, vehicles: {}, consists: [] };
  passengers(yard);
  localTrains(yard);
  goods(yard);
  harbour(yard);
  depot(yard);
  const s = stationState(station, network, false, yard);
  s.lineBlocks = network.lines.map(({ id }) => lineState(s, id));
  s.interlockingMode = 'manual';

  for (const [edgeId, distance] of Object.entries({
    p1: 505,
    p2: 70,
    g1: 575,
    g5: 65,
    ha: 185,
    bwBypass: 55,
  })) {
    applyCommand(s, { type: 'driveTo', consistId: edgeId, edgeId, distance });
  }
  s.paused = true;
  s.speed = 8;
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-grossbetrieb',
  title: { name: 'Westhafen', kind: 'Großbetrieb · Länderbahntreffen' },
  build,
};

function formation(
  s: Yard,
  edge: string,
  model: string,
  limit: number,
  pattern: string,
) {
  const vehicles: Vehicle[] = model ? [engine(edge, model)] : [];
  let length = vehicles[0]?.length ?? 0;
  const [cycle, first] = pattern.split('|').reverse();
  const keys = cycle.split(' ');
  const serial = Object.keys(s.vehicles).length;
  for (let i = 0; length < limit; i++) {
    const key =
      first && i === 0 ? first : keys[(i - Number(!!first)) % keys.length];
    const v = car(key, serial + i, !edge.startsWith('r'));
    if (length + v.length > limit) break;
    vehicles.push(v);
    length += v.length;
  }
  return { vehicles, length };
}
