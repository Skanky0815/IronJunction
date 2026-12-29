import { expect, it, vi } from 'vitest';
import {
  drainTakes,
  JOINT_TAKES,
  runningTakes,
} from '../../src/ui/sound/recorded-running';
import { SYNTH_RATE } from '../../src/ui/sound/synth/resonance';

const { readFileSync } = await vi.importActual<{
  readFileSync: (path: string) => Uint8Array;
}>('node:fs');
const file = readFileSync('src/ui/sound/recordings/running.pcm');
const data = new DataView(file.buffer, file.byteOffset, file.byteLength);

it('trennt Dampfrauschen, Rollen, Radstöße und Bremsgeräusche', () => {
  const { simmer, rumble, railJoint, brakeGrind, brakeSqueal } =
    runningTakes(data)!;
  expect(simmer[0]).toHaveLength(6 * SYNTH_RATE);
  expect(rumble[0]).toHaveLength(8 * SYNTH_RATE);
  expect(brakeGrind[0]).toHaveLength(6 * SYNTH_RATE);
  expect(brakeSqueal[0]).toHaveLength(7 * SYNTH_RATE);
  expect(railJoint).toHaveLength(JOINT_TAKES);
  for (const take of [
    ...simmer,
    ...rumble,
    ...railJoint,
    ...brakeGrind,
    ...brakeSqueal,
  ]) {
    expect(take.some((v) => Math.abs(v) > 0.1)).toBe(true);
    expect(Math.abs(take[0] - take[take.length - 1])).toBeLessThan(0.05);
  }
  for (const hit of railJoint) {
    expect(hit[0]).toBe(0);
    expect(hit[hit.length - 1]).toBe(0);
  }
});

it('liefert zwei abgeschlossene Pumpenläufe mit unterschiedlicher Dauer', () => {
  const { pump } = runningTakes(data)!;
  expect(pump.map((take) => take.length / SYNTH_RATE)).toEqual([7, 9.4]);
  for (const take of pump) {
    expect(take[0]).toBe(0);
    expect(take[take.length - 1]).toBe(0);
    expect(take.some((v) => Math.abs(v) > 0.1)).toBe(true);
  }
});

it('verwirft unvollständige Aufnahmen', () => {
  expect(
    runningTakes(
      new DataView(file.buffer, file.byteOffset, file.byteLength - 2),
    ),
  ).toBeNull();
});

it('liefert getrennte Aufnahmen für An- und Abkuppeln', () => {
  const {
    impact: [impact],
    couple: [hit],
    uncouple: [release],
  } = runningTakes(data)!;
  expect(impact).toHaveLength(Math.round(0.68 * SYNTH_RATE));
  expect(hit).toHaveLength(SYNTH_RATE);
  expect(release).toHaveLength(2 * SYNTH_RATE);
  for (const take of [impact, hit, release]) {
    expect(take[0]).toBe(0);
    expect(take.at(-1)).toBe(0);
    expect(take.some((v) => Math.abs(v) > 0.1)).toBe(true);
  }
  expect(hit.some((v, i) => v !== release[i])).toBe(true);
});

it('trennt drei Pufferstöße von den Kupplungsaufnahmen', () => {
  const { buffer } = runningTakes(data)!;
  expect(buffer).toHaveLength(3);
  for (const hit of buffer) {
    expect(hit).toHaveLength(0.32 * SYNTH_RATE);
    expect(hit.some((x) => Math.abs(x) > 0.5)).toBe(true);
    expect(hit.at(-1)).toBe(0);
  }
});

it('lädt die Zylinderaufnahme unabhängig von den Wagen', () => {
  const raw = readFileSync('src/ui/sound/recordings/drain.pcm');
  const [steam] = drainTakes(
    new DataView(raw.buffer, raw.byteOffset, raw.byteLength),
  )!;
  expect(steam).toHaveLength(2.8 * SYNTH_RATE);
  expect(steam.some((x) => Math.abs(x) > 0.5)).toBe(true);
  expect(drainTakes(data)).toBeNull();
});
