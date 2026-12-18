import type { Network, Signal } from '../shared/types';
import { levelNetwork, parked, withTurnouts } from './level-kit';
import { circularArc, line, parallelOffset } from './geometry';
import { networkState } from './world';
import { initialFleet, passengerFleet } from './world-fleet';
import { serviceLines, serviceLocomotive } from './train-services';
import { bufferStop } from './world-stop-markers';
import { kleinwaldeLine } from './kleinwalde-line';
import { seedKleinwalde } from './kleinwalde-freight';
import { OWN_FLEET } from './prices';

const curve = circularArc({ x: 0, y: 750 }, 750, -Math.PI / 2 - 1, 1);
const entry = curve[0][0];
const west = { x: 160, y: 0 };
const [lead, counterCurve] = parallelOffset(west, 0, 80, 8);
const junction = lead[3];
const rise = 8;
const run = (rise * (junction.x - lead[2].x)) / (junction.y - lead[2].y);
const [, loadingCurve] = parallelOffset({ x: west.x + run, y: rise }, 0, 80, 8);
const nodes = {
  approach: { x: entry.x - 100 * Math.cos(1), y: entry.y + 100 * Math.sin(1) },
  west,
  junction,
  east: { x: 374, y: 0 },
  end: { x: 405, y: 0 },
  street: { x: 301, y: 16 },
  divider: { x: 319, y: 16 },
  ramp: { x: 365, y: 16 },
};

// prettier-ignore
function tracks() {
  const { approach, east, end, street, divider, ramp } = nodes;
  const bend = { x: east.x - 80, y: 8 };
  return levelNetwork(nodes, [
    { id: 'line', name: 'Strecke', from: 'approach', to: 'west', segments: [line(approach, entry), ...curve, line({x:0,y:0},west)] },
    { id: 'platform', name: 'Gleis 1 · Bahnsteig', from: 'west', to: 'east', segments: [line(west, east)] },
    { id: 'head', name: 'Ausziehgleis', from: 'east', to: 'end', segments: [line(east, end)], shuntOnly: true },
    { id: 'lead', name: 'Zufahrt Gleis 2', from: 'west', to: 'junction', segments: [lead], shuntOnly: true },
    { id: 'loop', name: 'Gleis 2 · Umfahrt', from: 'junction', to: 'east', segments: [counterCurve, line(counterCurve[3], bend), ...parallelOffset(bend, 0, 80, -8)], shuntOnly: true },
    { id: 'loading', name: 'Gleis 3 · Holzplatz', from: 'junction', to: 'street', segments: [line(junction, loadingCurve[0]), loadingCurve, line(loadingCurve[3], street)], shuntOnly: true },
    { id:'kwCoal', name:'Gleis 3 · Ladestraße', from:'street',to:'divider',segments:[line(street,divider)],shuntOnly:true },
    { id:'kwRamp', name:'Gleis 3 · Laderampe', from:'divider',to:'ramp',segments:[line(divider,ramp)],shuntOnly:true },
  ]);
}

function kleinwaldeStation(): import('../shared/types').Station {
  return {
    id: 'kw',
    name: 'Kleinwalde',
    trackIds: ['platform', 'line'],
    freightTrackIds: [],
    navigation: {
      timetable: 'guide',
      guide: {
        arrival: 8 * 3600 + 180,
        departure: 8 * 3600 + 1800,
        track: '1 · Bahnsteig',
        from: 'Lindenau',
        inbound: 'PmG',
        outbound: 'T 11',
        tutorial: 'P',
        note: 'Personenzug mit Güterwagen · Die Abfahrt richtet sich nach dem Ende der Rangierarbeit und der Freigabe am Signal P.',
        area: 'kleinwalde-timetable',
      },
      sections: [],
      firstIndustry: 'kwRamp',
      jumps: [
        { id: 'Va', label: 'Vorsignal Va' },
        { id: 'cutting', label: 'Einschnitt' },
        { id: 'Kwf', label: 'Stellwerk Kwf' },
      ],
    },
  };
}

// prettier-ignore
function station(n: Network) {
  n.switches = [
    { id: 'W1', nodeId: 'west', stem: 'line', branches: ['platform','lead'], active: 'platform' },
    { id: 'W2', hand: true, nodeId: 'junction', stem: 'lead', branches: ['loading','loop'], active: 'loop' },
    { id: 'W3', hand: true, nodeId: 'east', stem: 'head', branches: ['platform','loop'], active: 'platform' },
  ];
  n.interlockings = [{ id: 'Kwf', name: 'Kleinwalde', point: { x: 180, y: -9 }, switchIds: ['W1'] }];
  n.stations = [kleinwaldeStation()];
  const length = n.edges.line.geometry.length;
  n.signals = [
    { ...signal('A','line',length-95,1), enabled:true },
    { ...signal('Va','line',length-795,1), name:'Vorsignal der Einfahrt A', kind:'distant', distantFor:'A' },
    { ...signal('P','platform',48,-1), arms:1 },
  ];
  n.stopMarkers = [
    { id: 'Ra-Kw', name: 'Ra 10 · Rangierhalttafel', kind: 'shuntLimit', board: true, platform: false, interlockingId: 'Kwf', position: { edgeId: 'line', direction: -1, distance: length-85 } },
    { id: 'H1', name: 'Halt am Bahnsteig', kind: 'stop', board: true, platform: true, position: { edgeId:'platform', direction:1, distance:136 } },
    { id: 'Kw-Ausfahrt', name: 'Streckengrenze Lindenau', kind: 'stop', board: false, platform: false, position: { edgeId:'line', direction:-1, distance:10 } },
    bufferStop(n,'head','Gleisende'),
    bufferStop(n,'kwRamp','Laderampe'),
  ];
}

function signal(
  id: string,
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): Signal {
  return {
    id,
    name: id,
    kind: 'semaphore',
    interlockingId: 'Kwf',
    enabled: false,
    position: { edgeId, distance, direction },
  };
}

export function kleinwalde() {
  const network = tracks();
  station(network);
  kleinwaldeLine(network);
  const fleet = trainFleet();
  const train = parked(
    'c1',
    fleet.map((v) => v.id),
    'line',
    network.edges.line.geometry.length - 850,
    'Bereit zur Einfahrt',
  );
  train.movementMode = 'train';
  const state = networkState(
    withTurnouts(network),
    Object.fromEntries(fleet.map((v) => [v.id, v])),
    [train],
  );
  const line = state.lineBlocks[0];
  line.direction = 'inbound';
  line.block = { kind: 'incoming', consistId: train.id, label: 'PmG' };
  seedKleinwalde(state);
  state.events[0].message = 'Kleinwalde · PmG vor Vorsignal Va.';
  state.paused = true;
  return state;
}

function trainFleet() {
  const base = initialFleet();
  const coaches = passengerFleet(base);
  return [
    serviceLocomotive(base, serviceLines.passenger),
    coaches['personenwagen-1'],
    coaches['personenwagen-2'],
    base['wagen-04'],
    { ...base['wagen-05'], load: 0 },
    { ...base['wagen-03'], load: 10 },
  ].map((v) => ({ ...v, owner: OWN_FLEET, destination: null }));
}
