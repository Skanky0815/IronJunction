import { stationLinks, stationPlan } from '../station-plan';
export const links = stationLinks('Lf', [
  ['valleyWest', 'falkenried', 'A', -1, 9000, 3],
  ['forestWest', 'kleinwalde', 'B', -1, 9000, 3],
  ['eastLine', 'rosenburg', 'C', 1, 5000, 2],
]);
export const layout = stationPlan(links, {
  nodes: {
    valley: [-1250, 0],
    forest: [-1250, 12],
    west: [0, 0],
    south: [0, 12],
    east: [400, 0],
    end: [1650, 0],
    yard: [120, 26],
    fork: [220, 36],
    park: [410, 36],
    load: [410, 46],
    stub: [250, 26],
  },
  tracks: [
    ['valleyWest', 'Falkenried', 'valley', 'west'],
    ['forestWest', 'Kleinwalde', 'forest', 'south'],
    ['eastLine', 'Rosenburg', 'east', 'end'],
    ['L1', 'Gleis 1 · Talbahn', 'west', 'east'],
    ['L2', 'Gleis 2 · Waldbahn', 'south', 'east', [280, 120]],
    ['lead', 'Zufahrt Ladegleise', 'south', 'yard', [0, 120], true],
    ['ladder', 'Zufahrt Abstellung', 'yard', 'fork', [0, 100], true],
    ['L4', 'Gleis 4 · Abstellung', 'fork', 'park', undefined, true],
    ['L5', 'Gleis 5 · Ladestraße', 'fork', 'load', [0, 100], true],
    ['L3', 'Gleis 3 · Holzplatz', 'yard', 'stub', undefined, true],
  ],
  boxes: [['Lf', 'Lindenau', 344, -10, ['W1', 'W2']]],
  switches: [
    ['W1', 'east', 'eastLine', ['L1', 'L2']],
    ['W2', 'south', 'forestWest', ['L2', 'lead']],
    ['W3', 'yard', 'lead', ['L3', 'ladder']],
    ['W4', 'fork', 'ladder', ['L4', 'L5']],
  ],
  shuntExits: [['SpL', 'lead', 60, -1, 'Lf', 'forestWest', 1150]],
  signals: [
    ['A', 'valleyWest', 1130, 1, 'Lf'],
    ['B', 'forestWest', 1130, 1, 'Lf'],
    ['C', 'eastLine', 120, -1, 'Lf'],
    ['P1', 'L1', 35, -1, 'Lf'],
    ['P2', 'L2', 35, -1, 'Lf'],
    ['N1', 'L1', 260, 1, 'Lf'],
    ['N2', 'L2', 260, 1, 'Lf'],
  ],
  buffers: [
    ['L3', 'Holzplatz'],
    ['L4', 'Abstellung'],
    ['L5', 'Ladestraße'],
  ],
  stops: [
    ['L1', 205, 125],
    ['L2', 205, 125],
  ],
});
