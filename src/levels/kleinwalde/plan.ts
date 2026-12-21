import { at, build } from '../signal-kit';
import { switches, interlockings } from '../interlocking-kit';
import type { Network } from '../../shared/types';
import { levelNetwork } from '../../simulation/network-kit';
import { circularArc, line, parallelOffset } from '../../simulation/geometry';
import { bufferStop } from '../../simulation/track-markers';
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

export const approachSegments = [
  line(nodes.approach, entry),
  ...curve,
  line({ x: 0, y: 0 }, west),
];

// prettier-ignore
function tracks() {
  const { east, end, street, divider, ramp } = nodes;
  const bend = { x: east.x - 80, y: 8 };
  return levelNetwork(nodes, [
    { id: 'line', name: 'Strecke', from: 'approach', to: 'west', segments: approachSegments },
    { id: 'platform', name: 'Gleis 1 · Bahnsteig', from: 'west', to: 'east', segments: [line(west, east)] },
    { id: 'head', name: 'Ausziehgleis', from: 'east', to: 'end', segments: [line(east, end)], shuntOnly: true },
    { id: 'lead', name: 'Zufahrt Gleis 2', from: 'west', to: 'junction', segments: [lead], shuntOnly: true },
    { id: 'loop', name: 'Gleis 2 · Umfahrt', from: 'junction', to: 'east', segments: [counterCurve, line(counterCurve[3], bend), ...parallelOffset(bend, 0, 80, -8)], shuntOnly: true },
    { id: 'loading', name: 'Gleis 3 · Holzplatz', from: 'junction', to: 'street', segments: [line(junction, loadingCurve[0]), loadingCurve, line(loadingCurve[3], street)], shuntOnly: true },
    { id:'kwCoal', name:'Gleis 3 · Ladestraße', from:'street',to:'divider',segments:[line(street,divider)],shuntOnly:true },
    { id:'kwRamp', name:'Gleis 3 · Laderampe', from:'divider',to:'ramp',segments:[line(divider,ramp)],shuntOnly:true },
  ]);
}

function station(n: Network) {
  n.interlockings = interlockings([['Kwf', 'Kleinwalde', 180, -9, ['W1']]]);
  n.switches = switches(
    [
      ['W1', 'west', 'line', ['platform', 'lead']],
      ['W2', 'junction', 'lead', ['loading', 'loop'], 'loop'],
      ['W3', 'east', 'head', ['platform', 'loop']],
    ],
    n.interlockings,
  );
}

function equip(n: Network) {
  const length = n.edges.line.geometry.length;
  n.signals = build([
    [
      'A',
      'Einfahrt aus Lindenau',
      'semaphore',
      at('line', length - 95, 1),
      'Kwf',
    ],
    [
      'Va',
      'Vorsignal der Einfahrt A',
      'distant',
      at('line', length - 795, 1),
      'Kwf',
      { enabled: false, distantFor: 'A' },
    ],
    [
      'P',
      'Gleis 1 · Ausfahrt nach Lindenau',
      'semaphore',
      at('platform', 48, -1),
      'Kwf',
      { enabled: false, arms: 1 },
    ],
  ]);
  markers(n, length);
}

// prettier-ignore
function markers(n: Network, length: number) {
  n.stopMarkers = [
    { id: 'Ra-Kw', name: 'Ra 10 · Rangierhalttafel', kind: 'shuntLimit', board: true, platform: false, interlockingId: 'Kwf', position: { edgeId: 'line', direction: -1, distance: length-85 } },
    { id: 'H1', name: 'Halt am Bahnsteig', kind: 'stop', board: true, platform: true, position: { edgeId:'platform', direction:1, distance:136 } },
    { id: 'Kw-Ausfahrt', name: 'Streckengrenze Lindenau', kind: 'stop', board: false, platform: false, position: { edgeId:'line', direction:-1, distance:10 } },
    bufferStop(n,'head','Gleisende'),
    bufferStop(n,'kwRamp','Laderampe'),
  ];
}

export const layout = {
  tracks: () => {
    const n = tracks();
    station(n);
    return n;
  },
  equipment: equip,
};
