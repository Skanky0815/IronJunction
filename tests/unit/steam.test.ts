import { gt44Level } from '../../src/test-levels/levels/gt44';
import { gt44Anchors } from '../../src/rendering/gt44-gear';
import { malletPose } from '../../src/rendering/gt44-track';
import { point, transform } from '../../src/rendering/modular/assembly';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import { describe, expect, it } from 'vitest';
import { createEmitters } from '../../src/rendering/steam/steam-emitters';
import type {
  LocoSteam,
  SteamView,
} from '../../src/rendering/steam/steam-emitters';
import {
  createSteamField,
  GLOBAL_BUDGET,
  PUFF_FLOATS,
  REBASE_AFTER,
} from '../../src/rendering/steam/steam-field';
import type { Puff, SteamField } from '../../src/rendering/steam/steam-field';
import { dice, hash, textSeed } from '../../src/rendering/steam/steam-noise';
import {
  longestLife,
  puff,
  RECIPES,
} from '../../src/rendering/steam/steam-puffs';
import type { PuffKind } from '../../src/rendering/steam/steam-puffs';
import {
  beatsBetween,
  beatStride,
  BEATS_PER_TURN,
  detail,
  DRAIN_DISTANCE,
  DRAIN_STAND,
  LOCO_BUDGET,
  MAX_BEAT_RATE,
  MIN_LOD,
  RATES,
  ticksBetween,
  VALVE_CHANCE,
  VALVE_LENGTH,
  VALVE_PERIOD,
  VALVE_STAND,
  valveOpen,
} from '../../src/rendering/steam/steam-rules';
import { steamPose } from '../../src/rendering/steam/steam-points';
import { steamView } from '../../src/rendering/steam/steam-view';
import {
  AMBIENT_FRAME_MS,
  createPacer,
  locoSteam,
} from '../../src/rendering/world-view-steam';
import { createWorld } from '../../src/simulation/world';
import type { GameState } from '../../src/shared/types';

const RADIUS = 0.675;
const FRAME = 1 / 60;
const FULL: SteamView = { lod: 1, ambient: true };
const BARE: SteamView = { lod: 1, ambient: false };

const kindOf = (p: Puff) =>
  (Object.keys(RECIPES) as PuffKind[]).find(
    (kind) => RECIPES[kind].drag === p.drag,
  )!;

function recorder(capacity?: number) {
  const field = createSteamField(capacity),
    puffs: Puff[] = [],
    spy = {
      emit(p: Puff) {
        puffs.push(p);
        field.emit(p);
      },
      clear: field.clear,
    } as unknown as SteamField;
  return { field, puffs, emitters: createEmitters(spy) };
}

function loco(time: number, x: number, more: Partial<LocoSteam> = {}) {
  return {
    id: 'lok-01',
    time,
    phase: -x / RADIUS,
    speed: 0,
    acceleration: 0,
    velocity: { x: 0, y: 0 },
    axis: { x: 1, y: 0 },
    chimney: { x, y: 0, z: 4.5 },
    cylinders: [
      { x: x - 0.2, y: -1.2, z: 1.2 },
      { x: x - 0.2, y: 1.2, z: 1.2 },
    ],
    valve: { x: x - 6, y: 0, z: 4.4 },
    coaling: false,
    sheltered: false,
    visible: true,
    ...more,
  } satisfies LocoSteam;
}

type Drive = {
  from?: number;
  seconds: number;
  acceleration?: number;
  speed?: number;
  x?: number;
  view?: SteamView;
  more?: Partial<LocoSteam>;
};

function drive(rec: ReturnType<typeof recorder>, d: Drive) {
  let x = d.x ?? 0,
    speed = d.speed ?? 0,
    time = d.from ?? 0;
  const acceleration = d.acceleration ?? 0,
    end = time + d.seconds;
  while (time < end - 1e-9) {
    speed = Math.max(0, speed + acceleration * FRAME);
    x += speed * FRAME;
    time += FRAME;
    const state = loco(time, x, {
      speed,
      acceleration: speed ? acceleration : 0,
      velocity: { x: speed, y: 0 },
      ...d.more,
    });
    rec.emitters.step(time, [state], d.view ?? FULL);
  }
  return { x, speed, time };
}

