import { describe, expect, it } from 'vitest';
import { exhaustKind, locoEffort } from '../../src/ui/sound/loco-hearing';
import { locoStarts, motionOf } from '../../src/ui/sound/loco-starts';
import { createWorld } from '../../src/simulation/world';
import { cabEars, mapEars, placeSound } from '../../src/ui/sound/sound-ears';

function standingLoco() {
  const state = createWorld();
  const consist = state.consists.find(
    (c) =>
      !c.offstage &&
      c.vehicleIds.some((id) => state.vehicles[id].kind === 'locomotive'),
  )!;
  const id = consist.vehicleIds.find(
    (v) => state.vehicles[v].kind === 'locomotive',
  )!;
  consist.speed = 0;
  return { state, consist, id };
}

describe('Klänge der Dampflok', () => {
  it('unterscheidet Güterzug-, Schnellzug- und kleine Tenderlok', () => {
    const kind = (model: string, length: number) =>
      exhaustKind({ model, length });
    expect(kind('Preußische G 8.1', 18.29)).toBe('goods');
    expect(kind('Preußische P 8', 18.59)).toBe('express');
    expect(kind('Preußische T 3', 8.59)).toBe('tank');
  });

  it('pfeift beim Anfahren kurz im Rangieren und lang vor der Zugfahrt', () => {
    const { state, consist, id } = standingLoco();
    const before = motionOf(state);
    state.time += 0.05;
    expect(locoStarts(before, state)).toEqual([]);
    consist.speed = 0.1;
    consist.movementMode = 'shunt';
    expect(locoStarts(before, state)).toEqual([
      { id, whistle: 'shuntingWhistle' },
    ]);
    consist.movementMode = 'train';
    expect(locoStarts(before, state)).toEqual([
      { id, whistle: 'trainWhistle' },
    ]);
    expect(locoStarts(motionOf(state), state)).toEqual([]);
  });

  it('pfeift nicht nach dem Laden eines anderen Stands', () => {
    const { state, consist } = standingLoco();
    const before = motionOf(state);
    consist.speed = 2;
    state.time += 600;
    expect(locoStarts(before, state)).toEqual([]);
    state.time = before.time - 10;
    expect(locoStarts(before, state)).toEqual([]);
  });

  it('gibt Dampf beim Beschleunigen und schweigt beim Bremsen', () => {
    const { consist } = standingLoco();
    expect(locoEffort(consist)).toBe(0);
    consist.speed = 3;
    consist.acceleration = 0.2;
    expect(locoEffort(consist)).toBe(1);
    consist.acceleration = -0.3;
    expect(locoEffort(consist)).toBe(0);
  });

  it('klingt mit der Entfernung stufenlos leiser und dumpfer', () => {
    const heard = [40, 8, 2, 0.5].map((scale) => placed(scale));
    for (const [i, far] of heard.entries()) {
      if (!i) continue;
      expect(far.gain).toBeLessThan(heard[i - 1].gain * 0.75);
      expect(far.cutoff).toBeLessThan(heard[i - 1].cutoff);
    }
    expect(heard[0].gain).toBeGreaterThan(0.8);
    expect(placed(8, 300).gain).toBeLessThan(0.2);
  });

  it('blendet außerhalb des Bildes weich bis zur Stille aus', () => {
    const edge = 1000 / 2 / 8;
    const steps = [0, 20, 40, 60, 80].map((m) => placed(8, edge + m).gain);
    for (const [i, gain] of steps.entries())
      if (i) expect(gain).toBeLessThanOrEqual(steps[i - 1]);
    expect(steps[1]).toBeGreaterThan(0);
    expect(steps[4]).toBe(0);
    expect(placed(1, 500 + 25).gain).toBe(0);
    expect(placed(1, 490).gain).toBeGreaterThan(0);
  });

  it('liegt im Stereobild auf der Seite des Bildes', () => {
    expect(placed(8).pan).toBeCloseTo(0);
    expect(placed(8, 40).pan).toBeGreaterThan(0.3);
    expect(placed(8, -40).pan).toBeLessThan(-0.3);
    expect(placed(8, 40, Math.PI).pan).toBeLessThan(-0.3);
  });

  it('dreht im Führerstand mit der Blickrichtung', () => {
    const eye = { x: 0, y: 0, angle: 0 };
    const south = { x: 0, y: 30 };
    expect(placeSound(cabEars(eye, 0), south).pan).toBeGreaterThan(0.5);
    expect(placeSound(cabEars(eye, Math.PI), south).pan).toBeLessThan(-0.5);
    expect(placeSound(cabEars(eye, 0), eye)).toMatchObject({ pan: 0 });
  });
});

function placed(scale: number, east = 0, rotation = 0) {
  const viewport = { clientWidth: 1000, clientHeight: 800 };
  const view = { scale, tx: 500, ty: 400, rotation };
  return placeSound(mapEars(view, viewport), { x: east, y: 0 });
}
