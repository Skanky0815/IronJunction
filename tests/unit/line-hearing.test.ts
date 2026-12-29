import { expect, it, vi } from 'vitest';
import { EAST_ARCH, BRIDGE_HALF } from '../../src/levels/westhafen/landmarks';
import { vehiclePoses } from '../../src/simulation/track';
import { levels } from '../../src/test-levels/levels/hoerprobe-strecke';
import { bridgeCues } from '../../src/ui/sound/line-hearing';
import { railKnocks, trackContacts } from '../../src/ui/sound/rolling-joints';
import { handSwitchTakes, lineTakes } from '../../src/ui/sound/recorded-line';
import { signalScene } from '../../src/test-levels/kit-signals';

function scene(id: string) {
  return levels()
    .find((l) => l.id === 'hoerprobe-strecke-' + id)!
    .build();
}

it.each([1, -1] as const)(
  'ordnet beide Herzstückkontakte in Gleisrichtung %i zu',
  (direction) => {
    const { s, track, side } = signalScene(direction);
    const contacts = trackContacts(s.network);
    const layout = s.network.turnouts[0];
    for (const [i, id] of [track, side].entries()) {
      const points = contacts[id].filter((p) => p.frog);
      expect(points).toHaveLength(1);
      expect(points[0].at).toEqual(layout.frog);
      const d = layout.frogDistances[i];
      expect(points[0].distance).toBeCloseTo(
        direction === 1 ? d : s.network.edges[id].geometry.length - d,
      );
    }
  },
);

it('schlägt für die drei Achsen der T 3 je einmal an und holt nach Zeitsprüngen nichts nach', () => {
  const s = scene('herzstueck');
  const c = s.consists[0];
  const v = s.vehicles[c.vehicleIds[0]];
  s.speed = 4;
  const hits = [];
  for (let i = 0; i < 20; i++) {
    const prev = structuredClone(s);
    c.head += 4;
    v.mileage += 0.004;
    s.time += 0.8;
    hits.push(...railKnocks(prev, s).filter((hit) => hit.joint.frog));
    expect(railKnocks({ ...prev, time: prev.time - 10 }, s)).toEqual([]);
  }
  expect(hits).toHaveLength(3);
  expect(new Set(hits.map((hit) => hit.axle)).size).toBe(3);
});

it('lässt die Brücke von der ersten bis zur letzten Achse nur während der Fahrt dröhnen', () => {
  const s = scene('bruecke');
  const train = s.consists[0];
  const listen = () => bridgeCues(s, vehiclePoses(s));
  expect(listen()).toEqual([]);
  train.head += 40;
  expect(listen()).toHaveLength(1);
  train.head += 2 * BRIDGE_HALF;
  expect(vehiclePoses(s)[0].x).toBeGreaterThan(EAST_ARCH.x + BRIDGE_HALF);
  expect(listen()).toHaveLength(1);
  train.speed = 0;
  expect(listen()).toEqual([]);
  train.speed = 9;
  train.head += 180;
  expect(listen()).toEqual([]);
});

it('liest die sechs Geräusche der Strecke', async () => {
  const { readFileSync } = await vi.importActual<{
    readFileSync: (path: string) => Uint8Array;
  }>('node:fs');
  const raw = readFileSync('src/ui/sound/recordings/line.pcm');
  const clips = lineTakes(
    new DataView(raw.buffer, raw.byteOffset, raw.byteLength),
  )!;
  expect(clips.map((c) => c.name)).toEqual([
    'tongue',
    'wire',
    'arm',
    'gate',
    'frog',
    'steel',
  ]);
  for (const clip of clips)
    expect(clip.takes[0].some((v) => Math.abs(v) > 0.1)).toBe(true);
});

it('verwendet für die beiden Stellungen der Handweiche unterschiedliche Aufnahmen', async () => {
  const { readFileSync } = await vi.importActual<{
    readFileSync: (path: string) => Uint8Array;
  }>('node:fs');
  const raw = readFileSync('src/ui/sound/recordings/hand-switch.pcm');
  const clips = handSwitchTakes(
    new DataView(raw.buffer, raw.byteOffset, raw.byteLength),
  )!;
  expect(clips.map((c) => c.name)).toEqual(['handBranch', 'handStraight']);
  const [branch, straight] = clips.map((c) => c.takes[0]);
  expect(branch.some((sample, i) => Math.abs(sample - straight[i]) > 0.1)).toBe(
    true,
  );
  expect(scene('handweiche').network.switches[0].hand).toBe(true);
});