describe('Auspuffschläge', () => {
  it('zählt vier Schläge je Radumdrehung in beiden Drehrichtungen', () => {
    expect(BEATS_PER_TURN).toBe(4);
    expect(beatsBetween(0.01, 2 * Math.PI + 0.01)).toBe(4);
    expect(beatsBetween(-0.01, -20 * Math.PI - 0.01)).toBe(40);
    expect(beatsBetween(0.2, 0.3)).toBe(0);
  });

  it('stößt je Schlag eine Dampfwolke aus, synchron zur Radphase', () => {
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0, { speed: 1 })], BARE);
    const end = drive(rec, { seconds: 6, speed: 2, view: BARE }),
      beats = beatsBetween(0, -end.x / RADIUS),
      first = rec.puffs.filter((p) => kindOf(p) === 'steam' && p.vz > 4.2);
    expect(beats).toBeGreaterThan(8);
    const births = [...new Set(rec.puffs.map((p) => p.birth.toFixed(2)))];
    expect(births.length).toBeGreaterThanOrEqual(beats);
    expect(first.length).toBeGreaterThanOrEqual(beats);
    const quarter = (Math.PI / 2) * RADIUS,
      steam = rec.puffs.filter((p) => kindOf(p) === 'steam');
    for (const p of steam) {
      const turns = p.x / quarter;
      expect(Math.abs(turns - Math.round(turns))).toBeLessThan(0.12);
    }
  });

  it('fasst schnelle Schläge zusammen und stößt beim Bremsen keine aus', () => {
    expect(beatStride(3, 1)).toBe(1);
    expect(beatStride(MAX_BEAT_RATE * 3, 1)).toBe(3);
    expect(beatStride(MAX_BEAT_RATE, 0.5)).toBe(2);
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0, { speed: 10 })], BARE);
    drive(rec, { seconds: 4, speed: 10, acceleration: -0.6, view: BARE });
    const kinds = new Set(rec.puffs.map(kindOf));
    expect([...kinds]).toEqual(['drift']);
  });

  it('färbt den Rauch unter Last dunkler', () => {
    const light = recorder(),
      heavy = recorder(),
      shade = (rec: ReturnType<typeof recorder>) => {
        const smoke = rec.puffs.filter((p) => kindOf(p) === 'smoke');
        return smoke.reduce((sum, p) => sum + p.shade, 0) / smoke.length;
      };
    for (const [rec, acceleration] of [
      [light, 0],
      [heavy, 0.3],
    ] as const) {
      rec.emitters.step(0, [loco(0, 0, { speed: 6 })], BARE);
      drive(rec, { seconds: 5, speed: 6, acceleration, view: BARE });
    }
    expect(shade(heavy)).toBeGreaterThan(shade(light) + 0.1);
  });
});

