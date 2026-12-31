import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { neighbourYard } from '../../src/simulation/neighbour-yard-layout';
import { stationLimits } from '../../src/simulation/station-limits';

const own = (...ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, [id]]));

const measured: Record<string, Record<string, string[]>> = {
  westhafen: {
    G1: ['g1'],
    G2: ['g2'],
    G3: ['g3'],
    G4: ['g4'],
    K1: ['k1a', 'k1'],
    F1: ['f1a', 'f1'],
    F2: ['f2'],
    L1: ['l1'],
    Z1: ['z1a', 'z1b'],
  },
  lindenau: own('L1', 'L2', 'L3', 'L4', 'L5'),
  rosenburg: own('R1', 'R2', 'R3'),
  eichenfeld: own('G2', 'G5', 'G6', 'L'),
  kleinwalde: {
    '1': ['platform'],
    '2': ['loop'],
    Rampe: ['kwRamp'],
    Holzplatz: ['loading'],
  },
};

it.each(Object.entries(measured))(
  'hinterlegt für %s die auf der Karte gemessenen Nutzlängen',
  (id, tracks) => {
    const { network } = startStation(id as never, false);
    const lengths = Object.entries(tracks).map(([track, edges]) => [
      track,
      Math.floor(
        edges.reduce((sum, edge) => {
          const { low, high } = stationLimits(network, edge);
          return sum + high - low;
        }, 1e-6),
      ),
    ]);
    expect(
      Object.fromEntries(neighbourYard(id).map((t) => [t.id, t.length])),
    ).toEqual(Object.fromEntries(lengths));
  },
);
