import { describe, it, expect } from 'vitest';
import { levels } from '../../src/test-levels/levels/betriebsleben';
import {
  workplaces,
  workStatus,
  workFrame,
  cycleFrames,
} from '../../src/rendering/work-life';

for (const level of levels())
  describe(level.id, () => {
    it('folgt der Schicht und dem tatsächlichen Rezeptstatus', () => {
      const s = level.build();
      const places = workplaces(s.network);
      const place = places.find((p) => p.key === level.id.split('-')[1])!;
      const recipe = s.economy.industries.find((i) => i.id === place.site)!
        .recipes[place.recipe];
      const rest = recipe.running ? 'interrupted' : 'closed';
      expect(workStatus(s, place)).toBe(
        level.id.endsWith('-ruhe') ? rest : 'active',
      );
      for (const status of [
        'full',
        'shortage',
        'interrupted',
        'closed',
      ] as const) {
        recipe.status = status;
        expect(
          workFrame(place, workStatus(s, place) === 'active', 23, 42, false),
        ).toBe(-1);
      }
    });
    it('hält die Fernansicht und reduzierte Bewegung statisch und verwendet Posen erneut', () => {
      const place = workplaces(level.build().network).find(
        (p) => p.key === level.id.split('-')[1],
      )!;
      const frames = cycleFrames(place);
      const frame = (time: number, scale = 42, reduced = false) =>
        frames(workFrame(place, true, time, scale, reduced));
      expect(frame(1, 4)).toBe(frames(-1));
      expect(frame(3, 42, true)).toBe(frames(-1));
      expect(frame(1)).toBe(frame(1 + place.period));
      expect(frame(1)).not.toBe(frame(2));
      expect(frame(1).length).toBeGreaterThan(frames(-1).length);
      const ids = frame(1).map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

it('bindet beide Holzarbeiten an dieselbe Produktion und trennt die Schotterarbeit', () => {
  const places = workplaces(levels()[0].build().network);
  const saw = places.find((p) => p.key === 'saegewerk')!;
  const boards = places.find((p) => p.key === 'bretter')!;
  const quarry = places.find((p) => p.key === 'schotter')!;
  expect(boards).toMatchObject({ site: saw.site, recipe: saw.recipe });
  expect(quarry.site).not.toBe(saw.site);
  const frames = cycleFrames(quarry);
  const empty = frames(0, 0);
  expect(frames(0, 1).length).toBeGreaterThan(empty.length);
  expect(frames(0, 0)).toEqual(empty);
  expect(frames(-1).length).toBeLessThan(empty.length);
});

it('fährt voll zur Nachbarbox und stellt die Karre leer am Ausgangspunkt ab', () => {
  const quarry = workplaces(levels()[0].build().network).find(
    (p) => p.key === 'schotter',
  )!;
  const at = (t: number) => quarry.moving(t, 2);
  const position = (t: number) =>
    at(t).find((p) => p.id === 'gravel-life:barrow')!.position;
  expect(position(30).x).toBeLessThan(position(16).x - 7);
  expect(position(45)).toEqual(position(0));
  const loaded = (t: number) => at(t).some((p) => p.id === 'gravel-life:bed');
  expect(loaded(30)).toBe(true);
  expect(loaded(38)).toBe(false);
  expect(at(31.5).some((p) => p.id.startsWith('gravel-life:dump:'))).toBe(true);
});

it('lässt die Arbeit am Kai unabhängig von den Schuppen weiterlaufen', () => {
  const state = levels()
    .find((l) => l.id === 'betrieb-kisten')!
    .build();
  const west = workplaces(state.network);
  const place = (site: string) => west.find((p) => p.site === site)!;
  expect(place('f1').key).toBe('holz');
  expect(place('f2').key).toBe('kartoffeln');
  expect(place('l1').key).toBe('kisten');
  state.economy.industries.find((i) => i.id === 'f2')!.recipes[
    place('f2').recipe
  ].status = 'full';
  expect(workStatus(state, place('f2'))).toBe('full');
  for (const site of ['f1', 'k1', 'l1'])
    expect(workStatus(state, place(site))).toBe('active');
});

it('bindet den Ladehof an Stückguteingang und die Schubkarre an den Kohlevorrat', () => {
  const s = levels()
    .find((l) => l.id === 'betrieb-ladehof')!
    .build();
  const places = workplaces(s.network);
  const yard = places.find((p) => p.site === 'g4')!;
  const coal = places.find((p) => p.site === 'k2')!;
  expect(yard.recipe).toBe(
    s.economy.industries
      .find((i) => i.id === 'g4')!
      .stores.findIndex((store) => store.commodity === 'Stückgut'),
  );
  const stack = (t: number) =>
    yard.moving(t, 1).find((p) => p.id === 'g4:parcel')!;
  expect(stack(15).position.x).toBeLessThan(stack(0).position.x - 6);
  expect(stack(15).position).toEqual(stack(21).position);
  expect(coal.moving(2, 0)).toEqual(coal.idle());
  expect(coal.moving(2, 1).length).toBeGreaterThan(coal.idle().length);
});