describe('Zylinderhähne', () => {
  const drains = (rec: ReturnType<typeof recorder>) =>
    rec.puffs.filter((p) => kindOf(p) === 'drain');

  it('bläst an allen vier Hähnen der Gt im Bogen nach außen', () => {
    const state = gt44Level.build();
    const v = state.vehicles['gt44-5751'];
    const pose = malletPose(state, v);
    const anchors = gt44Anchors(0, pose.joint);
    const rec = recorder();
    const source = locoSteam(state, v, 0, () => true)!;
    rec.emitters.step(0, [source], BARE);
    rec.emitters.step(
      0.25,
      [{ ...source, time: 0.25, speed: 0.1, drains: true }],
      BARE,
    );
    expect(drains(rec)).toHaveLength(4);
    for (const end of [1, -1]) {
      const angle = pose.angle + (end > 0 ? pose.joint : 0);
      for (const side of [-1, 1]) {
        const q = transform(
          anchors['drain:' + end + ':' + side],
          point(pose.x, pose.y, RAIL_LEVEL),
          pose.angle,
        );
        const jet = drains(rec).find(
          (p) => Math.hypot(p.x - q.x, p.y - q.y) < 0.001,
        )!;
        expect(jet.z).toBeCloseTo(q.z);
        expect(
          side * (jet.vy * Math.cos(angle) - jet.vx * Math.sin(angle)),
        ).toBeGreaterThan(0);
      }
    }
  });

  it('blasen beim Anfahren aus dem Stand auf den ersten Metern', () => {
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0)], BARE);
    drive(rec, { seconds: 20, acceleration: 0.3, view: BARE });
    const seen = drains(rec);
    expect(seen.length).toBeGreaterThan(20);
    expect(Math.max(...seen.map((p) => p.x))).toBeLessThan(DRAIN_DISTANCE + 1);
    expect(seen.every((p) => p.z < 2 && p.shade <= 0.05)).toBe(true);
    expect(new Set(seen.map((p) => Math.sign(p.y))).size).toBe(2);
    expect(seen.every((p) => Math.sign(p.vy) === Math.sign(p.y))).toBe(true);
  });

  it('bleiben nach kurzem Halt und bei laufender Fahrt geschlossen', () => {
    const running = recorder();
    running.emitters.step(0, [loco(0, 0, { speed: 5 })], BARE);
    drive(running, { seconds: 5, speed: 5, view: BARE });
    expect(drains(running)).toHaveLength(0);
    const brief = recorder();
    brief.emitters.step(0, [loco(0, 0, { speed: 5 })], BARE);
    const moved = drive(brief, { seconds: 2, speed: 5, view: BARE }),
      stopped = drive(brief, {
        from: moved.time,
        x: moved.x,
        seconds: DRAIN_STAND / 2,
        view: BARE,
      });
    drive(brief, {
      from: stopped.time,
      x: stopped.x,
      seconds: 6,
      acceleration: 0.3,
      view: BARE,
    });
    expect(drains(brief)).toHaveLength(0);
  });
});

describe('Stehende Lok', () => {
  it('zeigt mit Kulisse eine dünne Fahne, ohne Kulisse nichts', () => {
    const quiet = recorder(),
      bare = recorder();
    quiet.emitters.step(0, [loco(0, 0)], FULL);
    bare.emitters.step(0, [loco(0, 0)], BARE);
    const end = drive(quiet, { seconds: 10 });
    drive(bare, { seconds: 10, view: BARE });
    expect(bare.puffs).toHaveLength(0);
    expect(quiet.puffs.every((p) => kindOf(p) === 'idle')).toBe(true);
    expect(quiet.puffs.length).toBeCloseTo(10 * RATES.idle, -1);
    expect(quiet.field.active(end.time)).toBe(true);
    expect(quiet.field.lively(end.time)).toBe(false);
  });

  it('bleibt im Lokschuppen ohne Fahne', () => {
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0, { sheltered: true })], FULL);
    drive(rec, { seconds: 10, more: { sheltered: true } });
    expect(rec.puffs).toHaveLength(0);
  });

  it('raucht beim Bekohlen dunkel, auch ohne Kulisse', () => {
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0)], BARE);
    const end = drive(rec, {
      seconds: 10,
      view: BARE,
      more: { coaling: true },
    });
    expect(rec.puffs.length).toBeGreaterThan(30);
    expect(rec.puffs.every((p) => kindOf(p) === 'firing')).toBe(true);
    expect(Math.min(...rec.puffs.map((p) => p.shade))).toBeGreaterThan(0.75);
    expect(rec.field.lively(end.time)).toBe(true);
  });

  it('bläst das Sicherheitsventil erst nach langem Stand und nur zeitweise ab', () => {
    const seed = textSeed('lok-01');
    let open = 0;
    for (let t = 0; t < 400 * VALVE_PERIOD; t += 1)
      if (valveOpen(seed, t)) open++;
    const share = open / (400 * VALVE_PERIOD);
    expect(share).toBeGreaterThan(
      (0.6 * VALVE_CHANCE * VALVE_LENGTH) / VALVE_PERIOD,
    );
    expect(share).toBeLessThan(
      (1.5 * VALVE_CHANCE * VALVE_LENGTH) / VALVE_PERIOD,
    );
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0)], FULL);
    drive(rec, { seconds: 8 * VALVE_PERIOD });
    const valve = rec.puffs.filter((p) => kindOf(p) === 'valve');
    expect(valve.length).toBeGreaterThan(20);
    expect(Math.min(...valve.map((p) => p.birth))).toBeGreaterThan(VALVE_STAND);
    const during = (p: Puff) =>
      valveOpen(seed, p.birth) || valveOpen(seed, p.birth + 0.1);
    expect(valve.every(during)).toBe(true);
  });
});

