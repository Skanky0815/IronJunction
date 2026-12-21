import { stationLinks, stationPlan } from '../station-plan';
export const links = stationLinks('Rf', [
  ['rw', 'westhafen', 'A', -1, 5000, 2],
  ['re', 'oststadt', 'B', 1, 5000, 2],
  ['sw', 'lindenau', 'C', -1, 5000, 2],
  ['se', 'grossstadt', 'D', 1, 5000, 2],
]);
export const layout = stationPlan(links, {
  nodes: {
    w: [-1250, 0],
    a: [0, 0],
    b: [440, 0],
    e: [1690, 0],
    ws: [-1250, 12],
    c: [0, 12],
    d: [440, 12],
    es: [1690, 12],
    end: [305, 25],
  },
  tracks: [
    ['rw', 'Westhafen', 'w', 'a'],
    ['R1', 'Gleis 1 · Hauptbahn', 'a', 'b'],
    ['re', 'Oststadt', 'b', 'e'],
    ['sw', 'Lindenau', 'ws', 'c'],
    ['R2', 'Gleis 2 · Regionalbahn', 'c', 'd'],
    ['se', 'Großstadt', 'd', 'es'],
    ['R3', 'Gleis 3 · Güterrampe', 'c', 'end', [0, 130], true],
  ],
  boxes: [['Rf', 'Rosenburg', 36, -9, ['W1']]],
  switches: [['W1', 'c', 'sw', ['R2', 'R3']]],
  shuntExits: [['SpR3', 'R3', 65, -1, 'Rf', 'sw', 1150]],
  signals: [
    ['A', 'rw', 1130, 1, 'Rf'],
    ['B', 're', 120, -1, 'Rf'],
    ['C', 'sw', 1130, 1, 'Rf'],
    ['D', 'se', 120, -1, 'Rf'],
    ['P1', 'R1', 40, -1, 'Rf'],
    ['P2', 'R2', 40, -1, 'Rf'],
    ['N1', 'R1', 396, 1, 'Rf'],
    ['N2', 'R2', 396, 1, 'Rf'],
  ],
  buffers: [['R3', 'Güterrampe']],
  stops: [
    ['R1', 308, 132],
    ['R2', 308, 132],
  ],
});
