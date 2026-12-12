import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { signalName } from '../../src/shared/signal-labels';
import { mastDesignation, mastPlate } from '../../src/rendering/signal-plates';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { turnSignalParts } from '../../src/rendering/semaphore-model';
import {
  legendBox,
  wallNormal,
} from '../../src/rendering/lettering/letter-quads';
import { distantLayers } from '../../src/rendering/distant-signal-parts';
import { distantStructure } from '../../src/rendering/distant-signal-model';

const network = createWorld().network;
const signal = (id: string) => network.signals.find((s) => s.id === id)!;

it('uses the interlocking designation and omits unnamed plates', () => {
  for (const s of network.signals.filter((s) => s.kind !== 'ground')) {
    expect(mastDesignation(s)).toBe(signalName(network, s.id));
    expect(mastDesignation({ ...s, name: ' ' })).toBe('');
  }
  expect(mastDesignation({ ...signal('Va'), distantFor: undefined })).toBe('');
  expect(mastPlate('', true).parts).toEqual([]);
});

it.each(['A', 'Bk1', 'Va', 'Vbk1', 'Vbkw1'])(
  'mounts %s facing the approach at every yaw',
  (id) => {
    const s = signal(id);
    for (const yaw of [0, Math.PI / 3, Math.PI, -Math.PI / 2]) {
      const { parts, legend, spec } = mastPlate(
        mastDesignation(s),
        s.kind === 'distant',
        yaw,
      );
      const anchor = assemblyAnchor(
        turnSignalParts(parts, yaw),
        'number-plate',
        'inscription',
      );
      expect(anchor).toEqual(spec.anchor);
      const n = wallNormal(spec);
      expect(n.x * spec.anchor.x + n.y * spec.anchor.y).toBeGreaterThan(0);
      const body = parts[0].shapes[0];
      if (body.kind !== 'box') throw new Error('Missing backing');
      expect(body.from.y).toBe(s.kind === 'distant' ? 0.06 : 0.107);
      expect(legendBox(legend).right * spec.kx).toBeLessThan(body.size.x / 2);
    }
  },
);

it('keeps the distant plate in the fixed layer between board and lamps', () => {
  const plate = mastPlate(mastDesignation(signal('Va')), true).parts[0];
  const fixed = [...distantStructure(), plate];
  for (const angle of [0, Math.PI / 4, Math.PI / 2]) {
    expect(distantLayers(angle, fixed)[1]).toContain(plate);
  }
  const body = plate.shapes[0];
  if (body.kind !== 'box') throw new Error('Missing backing');
  expect(body.from.z).toBeGreaterThan(1.4);
  expect(body.from.z + body.size.z).toBeLessThan(2.2);
});
