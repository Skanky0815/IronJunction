import { describe, expect, it } from 'vitest';
import {
  audibleLocos,
  exhaustKind,
  locoEffort,
} from '../../src/ui/sound/loco-hearing';
import { locoStarts, motionOf } from '../../src/ui/sound/loco-starts';
import {
  exhaustTakeIndex,
  exhaustTakes,
} from '../../src/ui/sound/synth/exhaust-take';
import { SYNTH_RATE } from '../../src/ui/sound/synth/resonance';
import { vehiclePoses } from '../../src/simulation/track';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { locomotiveVehicle } from '../../src/simulation/locomotive-vehicle';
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
  it.each([
    ['Badische VI b', 11.764, 1.48],
    ['Württembergische T 5', 12.2, 1.45],
  ] as const)(
    'spielt bei %s vier Tenderlokschläge je Treibradumdrehung',
    (model, length, diameter) => {
      const { state, id } = standingLoco();
      Object.assign(state.vehicles[id], {
        model,
        length,
      });
      const eye = vehiclePoses(state).find((p) => p.id === id)!;
      const sound = audibleLocos(state, cabEars(eye, 0)).find(
        (v) => v.id === id,
      )!;
      expect(sound.kind).toBe('tank');
      expect(sound.beatMeters).toBeCloseTo((Math.PI * diameter) / 4);
    },
  );
  it.each([
    ['Preußische G 8.3', 6],
    ['Preußische G 8.2', 4],
  ] as const)('spielt bei %s den passenden Güterloktakt', (model, beats) => {
    const { state, id } = standingLoco();
    Object.assign(state.vehicles[id], {
      model,
      length: model.endsWith('3') ? 16.975 : 16.995,
    });
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    const heard = audibleLocos(state, cabEars(eye, 0)).find(
      (v) => v.id === id,
    )!;
    expect(heard.kind).toBe('goods');
    expect(heard.beatMeters).toBeCloseTo((Math.PI * 1.4) / beats);
  });
  it('spielt die S 10.2 mit sechs Schnellzugschlägen je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id].model = 'Preußische S 10.2';
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    const heard = audibleLocos(state, cabEars(eye, 0)).find(
      (v) => v.id === id,
    )!;
    expect(heard.kind).toBe('express');
    expect(heard.beatsPerTurn).toBe(6);
    expect(heard.beatMeters).toBeCloseTo((Math.PI * 1.98) / 6);
  });
  it.each([
    ['Preußische G 1', 1.35],
    ['Preußische G 2', 1.58],
    ['Preußische G 4.1', 1.34],
    ['Preußische G 5.1', 1.35],
  ] as const)(
    'spielt %s mit vier Güterzugschlägen je Radumdrehung',
    (model, diameter) => {
      const { state, id } = standingLoco();
      const engine = locomotiveClasses.find((c) => c.model === model)!;
      state.vehicles[id] = locomotiveVehicle(engine, id, engine.number);
      const eye = vehiclePoses(state).find((p) => p.id === id)!;
      const heard = audibleLocos(state, cabEars(eye, 0)).find(
        (v) => v.id === id,
      )!;
      expect(heard.kind).toBe('goods');
      expect(heard.beatsPerTurn).toBe(4);
      expect(heard.beatMeters).toBeCloseTo((Math.PI * diameter) / 4);
    },
  );
  it('spielt die P 10 mit sechs Schnellzugschlägen je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id].model = 'Preußische P 10';
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    const heard = audibleLocos(state, cabEars(eye, 0)).find(
      (v) => v.id === id,
    )!;
    expect(heard.kind).toBe('express');
    expect(heard.beatsPerTurn).toBe(6);
    expect(heard.beatMeters).toBeCloseTo((Math.PI * 1.75) / 6);
  });
  it('gibt der P 3.2 zwei Auspuffschläge je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id].model = 'Preußische P 3.2';
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    expect(
      audibleLocos(state, cabEars(eye, 0)).find((v) => v.id === id)?.beatMeters,
    ).toBeCloseTo(Math.PI * 0.865);
  });
  it('gibt der G 4.2 zwei Auspuffschläge je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id].model = 'Preußische G 4.2';
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    expect(
      audibleLocos(state, cabEars(eye, 0)).find((v) => v.id === id)?.beatMeters,
    ).toBeCloseTo(Math.PI * 0.67);
  });
  it('gibt der G 4.3 zwei Auspuffschläge je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id] = {
      ...state.vehicles[id],
      model: 'Preußische G 4.3',
      length: 15.1,
    };
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    const heard = audibleLocos(state, cabEars(eye, 0)).find((v) => v.id === id);
    expect(heard).toMatchObject({ kind: 'goods', beatsPerTurn: 2 });
    expect(heard?.beatMeters).toBeCloseTo(Math.PI * 0.675);
  });
  it('gibt der G 5.4 zwei Auspuffschläge je Radumdrehung', () => {
    const { state, id } = standingLoco();
    state.vehicles[id].model = 'Preußische G 5.4';
    const eye = vehiclePoses(state).find((p) => p.id === id)!;
    expect(
      audibleLocos(state, cabEars(eye, 0)).find((v) => v.id === id)?.beatMeters,
    ).toBeCloseTo(Math.PI * 0.675);
  });
  it('verkürzt die Dampfschläge beim Anfahren in vier Stufen', () => {
    const takes = exhaustTakes('express');
    const gaps = [0.8, 0.4, 0.26, 0.16];
    for (let beat = 0; beat < 8; beat++) {
      const lengths = gaps.map(
        (gap) => takes[exhaustTakeIndex(beat, gap)].length,
      );
      for (let i = 1; i < lengths.length; i++)
        expect(lengths[i]).toBeLessThan(lengths[i - 1]);
    }
  });

  it('setzt bei jedem Anfahrschlag kräftig ein und begrenzt Spitzen', () => {
    const count = Math.round(SYNTH_RATE * 0.02);
    for (const take of exhaustTakes('express').slice(0, 8)) {
      const onset = take.subarray(0, count);
      const power = onset.reduce((sum, sample) => sum + sample ** 2, 0) / count;
      expect(Math.sqrt(power)).toBeGreaterThan(0.13);
      expect(take.every((sample) => Math.abs(sample) <= 0.95)).toBe(true);
    }
  });

  it('variiert die Schläge über mehrere Radumdrehungen im Vierteltakt', () => {
    const sequence = Array.from({ length: 32 }, (_, beat) =>
      exhaustTakeIndex(beat, 0.6),
    );
    expect(sequence.slice(8, 16)).not.toEqual(sequence.slice(0, 8));
    for (const [beat, take] of sequence.entries()) {
      expect(take % 4).toBe(beat % 4);
      expect(take).toBeLessThan(8);
    }
  });

  it('unterscheidet Güterzug-, Schnellzug- und kleine Tenderlok', () => {
    const kind = (model: string, length: number) =>
      exhaustKind({ model, length });
    expect(kind('Preußische G 8.1', 18.29)).toBe('goods');
    expect(kind('Sächsische VIII V1', 16.792)).toBe('express');
    expect(kind('Sächsische XII H2', 18.971)).toBe('express');
    expect(kind('Preußische P 8', 18.59)).toBe('express');
    expect(kind('Preußische T 3', 8.59)).toBe('tank');
  });

  it.each([
    [10, 'tank'],
    [16, 'goods'],
  ] as const)(
    'vertont eine neue Lok ohne Modelleintrag bei %i m Länge als %s',
    (length, kind) => {
      const { state, id } = standingLoco();
      const loco = state.vehicles[id];
      loco.model = 'Neue Dampflok';
      loco.length = length;
      const eye = vehiclePoses(state).find((p) => p.id === id)!;
      const heard = audibleLocos(state, cabEars(eye, 0)).find(
        (v) => v.id === id,
      );
      expect(heard?.kind).toBe(kind);
      expect(heard?.beatMeters).toBeCloseTo((2 * Math.PI * 0.7) / 4);
      expect(heard?.placement.gain).toBeGreaterThan(0);
    },
  );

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

  it('erhält bei mittlerem Zoom die Höhen der Schienenstöße', () => {
    expect(placed(4).cutoff).toBeGreaterThan(4500);
    expect(placed(1).cutoff).toBeLessThan(2500);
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
