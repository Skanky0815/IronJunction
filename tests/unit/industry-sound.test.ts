import { levels as previews } from '../../src/test-levels/levels/hoerprobe';
import { levelData, stationKeys } from '../../src/levels/catalog';
import { quayWorld } from '../../src/levels/quay';
import { startStation } from '../../src/simulation/district';
import { cargoSound, works } from '../../src/ui/sound/industry-profiles';
import { describe, expect, it } from 'vitest';
import { industryFocusPoint } from '../../src/rendering/industry-focus';
import { industryState, storeState } from '../../src/simulation/economy-state';
import { vehiclePoses } from '../../src/simulation/track';
import { createWorld } from '../../src/simulation/world';
import { industrySounds } from '../../src/ui/sound/industry-hearing';
import { cabEars } from '../../src/ui/sound/sound-ears';

describe('Betriebsgeräusche', () => {
  it.each(['saw', 'mine'] as const)('folgt der Produktion von %s', (id) => {
    const state = createWorld();
    state.paused = false;
    const site = industryState(state, id);
    const at = industryFocusPoint(state.network, id)!;
    const ears = cabEars({ ...at, angle: 0 }, 0);
    site.recipes[0].status = 'active';
    const outside = industrySounds(state, ears, [], null);
    expect(outside.map((s) => s.name)).toEqual([id]);
    const office = industrySounds(state, null, [], id);
    expect(office.find((s) => s.name === id)!.cutoff).toBeLessThan(
      outside[0].cutoff,
    );
    site.recipes[0].status = 'full';
    expect(industrySounds(state, ears, [], null)).toEqual([]);
    expect(industrySounds(state, null, [], id).map((s) => s.name)).toEqual([
      'clock',
    ]);
    state.paused = true;
    expect(industrySounds(state, ears, [], id)).toEqual([]);
  });

  it('lässt nur bei tatsächlicher Beladung Schotter rieseln', () => {
    const s = createWorld();
    s.paused = false;
    s.time = 11 * 3600;
    const poses = vehiclePoses(s);
    const wagon = poses.find((p) => !p.offstage)!;
    const ears = cabEars(wagon, 0);
    s.orders = [
      {
        id: 'probe',
        vehicleId: wagon.id,
        transportId: 'probe',
        from: 'mine',
        to: 'westhafen',
        site: 'mine',
        operation: 'load',
        commodity: 'Schotter',
        amount: 5,
        duration: 100,
        remaining: 90,
        phase: 'working',
      },
    ];
    const pouring = () =>
      industrySounds(s, ears, poses, null).some((x) => x.name === 'gravel');
    const stock = storeState(s, 'mine', 'Schotter')!;
    stock.amount = 5;
    expect(pouring()).toBe(true);
    stock.amount = 0;
    expect(pouring()).toBe(false);
    stock.amount = 5;
    s.orders[0].phase = 'ready';
    expect(pouring()).toBe(false);
  });
});

describe('Betriebe aller Stationen', () => {
  it.each(stationKeys)(
    'ordnet in %s jedem örtlichen Betrieb einen Klang zu',
    (station) => {
      const s = startStation(station, false);
      s.paused = false;
      for (const site of levelData(station).sites) {
        if (site.external) continue;
        const id = works(site.id);
        expect(id).toBe(site.id);
        expect(industrySounds(s, null, [], id).map((x) => x.name)).toContain(
          'clock',
        );
      }
    },
  );

  it('unterscheidet Ladegeräusche am selben Gleis nach Ware', () => {
    expect(cargoSound('Kartoffeln')).toBe('sacks');
    expect(cargoSound('Kohle')).toBe('coalwork');
    expect(cargoSound('Schnittholz')).toBe('timber');
    expect(cargoSound('Seefisch')).toBe('crates');
  });

  it('folgt der Kaikante auch bei stillstehender Produktion', () => {
    const s = startStation('westhafen', false);
    s.paused = false;
    for (const site of s.economy.industries)
      for (const r of site.recipes) r.status = 'closed';
    const quay = s.network.quay!;
    for (const x of [0, quay.length / 2, quay.length]) {
      const ears = cabEars({ ...quayWorld(quay, { x, y: 0 }), angle: 0 }, 0);
      expect(industrySounds(s, ears, [], null).map((x) => x.name)).toEqual([
        'waterfront',
      ]);
    }
  });
});

it.each(previews())(
  '$id startet pausiert mitten in den Ladearbeiten',
  ({ id, build }) => {
    const state = build();
    const [order] = state.orders;
    expect(state.paused).toBe(true);
    expect(order.phase).toBe('working');
    const poses = vehiclePoses(state);
    const wagon = poses.find((v) => v.id === order.vehicleId)!;
    const ears = cabEars(wagon, 0);
    expect(industrySounds(state, ears, poses, null)).toEqual([]);
    state.paused = false;
    const playing = industrySounds(state, ears, poses, null);
    const crane = id === 'hoerprobe-saegewerk' || id === 'hoerprobe-holzplatz';
    expect(playing.map((x) => x.name)).toContain(
      crane ? 'winch' : cargoSound(order.commodity),
    );
  },
);

it.each(['smlpr-schnittholz-saw-westhafen', 'smlpr-rundholz-kwLogs-lindenau'])(
  'vertont nur den aktiven Hub von %s',
  async (key) => {
    const { cargoReviewCases } =
      await import('../../src/test-levels/cargo-review-cases');
    const { cargoReviewState } =
      await import('../../src/test-levels/cargo-review-state');
    const s = cargoReviewState(
      cargoReviewCases().find((c) => c.key === key)!,
      'arbeit',
      1,
    );
    s.paused = false;
    const order = s.orders[0];
    const poses = vehiclePoses(s);
    const ears = cabEars(
      poses.find((p) => p.id === order.vehicleId)!,
      0,
    );
    order.duration = 180;
    const at = (second: number) => {
      order.remaining = 180 - second;
      return industrySounds(s, ears, poses, null).find((x) => x.cue);
    };
    expect(at(1)?.name).toBe('winch');
    expect(at(1.8)?.name).toBe('timber');
    expect(at(3)!.gain).toBeGreaterThan(at(6)!.gain);
    expect(at(10.6)?.cue?.offset).toBeGreaterThan(4);
    expect(at(13)?.name).toBe('winch');
    expect(at(17.9)).toBeUndefined();
    s.paused = true;
    expect(at(6)).toBeUndefined();
    s.paused = false;
    order.phase = 'ready';
    expect(at(6)).toBeUndefined();
  },
);
