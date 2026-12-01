import { initialWagonFacing } from './vehicle-orientation';
import { orderFor, syncCargoVehicle } from './cargo';
import type { GameState, Network, StopMarker, Vehicle } from '../shared/types';
import {
  circularArc,
  composite,
  geometry,
  line,
  parallelOffset,
} from './geometry';
import { buildTurnouts, findCrossings, geometryIssues } from './trackwork';
export function createWorld(): GameState {
  const network: Network = {
    nodes: {},
    edges: {},
    switches: [],
    interlockings: [],
    turnouts: [],
    crossings: [],
    signals: [],
    stopMarkers: [],
  };
  const nodes: Record<string, [number, number]> = {
    west: [70, 350],
    a: [300, 350],
    bw: [380, 337.051],
    b: [450, 321.398],
    c: [930, 321.398],
    cw: [1000, 337.051],
    d: [1080, 350],
    e: [1250, 350],
    east: [1790, 350],
    f: [1360, 350],
    saw: [1640, 180],
    mine: [1770, 540],
    approach: [-260, 350],
    eastBoundary: [2600, 350],
    depot: [-320, 470],
  };
  for (const [id, [x, y]] of Object.entries(nodes))
    network.nodes[id] = { id, point: { x, y } };
  const add = (
    id: string,
    name: string,
    from: string,
    to: string,
    controls?: [number, number, number, number],
  ) => {
    const p = network.nodes[from].point,
      q = network.nodes[to].point;
    network.edges[id] = {
      id,
      name,
      from,
      to,
      speedLimit: 8,
      geometry: geometry([
        p,
        controls
          ? { x: controls[0], y: controls[1] }
          : { x: p.x + (q.x - p.x) / 3, y: p.y + (q.y - p.y) / 3 },
        controls
          ? { x: controls[2], y: controls[3] }
          : { x: p.x + (2 * (q.x - p.x)) / 3, y: p.y + (2 * (q.y - p.y)) / 3 },
        q,
      ]),
    };
  };
  add('lead', 'Westliche Strecke · Westhafen', 'west', 'approach');
  add('depot', 'Lokschuppen · Versorgung', 'west', 'depot');
  network.edges.depot.geometry = composite([
    ...parallelOffset({ x: 70, y: 350 }, Math.PI, 300, -120),
    line({ x: -230, y: 470 }, { x: -320, y: 470 }),
  ]);
  network.edges.depot.speedLimit = 2;
  add('west', 'Westliche Zufahrt', 'west', 'a');
  // Main road stays straight; two mirrored ladders fan out above it.
  add('ab', 'Westliche Gleisharfe · Einlauf', 'a', 'bw');
  add('ab2', 'Westliche Gleisharfe · Fortsetzung', 'bw', 'b');
  add('g1', 'Gleis 1 · Durchfahrt', 'a', 'd');
  add('cd', 'Östliche Gleisharfe · Fortsetzung', 'c', 'cw');
  add('cd2', 'Östliche Gleisharfe · Einlauf', 'cw', 'd');
  add('g2', 'Gleis 2 · Übergabe I', 'bw', 'cw');
  add('g3', 'Gleis 3 · Übergabe II', 'b', 'c');
  add('g4', 'Gleis 4 · Übergabe III', 'b', 'c');
  const theta = 0.22,
    radius = 200;
  const dx = radius * Math.sin(theta),
    dy = radius * (1 - Math.cos(theta));
  const leftY = 350 - dy - (80 - dx) * Math.tan(theta);
  const innerY = leftY - 70 * Math.tan(theta);
  network.nodes.bw.point.y = network.nodes.cw.point.y = leftY;
  network.nodes.b.point.y = network.nodes.c.point.y = innerY;
  const reverseCurve = (x: number, y: number) =>
    circularArc(
      { x: x + dx, y: y + radius * Math.cos(theta) },
      radius,
      -Math.PI / 2 - theta,
      theta,
    );
  const mirror = (segments: ReturnType<typeof circularArc>) =>
    segments
      .toReversed()
      .map(
        (c) =>
          c.toReversed().map((p) => ({ x: 1380 - p.x, y: p.y })) as typeof c,
      );
  const entrance = [
    ...circularArc({ x: 300, y: 150 }, radius, Math.PI / 2, -theta),
    line({ x: 300 + dx, y: 350 - dy }, { x: 380, y: leftY }),
  ];
  network.edges.ab.geometry = composite(entrance);
  network.edges.ab2.geometry = composite([
    line({ x: 380, y: leftY }, { x: 450, y: innerY }),
  ]);
  network.edges.cd.geometry = composite([
    line({ x: 930, y: innerY }, { x: 1000, y: leftY }),
  ]);
  network.edges.cd2.geometry = composite(mirror(entrance));
  const leaf = (x: number, y: number, run: number) => {
    const bendX = x + run,
      bendY = y - run * Math.tan(theta);
    const entry = [
      ...(run ? [line({ x, y }, { x: bendX, y: bendY })] : []),
      ...reverseCurve(bendX, bendY),
    ];
    return composite([
      ...entry,
      line(
        { x: bendX + dx, y: bendY - dy },
        { x: 1380 - bendX - dx, y: bendY - dy },
      ),
      ...mirror(entry),
    ]);
  };
  network.edges.g2.geometry = leaf(380, leftY, 0);
  network.edges.g3.geometry = leaf(450, innerY, 0);
  network.edges.g4.geometry = leaf(450, innerY, 75);
  add('de', 'Östliche Zufahrt', 'd', 'e');
  add('ef', 'Strecke · Nordweiche', 'e', 'f');
  add('east', 'Strecke · Ost', 'f', 'east');
  add('approachEast', 'Lindenau · Übergabestrecke', 'east', 'eastBoundary');
  add('saw', 'Anschluss · Sägewerk', 'e', 'saw', [1340, 350, 1360, 180]);
  add('mine', 'Anschluss · Schotterwerk', 'f', 'mine', [1490, 350, 1490, 540]);
  network.edges.saw.geometry = composite([
    ...parallelOffset({ x: 1250, y: 350 }, 0, 240, -170),
    line({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
  ]);
  network.edges.mine.geometry = composite([
    ...parallelOffset({ x: 1360, y: 350 }, 0, 260, 190),
    line({ x: 1620, y: 540 }, { x: 1770, y: 540 }),
  ]);
  network.switches = [
    {
      id: 'W01',
      nodeId: 'a',
      stem: 'west',
      branches: ['g1', 'ab'],
      active: 'g1',
    },
    {
      id: 'W02',
      nodeId: 'bw',
      stem: 'ab',
      branches: ['ab2', 'g2'],
      active: 'ab2',
    },
    {
      id: 'W03',
      nodeId: 'cw',
      stem: 'cd2',
      branches: ['cd', 'g2'],
      active: 'cd',
    },
    {
      id: 'W04',
      nodeId: 'd',
      stem: 'de',
      branches: ['g1', 'cd2'],
      active: 'g1',
    },
    {
      id: 'W05',
      nodeId: 'e',
      stem: 'de',
      branches: ['ef', 'saw'],
      active: 'ef',
    },
    {
      id: 'W06',
      nodeId: 'f',
      stem: 'ef',
      branches: ['east', 'mine'],
      active: 'east',
    },
    {
      id: 'W07',
      nodeId: 'west',
      stem: 'west',
      branches: ['lead', 'depot'],
      active: 'lead',
    },
    {
      id: 'W08',
      nodeId: 'b',
      stem: 'ab2',
      branches: ['g4', 'g3'],
      active: 'g3',
    },
    {
      id: 'W09',
      nodeId: 'c',
      stem: 'cd',
      branches: ['g4', 'g3'],
      active: 'g3',
    },
  ];
  network.interlockings = [
    {
      id: 'Fw',
      name: 'Falkenried West',
      point: { x: 330, y: 360 },
      switchIds: ['W01', 'W02', 'W08'],
    },
    {
      id: 'Fo',
      name: 'Falkenried Ost',
      point: { x: 1105, y: 360 },
      switchIds: ['W03', 'W04', 'W09'],
    },
    {
      id: 'Ai',
      name: 'Anschlüsse Industrie',
      point: { x: 1300, y: 362 },
      switchIds: ['W05', 'W06'],
    },
  ];
  network.interlockings.push({
    id: 'Bw',
    name: 'Lokstation West',
    point: { x: 35, y: 365 },
    switchIds: ['W07'],
  });
  network.turnouts = buildTurnouts(network);
  network.crossings = findCrossings(network);
  const issues = geometryIssues(network);
  if (issues.length) throw Error(issues.join('; '));
  network.signals = [
    {
      id: 'P',
      name: 'Gruppenausfahrt Übergabe I / II / III · Ost',
      kind: 'semaphore',
      position: {
        edgeId: 'cd2',
        distance:
          network.edges.cd2.geometry.length -
          network.turnouts.find((t) => t.switchId === 'W04')!.clearance.cd2 -
          3,
        direction: 1,
      },
      interlockingId: 'Fo',
      enabled: true,
      groupEdges: ['g2', 'g3', 'g4'],
      arms: 1,
    },
    {
      id: 'Q',
      name: 'Gruppenausfahrt West · Übergabe I / II / III',
      kind: 'semaphore',
      position: {
        edgeId: 'ab',
        distance:
          network.turnouts.find((t) => t.switchId === 'W01')!.clearance.ab + 3,
        direction: -1,
      },
      interlockingId: 'Fw',
      enabled: true,
      groupEdges: ['g2', 'g3', 'g4'],
      arms: 1,
    },
    {
      id: 'P1',
      name: 'Bahnsteiggleis · Ausfahrt Ost',
      kind: 'semaphore',
      position: {
        edgeId: 'g1',
        distance:
          network.edges.g1.geometry.length -
          network.turnouts.find((t) => t.switchId === 'W04')!.clearance.g1 -
          3,
        direction: 1,
      },
      interlockingId: 'Fo',
      enabled: true,
      arms: 1,
    },
    {
      id: 'Q1',
      name: 'Bahnsteiggleis · Ausfahrt West',
      kind: 'semaphore',
      position: {
        edgeId: 'g1',
        distance:
          network.turnouts.find((t) => t.switchId === 'W01')!.clearance.g1 + 3,
        direction: -1,
      },
      interlockingId: 'Fw',
      enabled: true,
      arms: 1,
    },
    {
      id: 'A',
      name: 'Einfahrt West',
      kind: 'semaphore',
      position: { edgeId: 'west', distance: 185, direction: 1 },
      interlockingId: 'Fw',
      enabled: true,
    },
    {
      id: 'F',
      name: 'Innere Einfahrt vor W04',
      kind: 'semaphore',
      position: { edgeId: 'de', distance: 55, direction: -1 },
      interlockingId: 'Fo',
      enabled: true,
    },
    {
      id: 'N',
      name: 'Einfahrt Ost',
      kind: 'semaphore',
      position: { edgeId: 'east', distance: 90, direction: -1 },
      interlockingId: 'Ai',
      enabled: true,
      arms: 1,
    },
    {
      id: 'Vn',
      name: 'Vorsignal der Einfahrt N',
      kind: 'distant',
      distantFor: 'N',
      position: { edgeId: 'east', distance: 340, direction: -1 },
      interlockingId: 'Ai',
      enabled: true,
    },
    ...(['g2', 'g3', 'g4'] as const).flatMap((edgeId, i) => [
      {
        id: `Sp${i + 2}w`,
        name: `Gleis ${i + 2} · West`,
        kind: 'ground' as const,
        position: { edgeId, distance: 80, direction: -1 as const },
        interlockingId: 'Fw',
        enabled: true,
      },
      {
        id: `Sp${i + 2}o`,
        name: `Gleis ${i + 2} · Ost`,
        kind: 'ground' as const,
        position: {
          edgeId,
          distance: network.edges[edgeId].geometry.length - 80,
          direction: 1 as const,
        },
        interlockingId: 'Fo',
        enabled: true,
      },
    ]),
    {
      id: 'SpS',
      name: 'Sägewerk',
      kind: 'ground',
      position: {
        edgeId: 'saw',
        distance:
          network.turnouts.find((t) => t.switchId === 'W05')!.clearance.saw + 3,
        direction: -1,
      },
      interlockingId: 'Ai',
      enabled: true,
    },
    {
      id: 'SpM',
      name: 'Schotterwerk',
      kind: 'ground',
      position: {
        edgeId: 'mine',
        distance:
          network.turnouts.find((t) => t.switchId === 'W06')!.clearance.mine +
          3,
        direction: -1,
      },
      interlockingId: 'Ai',
      enabled: true,
    },
  ];
  network.signals.push(
    {
      id: 'SpDw',
      name: 'Lokstation · Einfahrt',
      kind: 'ground',
      position: { edgeId: 'west', distance: 30, direction: -1 },
      interlockingId: 'Bw',
      enabled: true,
    },
    {
      id: 'SpD',
      name: 'Lokstation · Ausfahrt',
      kind: 'ground',
      position: { edgeId: 'depot', distance: 80, direction: -1 },
      interlockingId: 'Bw',
      enabled: true,
    },
    {
      id: 'SpW',
      name: 'Westkopf · Rangieren',
      kind: 'ground',
      position: { edgeId: 'west', distance: 180, direction: 1 },
      interlockingId: 'Fw',
      enabled: true,
    },
  );
  network.signals.push({
    id: 'SpI',
    name: 'Industrie · Einfahrt',
    kind: 'ground',
    position: {
      edgeId: 'de',
      distance:
        network.edges.de.geometry.length -
        network.turnouts.find((t) => t.switchId === 'W05')!.clearance.de -
        3,
      direction: 1,
    },
    interlockingId: 'Ai',
    enabled: true,
  });
  network.signals.push({
    id: 'SpO',
    name: 'Ostkopf · Rangieren',
    kind: 'ground',
    trainControlledBy: 'F',
    position: { edgeId: 'de', distance: 60, direction: -1 },
    interlockingId: 'Fo',
    enabled: true,
  });
  network.signals.push(
    {
      id: 'B',
      name: 'Ausfahrt West',
      kind: 'semaphore',
      position: { edgeId: 'west', distance: 55, direction: -1 },
      interlockingId: 'Bw',
      enabled: true,
      arms: 1,
    },
    {
      id: 'V',
      name: 'Einfahrt Westhafen',
      kind: 'semaphore',
      position: { edgeId: 'lead', distance: 100, direction: -1 },
      interlockingId: 'Bw',
      enabled: true,
      arms: 1,
    },
    {
      id: 'Vv',
      name: 'Vorsignal der Einfahrt V',
      kind: 'distant',
      distantFor: 'V',
      position: { edgeId: 'lead', distance: 300, direction: -1 },
      interlockingId: 'Bw',
      enabled: true,
    },
  );
  network.stopMarkers = buildStopMarkers(network);
  const vehicles: Record<string, Vehicle> = {};
  for (let i = 0; i < 7; i++) {
    const id = i === 0 ? 'lok-01' : `wagen-0${i}`;
    vehicles[id] = {
      id,
      number:
        i === 0
          ? 'K.P.E.V. T 3 · 6101'
          : `K.P.E.V. ${i <= 3 ? 'Om' : 'G'} ${41200 + i}`,
      kind: i === 0 ? 'locomotive' : 'wagon',
      model:
        i === 0
          ? 'Preußische T 3'
          : i <= 3
            ? 'Om · Offener Verbandswagen'
            : 'G · Gedeckter Verbandswagen',
      length: i === 0 ? 8.591 : i <= 3 ? 8.5 : 9.6,
      weight: i === 0 ? 32 : i <= 3 ? 7.8 : 9.3,
      load: i > 3 ? 8 : 0,
      capacity: i === 0 ? 0 : 15,
      cargo: 'Leer',
      condition: 98 - i,
      mileage: 0,
      fuel: i === 0 ? 1000 : 0,
      water: i === 0 ? 4000 : 0,
      power: i === 0 ? 213 : 0,
      tractiveEffort: i === 0 ? 70 : 0,
      maxSpeed: i === 0 ? 40 : 65,
      operatingHours: 0,
      maintenanceInterval: 500,
      purchaseCost: i === 0 ? 65000 : 8000,
      operatingCost: i === 0 ? 25 : 2,
      owner: 'Rail & Freight',
      destination: null,
      orderId: null,
      facing: i === 0 ? 1 : initialWagonFacing(id),
    };
  }
  const orders = Object.values(vehicles)
    .filter((v) => v.kind === 'wagon')
    .map((v) => orderFor(v));
  for (const order of orders)
    syncCargoVehicle(vehicles[order.vehicleId], order);
  return {
    version: 22,
    lineBlocks: [
      { id: 'east', direction: 'inbound', returning: null },
      { id: 'west', direction: 'inbound', returning: null },
    ],
    preparedRoutes: [],
    interlockingMode: 'manual',
    orders,
    seed: 294691,
    time: 8 * 3600,
    speed: 1,
    paused: false,
    network,
    vehicles,
    reservations: [],
    consists: [
      {
        movementMode: 'shunt',
        id: 'c1',
        vehicleIds: ['lok-01'],
        path: [{ edgeId: 'west', direction: 1 }],
        head: 160,
        target: null,
        speed: 0,
        acceleration: 0,
        stopReason: 'destination',
        status: 'Bereit',
      },
      {
        movementMode: 'shunt',
        id: 'c2',
        vehicleIds: ['wagen-01', 'wagen-02', 'wagen-03'],
        path: [{ edgeId: 'g2', direction: 1 }],
        head: 235,
        target: null,
        speed: 0,
        acceleration: 0,
        stopReason: 'destination',
        status: 'Abgestellt',
      },
      {
        movementMode: 'shunt',
        id: 'c3',
        vehicleIds: ['wagen-04', 'wagen-05', 'wagen-06'],
        path: [{ edgeId: 'g3', direction: 1 }],
        head: 350,
        target: null,
        speed: 0,
        acceleration: 0,
        stopReason: 'destination',
        status: 'Abgestellt',
      },
    ],
    events: [
      {
        id: 0,
        time: 8 * 3600,
        message: 'Betriebsstelle Falkenried ist betriebsbereit.',
        kind: 'info',
      },
    ],
    nextId: 4,
  };
}

// Fixed, persistent visiting fleet. Its entry takes place at the outer boundary;
// it is never inserted on an occupied station track.
export function visitingFleet(
  base: Record<string, Vehicle>,
  visit = 1,
  seed = 294691,
): Record<string, Vehicle> {
  const g8: Vehicle = {
    ...base['lok-01'],
    id: 'g8-01',
    facing: 1,
    number: 'K.P.E.V. G 8.1 · 5159',
    model: 'Preußische G 8.1',
    length: 18.29,
    weight: 113,
    power: 927,
    tractiveEffort: 183,
    maxSpeed: 55,
    fuel: 7000,
    water: 16500,
    owner: 'Streckendienst Lindenau',
    destination: 'Falkenried · Übergabe III',
  };
  const fleet: Record<string, Vehicle> = { [g8.id]: g8 };
  for (let i = 1; i <= 6; i++) {
    const id = visit === 1 ? `zug-wagen-${i}` : `zug-${visit}-wagen-${i}`;
    fleet[id] = {
      ...base[`wagen-0${i}`],
      id,
      facing: initialWagonFacing(id, seed),
      load: 0,
      cargo: 'Leer',
      orderId: null,
      number: `K.P.E.V. ${i <= 3 ? 'Om' : 'G'} ${52100 + (visit - 1) * 6 + i}`,
      owner: 'Streckendienst Lindenau',
      destination: i <= 3 ? 'Schotterwerk' : 'Sägewerk',
    };
  }
  return fleet;
}

export function passengerFleet(
  base: Record<string, Vehicle>,
  seed = 294691,
): Record<string, Vehicle> {
  const fleet: Record<string, Vehicle> = {};
  fleet['t11-01'] = {
    ...base['lok-01'],
    id: 't11-01',
    facing: 1,
    number: 'K.P.E.V. T 11 · 7510',
    model: 'Preußische T 11',
    length: 11.19,
    weight: 62.6,
    power: 500,
    tractiveEffort: 110,
    maxSpeed: 80,
    fuel: 2500,
    water: 7400,
    owner: 'Personenverkehr',
    destination: 'Falkenried',
    orderId: null,
  };
  for (let i = 1; i <= 3; i++) {
    const id = `personenwagen-${i}`;
    fleet[id] = {
      ...base['wagen-04'],
      id,
      facing: initialWagonFacing(id, seed),
      number: `K.P.E.V. ${i === 1 ? 'B3' : i === 3 ? 'D3' : 'C3'} ${32100 + i}`,
      kind: 'coach',
      model: `Preußischer Abteilwagen · ${i === 1 ? 'II' : i === 3 ? 'IV' : 'III'}. Klasse`,
      length: 12.0,
      weight: 17,
      capacity: 6,
      load: 3,
      cargo: 'Reisende',
      fuel: 0,
      water: 0,
      owner: 'Personenverkehr',
      destination: 'Westhafen',
      orderId: null,
    };
  }
  return fleet;
}

// Stop markers replace the former fixed stopping distances (#22). Positions
// keep the previous values; on Gl1 one stop board per direction at the
// passenger stops (260/360 m) also ends train routes, and the westbound board
// of Gl4 stands at the former G 8.1 delivery stop (100 m).
function buildStopMarkers(network: Network): StopMarker[] {
  const length = (id: string) => network.edges[id].geometry.length;
  const markers: StopMarker[] = [
    {
      id: 'H-Gl1-O',
      kind: 'stop',
      name: 'Halttafel Bahnsteig Gleis 1 · Richtung Ost',
      board: true,
      position: { edgeId: 'g1', distance: 360, direction: 1 },
    },
    {
      id: 'H-Gl1-W',
      kind: 'stop',
      name: 'Halttafel Bahnsteig Gleis 1 · Richtung West',
      board: true,
      position: { edgeId: 'g1', distance: 260, direction: -1 },
    },
  ];
  for (const [id, n] of [
    ['g2', 2],
    ['g3', 3],
    ['g4', 4],
  ] as const)
    markers.push(
      {
        id: `H-Gl${n}-O`,
        kind: 'stop',
        name: `Haltepunkt Gleis ${n} · Richtung Ost`,
        board: false,
        position: { edgeId: id, distance: 150, direction: 1 },
      },
      {
        id: `H-Gl${n}-W`,
        kind: 'stop',
        name: `Haltepunkt Gleis ${n} · Richtung West`,
        board: false,
        // Gl4 is the delivery track of G 8.1: its board stands deep in the
        // track so six wagons stay clear of both limit areas.
        position: {
          edgeId: id,
          distance: id === 'g4' ? 100 : length(id) - 150,
          direction: -1,
        },
      },
    );
  markers.push(
    {
      id: 'H-Strecke-W',
      kind: 'stop',
      name: 'Streckengrenze Westhafen',
      board: false,
      position: { edgeId: 'lead', distance: length('lead') - 10, direction: 1 },
    },
    {
      id: 'H-Strecke-O',
      kind: 'stop',
      name: 'Streckengrenze Lindenau',
      board: false,
      position: {
        edgeId: 'approachEast',
        distance: length('approachEast') - 10,
        direction: 1,
      },
    },
    {
      id: 'Ra-W',
      kind: 'shuntLimit',
      name: 'Rangierhalttafel West',
      board: true,
      position: { edgeId: 'lead', distance: 100, direction: 1 },
    },
    {
      id: 'Ra-O',
      kind: 'shuntLimit',
      name: 'Rangierhalttafel Ost',
      board: true,
      position: { edgeId: 'east', distance: 90, direction: 1 },
    },
  );
  for (const [id, name] of [
    ['depot', 'Prellbock Lokschuppen'],
    ['saw', 'Prellbock Sägewerk'],
    ['mine', 'Prellbock Schotterwerk'],
  ] as const) {
    const edge = network.edges[id],
      deadEnd = Object.values(network.edges).some(
        (e) => e.id !== id && (e.from === edge.to || e.to === edge.to),
      )
        ? edge.from
        : edge.to;
    const toEnd = deadEnd === edge.to;
    markers.push({
      id: `Sh-${id}`,
      kind: 'bufferStop',
      name,
      board: true,
      position: {
        edgeId: id,
        distance: toEnd ? length(id) - 10 : 10,
        direction: toEnd ? 1 : -1,
      },
    });
  }
  return markers;
}
