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
      sidings: {
        'reise-805': {
          locomotive: { stall: 5 },
          edgeId: 'r3',
          fromEnd: 11,
        },
        'reise-803': {
          locomotive: { edgeId: 'bwA2', distance: 70 },
          edgeId: 'r2',
          fromEnd: 11,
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