describe('Bestimmtheit und Budget', () => {
  it('liefert bei gleichem Verlauf dieselben Partikel', () => {
    const run = () => {
      const rec = recorder();
      rec.emitters.step(0, [loco(0, 0)], FULL);
      drive(rec, { seconds: 25, acceleration: 0.25 });
      return rec;
    };
    const a = run(),
      b = run();
    expect(a.puffs.length).toBeGreaterThan(100);
    expect(a.field.data).toEqual(b.field.data);
    expect(hash(7, 3)).toBe(hash(7, 3));
    expect(dice(1, 2)()).not.toBe(dice(1, 3)());
    const roll = dice(5, 9),
      again = dice(5, 9);
    expect(puff('steam', { x: 0, y: 0, z: 4 }, 1, roll)).toEqual(
      puff('steam', { x: 0, y: 0, z: 4 }, 1, again),
    );
  });

  it('hält das Budget je Lok und insgesamt ein', () => {
    const rec = recorder();
    let time = 0,
      peak = 0;
    const ids = Array.from({ length: 16 }, (_, i) => `lok-${i}`);
    rec.emitters.step(0, [loco(0, 0, { speed: 20 })], FULL);
    for (let x = 0; time < 40; time += FRAME, x += 20 * FRAME) {
      rec.emitters.step(
        time,
        ids.map((id, i) =>
          loco(time, x, {
            id,
            speed: 20,
            acceleration: 0.3,
            chimney: { x, y: i * 5, z: 4.5 },
          }),
        ),
        FULL,
      );
      peak = Math.max(peak, rec.field.alive(time));
    }
    expect(rec.field.used).toBeLessThanOrEqual(GLOBAL_BUDGET);
    expect(peak).toBeLessThanOrEqual(GLOBAL_BUDGET);
    const single = recorder();
    single.emitters.step(0, [loco(0, 0, { speed: 20 })], FULL);
    drive(single, { seconds: 30, speed: 20, acceleration: 0.3 });
    expect(single.field.alive(30)).toBeLessThanOrEqual(LOCO_BUDGET);
    expect(single.field.alive(30)).toBeGreaterThan(40);
  });

  it('spart Partikel in der Übersicht und bei Loks außerhalb des Bildes', () => {
    expect(detail(48)).toBe(1);
    expect(detail(1)).toBe(MIN_LOD);
    const near = recorder(),
      far = recorder(),
      hidden = recorder();
    for (const [rec, view, visible] of [
      [near, FULL, true],
      [far, { lod: MIN_LOD, ambient: true }, true],
      [hidden, FULL, false],
    ] as const) {
      rec.emitters.step(0, [loco(0, 0, { visible })], view);
      drive(rec, { seconds: 15, acceleration: 0.4, view, more: { visible } });
    }
    expect(hidden.puffs).toHaveLength(0);
    expect(far.puffs.length).toBeLessThan(near.puffs.length * 0.6);
    expect(far.puffs.length).toBeGreaterThan(10);
  });

  it('begrenzt nachzuholende Zeitpunkte nach einer Lücke', () => {
    expect(ticksBetween(0, 1, 4)).toEqual([0.25, 0.5, 0.75, 1]);
    expect(ticksBetween(0, 100, 4).length).toBeLessThanOrEqual(8);
    expect(ticksBetween(0, 100, 4).at(-1)).toBe(100);
  });
});

