import { t161Layout } from '../../src/rendering/t161-cab-layout';
import { expect, it } from 'vitest';
import { cabPosition, cabProjector } from '../../src/rendering/cab-projection';
import { pickCab } from '../../src/rendering/cab-picking';
import { angles, pivots } from '../../src/rendering/t11-cab-controls';
import { t11Layout } from '../../src/rendering/t11-cab-layout';
import type { Cab } from '../../src/shared/types';

const cab: Cab = {
  locomotiveId: 'test',
  direction: 0,
  pipeBar: 3.5,
  trainBar: 3.8,
  directBar: 0,
  boilerBar: 12,
  brake: 100,
  locoBrake: 0,
  throttle: 0,
  drainsOpen: false,
};

it('links the T 11 brake valves to separate needles and keeps the train line independent of the locomotive brake', () => {
  const reading = { ...cab, brake: 0, speed: 0 },
    initial = angles(reading),
    axes = pivots();
  expect(initial).toHaveLength(axes.length);
  const changes = (patch: Partial<typeof reading>) =>
    angles({ ...reading, ...patch }).flatMap((a, i) =>
      a === initial[i] ? [] : [axes[i].id],
    );
  expect(changes({ brake: 40 })).toEqual(['train-brake']);
  expect(changes({ pipeBar: 4 })).toEqual(['LEITUNG']);
  expect(changes({ trainBar: 2 })).toEqual(['BREMSE']);
  expect(changes({ locoBrake: 40 })).toEqual(['loco-brake']);
  expect(changes({ speed: 12 })).toEqual(['T 11']);
  expect(changes({ drainsOpen: true })).toEqual(['drains']);
  expect(changes({ direction: -40 })).toEqual(['cutoff']);
  expect(changes({ throttle: 65 })).toEqual(['regulator']);
});
for (const [model, layout] of [
  ['T 11', t11Layout],
  ['T 16.1', t161Layout],
] as const) {
  it.each([
    { width: 857, height: 776 },
    { width: 1280, height: 642 },
  ])(`keeps all controls in reach in the ${model} at $width px`, (size) => {
    const look = cabPosition(layout, 0);
    const project = cabProjector(layout, look, size);
    for (const state of [
      cab,
      { ...cab, brake: 0, locoBrake: 100, direction: -75, drainsOpen: true },
      { ...cab, brake: 0, throttle: 100, direction: 75 },
    ]) {
      const { wheel, targets } = layout.controls(project, state);
      const grips = targets.map(({ kind, path }) => ({
        kind,
        p: path.at(-1)!,
      }));
      grips.push({ kind: 'direction', p: wheel!.hub });
      for (const { kind, p } of grips) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(size.width);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(size.height - 110);
        expect(pickCab(layout, look, size, state, p)?.kind).toBe(kind);
      }
    }
  });
}
