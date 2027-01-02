import type { StationOperation } from '../regions/definition';
export const loop = {
  head: ['p3k', 13],
  via: 'u1',
  neck: ['p3neck', 30],
  unloading: [
    ['wu1', 'u1p4'],
    ['wp3', 'p3'],
  ],
  headSwitches: [
    ['wp3', 'u1p3'],
    ['wu1', 'u1p3'],
  ],
  loopSwitches: [['sa', 'u1o3']],
  returning: [
    ['wp3', 'p3'],
    ['sa', 'u1d'],
  ],
} as const;

export const regional: StationOperation = {
  service: {
    kind: 'scheduled',
    platforms: {
      through: { 'west-in': 'p2', 'east-in': 'p1', branch: 'p1' },
      terminal: 'p3',
      byConsist: { 'reise-805': 'p4' },
      loops: {
        p3: loop,
        p4: {
          head: ['p4k', 13],
          via: 'u1',
          neck: ['p4o', 60],
          unloading: [['wp4', 'p4']],
          headSwitches: [
            ['wp4', 'u1p4'],
            ['wu1', 'u1p4'],
          ],
          loopSwitches: [
            ['sa', 'u1d'],
            ['sb', 'u1o4'],
          ],
          returning: [
            ['wp4', 'p4'],
            ['sb', 'b1'],
          ],
        },
      },
      origin: {
        track: 'p4',
        direction: 1,
        offset: 20,
        lead: 1680,
        exit: 'east',
      },
      depotRoute: {
        via: [
          { edgeId: 'g3', distance: 180 },
          { edgeId: 'p5m', distance: 53 },
          { edgeId: 'p4', distance: 140 },
        ],
        outward: ['Ra-gu'],
        inward: ['Ra-P4', 'Ra-O2'],
      },
      sidings: {
        'reise-805': {
          locomotive: { stall: 5 },
          depotSwitches: [
            ['bwm', 'shed'],
            ['bws', 'bwMid'],
          ],
          edgeId: 'r3',
          fromEnd: 11,
          switches: [['wr1', 'r3']],
        },
        'reise-803': {
          locomotive: { edgeId: 'bwA2', distance: 70 },
          depotSwitches: [
            ['bwW2', 'bwA2'],
            ['bwO2', 'bwA2'],
            ['bwO1', 'bwOm'],
            ['bwFork', 'bwAb'],
            ['bws', 'bwKohle'],
          ],
          edgeId: 'r2',
          fromEnd: 11,
          switches: [
            ['wr1', 'rd'],
            ['wr2', 'r2'],
          ],
        },
      },
    },
  },
  receiving: {
    tracks: ['g1', 'g2', 'g3', 'g5', 'g6'],
    preferred: ['g5', 'g6', 'g2', 'g3', 'g1'],
    halt: 60,
    home: { edgeId: 'shed', distance: 40 },
    stalls: [3, 1, 2, 4],
    guardVans: {
      edgeId: 'bwA1',
      distance: 107,
      numbers: ['Pwg 7202', 'Pwg 7203'],
    },
  },
};
