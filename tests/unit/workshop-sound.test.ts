import { sameVisualState } from '../../src/rendering/render-gate';
import { expect, it, vi } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { vehiclePoses } from '../../src/simulation/track';
import { tickTable, tableCenter } from '../../src/simulation/turntable';
import { levels } from '../../src/test-levels/levels/hoerprobe-bw';
import { workshopCues } from '../../src/ui/sound/workshop-hearing';
import {
  workshopTakes,
  TABLE_START,
} from '../../src/ui/sound/recorded-workshop';
import { SYNTH_RATE } from '../../src/ui/sound/synth/resonance';

function scene(key: string) {
  const s = levels()
    .find((l) => l.id === 'hoerprobe-bw-' + key)!
    .build();
  expect(s.paused).toBe(true);
  expect(workshopCues(null, s, vehiclePoses(s))).toEqual([]);
  s.paused = false;
  return s;
}

function advance(s: GameState, seconds: number) {
  const prev = structuredClone(s);
  s.time += seconds;
  s.consists[0].service!.remaining -= seconds;
  return workshopCues(prev, s, vehiclePoses(s)).map((c) => c.name);
}

it('lässt die Bühne anlaufen, nach einer Pause weiterrollen und genau einmal einrasten', () => {
  const s = scene('drehscheibe');
  expect(workshopCues(null, s, [])).toMatchObject([
    { name: 'tableRoll', offset: 0, at: tableCenter(s.network) },
  ]);
  const start = structuredClone(s);
  tickTable(s, 2);
  expect(sameVisualState(start, s)).toBe(false);
  const mid = structuredClone(s);
  mid.paused = true;
  expect(workshopCues(mid, s, [])).toMatchObject([
    { name: 'tableRoll', offset: TABLE_START },
  ]);
  tickTable(s, 9);
  expect(workshopCues(mid, s, [])).toMatchObject([
    { name: 'tableLock', loop: false },
  ]);
  expect(workshopCues(s, s, [])).toEqual([]);
});

it('trennt Schwenken, Ventil und Rücklauf und holt nach Zeitsprüngen keine Meldungen nach', () => {
  const s = scene('wasser');
  expect(advance(s, 0.1)).toEqual(['pivot']);
  expect(advance(s, 0.1)).toEqual([]);
  expect(advance(s, 3)).toEqual(['valve']);
  expect(advance(s, 36)).toEqual([]);
  expect(advance(s, 1)).toEqual(['valve']);
  expect(advance(s, 1)).toEqual(['pivot']);
  expect(advance(s, 0.1)).toEqual([]);
});

it('trennt die Winde von der Schüttphase und stoppt bei Dienstende', () => {
  const s = scene('kohle');
  expect(advance(s, 4)).toEqual(['hoist']);
  expect(advance(s, 6)).toEqual([]);
  expect(advance(s, 5)).toEqual(['hoist']);
  expect(advance(s, 5)).toEqual([]);
  expect(advance(s, 2.1)).toEqual(['hoist']);
  delete s.consists[0].service;
  expect(workshopCues(null, s, vehiclePoses(s))).toEqual([]);
});

it('öffnet die Rauchkammertür vor der Arbeit und schließt sie danach', () => {
  const s = scene('rauchkammer');
  expect(advance(s, 0.1)).toEqual(['smokeDoor']);
  expect(advance(s, 1)).toEqual([]);
  expect(advance(s, 2)).toEqual(['scrape']);
  expect(advance(s, 114)).toEqual([]);
  expect(advance(s, 1)).toEqual(['smokeDoor']);
  expect(advance(s, 0.1)).toEqual([]);
});

it('lässt Sand nur bei angesetztem Füllrohr rieseln', () => {
  const s = scene('sand');
  expect(advance(s, 2)).toEqual([]);
  expect(advance(s, 1)).toEqual(['sand']);
  expect(advance(s, 25)).toEqual([]);
});

it('unterscheidet Grube und Werkstatt und hält Pausen zwischen den Werkzeugschlägen', () => {
  const s = scene('werkstatt');
  expect(advance(s, 0.1)).toEqual(['tools']);
  expect(advance(s, 22)).toEqual([]);
  expect(advance(s, 1)).toEqual(['tools']);
  expect(advance(scene('schlacke'), 1)).toEqual(['slag']);
});

it('liest die zehn Geräusche einschließlich Anlauf und Rollschleife', async () => {
  const { readFileSync } = await vi.importActual<{
    readFileSync: (path: string) => Uint8Array;
  }>('node:fs');
  const raw = readFileSync('src/ui/sound/recordings/workshop.pcm');
  const data = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const clips = workshopTakes(data)!;
  expect(clips).toHaveLength(10);
  expect(clips[0].takes[0]).toHaveLength((TABLE_START + 6) * SYNTH_RATE);
  for (const clip of clips)
    expect(clip.takes[0].some((v) => Math.abs(v) > 0.1)).toBe(true);
  expect(workshopTakes(new DataView(new ArrayBuffer(8)))).toBeNull();
});