describe('Ruhe nach dem Halt', () => {
  it('verliert nach der längsten Lebensdauer alle Partikel', () => {
    const rec = recorder();
    rec.emitters.step(0, [loco(0, 0)], BARE);
    const run = drive(rec, { seconds: 12, acceleration: 0.3, view: BARE }),
      stop = drive(rec, {
        from: run.time,
        x: run.x,
        speed: run.speed,
        seconds: 12,
        acceleration: -0.6,
        view: BARE,
      });
    expect(stop.speed).toBe(0);
    expect(rec.field.active(run.time)).toBe(true);
    const rest = drive(rec, {
      from: stop.time,
      x: stop.x,
      seconds: longestLife() + 0.1,
      view: BARE,
    });
    expect(rec.field.active(rest.time)).toBe(false);
    expect(rec.field.alive(rest.time)).toBe(0);
  });

  it('fordert nur für lebende Partikel Bilder an und friert in Pause ein', () => {
    const field = createSteamField(),
      pace = createPacer(field),
      running = { paused: false } as GameState,
      paused = { paused: true } as GameState,
      roll = dice(1, 1),
      at = { x: 0, y: 0, z: 4 };
    expect(pace(running, 0, 0)).toBe(false);
    field.emit(puff('steam', at, 0, roll));
    expect(pace(running, 1, 0)).toBe(true);
    expect(pace(paused, 1, 0)).toBe(false);
    expect(pace(running, longestLife() + 1, 0)).toBe(false);
    field.emit(puff('idle', at, 100, roll));
    expect(field.lively(101)).toBe(false);
    expect(pace(running, 101, 1000)).toBe(true);
    expect(pace(running, 101, 1000 + AMBIENT_FRAME_MS / 2)).toBe(false);
    expect(pace(running, 101, 1000 + AMBIENT_FRAME_MS)).toBe(true);
  });
});

describe('Partikelfeld', () => {
  it('hält die Geburtszeit über lange Spielzeit genau', () => {
    const field = createSteamField(8),
      roll = dice(3, 3),
      at = { x: 0, y: 0, z: 4 };
    let time = 5e6;
    for (; time < 5e6 + 3 * REBASE_AFTER; time += 1.3)
      field.emit(puff('smoke', at, time, roll));
    const last = time - 1.3,
      slot = ((field.emitted - 1) % 8) * PUFF_FLOATS,
      age = field.clock(last + 0.25) - field.data[slot + 3];
    expect(field.clock(last)).toBeLessThanOrEqual(REBASE_AFTER + 2);
    expect(age).toBeCloseTo(0.25, 3);
    expect(field.used).toBe(8);
  });

  it('beginnt neu, sobald alle Partikel erloschen sind', () => {
    const field = createSteamField(64),
      roll = dice(4, 4),
      at = { x: 0, y: 0, z: 4 };
    for (let i = 0; i < 20; i++) field.emit(puff('steam', at, i * 0.1, roll));
    expect(field.used).toBe(20);
    field.emit(puff('steam', at, 60, roll));
    expect(field.used).toBe(1);
    expect(field.alive(60.5)).toBe(1);
  });
});

describe('Lage und Ansicht', () => {
  it('setzt Schornstein und Zylinder an die stehende Lok', () => {
    const s = createWorld(),
      v = Object.values(s.vehicles).find((x) => x.kind === 'locomotive')!,
      pose = steamPose(s, v)!,
      sample = locoSteam(s, v, s.time, () => true)!;
    expect(pose.chimney.z).toBeGreaterThan(3.5);
    expect(pose.cylinders).toHaveLength(2);
    const [left, right] = pose.cylinders,
      middle = { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 };
    expect(Math.hypot(left.x - right.x, left.y - right.y)).toBeGreaterThan(2);
    expect(
      Math.hypot(middle.x - pose.chimney.x, middle.y - pose.chimney.y),
    ).toBeLessThan(1.5);
    expect(sample.speed).toBe(0);
    expect(sample.visible).toBe(true);
    expect(Math.hypot(sample.axis.x, sample.axis.y)).toBeCloseTo(1, 6);
  });

  it('rechnet Bildgröße und Sonnenrichtung aus der Kamera', () => {
    const size = { clientWidth: 1000, clientHeight: 500 },
      top = steamView({ scale: 10, tx: 0, ty: 0 }, size, [0, 0, 1]),
      turned = steamView(
        { scale: 10, tx: 0, ty: 0, rotation: Math.PI / 2 },
        size,
        [2, 0, 0],
      );
    expect(top.pixel).toEqual([0.02, 0.04]);
    expect(top.toSun[2]).toBeCloseTo(1, 6);
    expect(Math.hypot(...turned.toSun)).toBeCloseTo(1, 6);
    expect(turned.toSun[1]).toBeCloseTo(-1, 6);
    expect(top.depth).toBeGreaterThan(0);
  });
});
