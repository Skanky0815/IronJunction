import {
  churchPlacement,
  churchRinging,
  hourStrikes,
} from '../../src/ui/sound/church-clock';
import { createWorld } from '../../src/simulation/world';
import { describe, expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/hoerprobe-natur';
import { natureScenes, natureView } from '../../src/test-levels/nature-scenes';
import { natureSites } from '../../src/ui/sound/nature-sites';
import { natureSounds, sky } from '../../src/ui/sound/nature-hearing';
import { cabEars } from '../../src/ui/sound/sound-ears';

describe('Umgebungsgeräusche', () => {
  it.each([
    ['hoerprobe-natur', 'rooster'],
    ['hoerprobe-kuehe', 'cow'],
    ['hoerprobe-schafe', 'sheep'],
    ['hoerprobe-enten', 'duck'],
    ['hoerprobe-froesche', 'frogs'],
    ['hoerprobe-bienen', 'bees'],
    ['hoerprobe-schulhof', 'schoolyard'],
    ['hoerprobe-schmiede', 'smith'],
    ['hoerprobe-stadt', 'bicycle'],
    ['hoerprobe-automobil', 'motorcar'],
    ['hoerprobe-wald', 'drumming'],
    ['hoerprobe-tauben', 'pigeon'],
    ['hoerprobe-abend', 'crow'],
    ['hoerprobe-nacht', 'owl'],
    ['hoerprobe-hafen', 'gulls'],
    ['hoerprobe-hafen', 'horn'],
    ['hoerprobe-stadt', 'carriage'],
  ])('platziert %s bei %s', (id, sound) => {
    const state = levels()
      .find((l) => l.id === id)!
      .build();
    const scene = natureScenes.find((s) => s.id === id)!;
    const at = natureView(state.network, scene.view)!;
    const ears = cabEars({ ...at, angle: 0 }, 0);
    const sites = natureSites(state.network)!;
    const cues = natureSounds(sites, ears, state.time);
    expect(cues.map((c) => c.name)).toContain(sound);
    expect(cues.every((c) => c.gain > 0 && Math.abs(c.pan) <= 1)).toBe(true);
    expect(natureSounds(sites, ears, state.time + 86400)).toEqual(cues);
  });
  it.each([
    ['hoerprobe-schulhof', 'schoolyard', 12],
    ['hoerprobe-schmiede', 'smith', 19],
    ['hoerprobe-bienen', 'bees', 23],
    ['hoerprobe-enten', 'frogs', 11],
    ['hoerprobe-stadt', 'motorcar', 10],
  ] as const)('lässt bei %s den Klang %s um %i Uhr aus', (id, name, hour) => {
    const state = levels()
      .find((l) => l.id === id)!
      .build();
    const scene = natureScenes.find((s) => s.id === id)!;
    const at = natureView(state.network, scene.view)!;
    const cues = natureSounds(
      natureSites(state.network)!,
      cabEars({ ...at, angle: 0 }, 0),
      hour * 3600,
    );
    expect(cues.map((c) => c.name)).not.toContain(name);
  });
  it('setzt auf der Pferdekoppel in Kleinwalde keine Kuh- oder Schaflaute ein', () => {
    const state = levels()
      .find((l) => l.id === 'hoerprobe-abend')!
      .build();
    const sites = natureSites(state.network)!;
    const ears = cabEars({ x: 404, y: 93, angle: 0 }, 0);
    const names = natureSounds(sites, ears, 10 * 3600).map((c) => c.name);
    expect(names).not.toContain('cow');
    expect(names).not.toContain('sheep');
  });
  it('blendet zwischen Tag und Nacht über', () => {
    expect(sky(12 * 3600).night).toBe(0);
    expect(sky(23 * 3600).day).toBe(0);
    expect(sky(19 * 3600).night).toBeCloseTo(0.4);
  });
});

describe('Kirchturmuhr', () => {
  it('hält die nächste Kirche am Kartenrand und in der Übersicht hörbar', () => {
    const ears = cabEars({ x: 0, y: 0, angle: 0 }, 0);
    const tower = { x: 0, y: 10 };
    const far = { x: 0, y: -3000 };
    const near = churchPlacement(ears, [far, tower])!;
    const edge = churchPlacement(ears, [far])!;
    const overview = churchPlacement({ ...ears, height: 8000 }, [far])!;
    expect(churchPlacement(ears, [])).toBeNull();
    expect(near.pan).toBeGreaterThan(0);
    expect(edge.pan).toBeLessThan(0);
    expect(near.gain).toBeGreaterThan(edge.gain);
    expect(edge.gain).toBeGreaterThan(overview.gain);
    expect(overview.gain).toBeGreaterThanOrEqual(0.08);
    expect(overview.cutoff).toBeLessThan(near.cutoff);
    expect(overview.cutoff).toBeGreaterThan(1600);
  });

  it.each([
    [1, 1],
    [12, 12],
    [13, 1],
    [15, 3],
    [24, 12],
    [35, 11],
  ])('schlägt bei Stunde %i genau %i Mal', (hour, count) => {
    const at = hour * 3600;
    expect(hourStrikes(at - 0.1, at + 0.2)).toBe(count);
    expect(hourStrikes(at, at + 0.1)).toBe(0);
    expect(hourStrikes(at - 1, at)).toBe(count);
  });
  it.each([12, 18, 36, 42])(
    'trennt das Geläut vom Schlag um %i Uhr',
    (hour) => {
      const at = hour * 3600;
      expect(churchRinging(at - 1, at)).toBe(false);
      expect(churchRinging(at + 59, at + 60)).toBe(true);
      expect(hourStrikes(at + 59, at + 60)).toBe(0);
      expect(churchRinging(at + 60, at + 61)).toBe(false);
      expect(churchRinging(at, at + 60)).toBe(false);
      expect(churchRinging(undefined, at + 60)).toBe(false);
    },
  );
  it('holt beim Laden oder einem Zeitsprung keine Schläge nach', () => {
    expect(hourStrikes(undefined, 3600)).toBe(0);
    expect(hourStrikes(100, 7200)).toBe(0);
    expect(hourStrikes(7300, 7100)).toBe(0);
  });
  it('findet die Türme beider Kirchen und keinen am Hafen', () => {
    const church = levels()
      .find((l) => l.id === 'hoerprobe-kirche')!
      .build();
    const port = levels()
      .find((l) => l.id === 'hoerprobe-hafen')!
      .build();
    expect(church.time).toBe(15 * 3600 - 5);
    expect(natureSites(church.network)?.towers).toHaveLength(1);
    expect(natureSites(createWorld().network)?.towers).toHaveLength(1);
    expect(natureSites(port.network)?.towers).toEqual([]);
  });
});
