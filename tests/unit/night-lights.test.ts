import { describe, expect, it } from 'vitest';
import { daylightAt } from '../../src/rendering/daylight';
import { GLOW_VERTEX } from '../../src/rendering/gpu/gpu-shader';
import {
  GLOW_DAY,
  GLOW_NEAR,
  glowArrays,
  GLOW_STATE,
  GLOW_VERTEX_SOURCE,
} from '../../src/rendering/gpu/gpu-light-glows';
import {
  groundDepth,
  HAZE_REACH,
  hazeOf,
  hazeReach,
  twilight,
} from '../../src/rendering/haze';
import { glowPanes, PANE_FLOATS } from '../../src/rendering/lights/glow-panes';
import {
  FIELD_FLOATS,
  fieldArea,
  fieldSize,
  packLamp,
  packPanes,
  reaches,
} from '../../src/rendering/lights/light-field';
import {
  FIELD_VERTEX,
  LAMP_GLSL,
  PANE_HASH,
} from '../../src/rendering/lights/light-shader';
import {
  createLightSet,
  FALLOFF_CORE,
  FALLOFF_GLSL,
  LIGHT_LOOKS,
  LIGHT_WRAP,
  lightFacing,
  lightFalloff,
  WINDOW_LIGHT,
  windowPower,
} from '../../src/rendering/lights/light-sources';
import type { LightSource } from '../../src/rendering/lights/light-sources';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import {
  FOOT_SHADE,
  footShade,
  THREE_MODEL_FRAGMENT,
} from '../../src/rendering/three/three-shader';
import { locoLampLights } from '../../src/rendering/world-view-loco-lamps';
import { level } from '../../src/test-levels/levels/t3-g10';

const lamp = (x: number, y: number, tone: LightSource['tone'] = 'gas') => ({
  x,
  y,
  z: 3.5,
  tone,
});
const at = (hour: number) => daylightAt(hour * 3600);

describe('Abfall und Farbe des Lampenlichts', () => {
  it('fällt vom Lampenfuß stetig bis zur Reichweite auf null', () => {
    expect(lightFalloff(0, 9)).toBe(1);
    expect(lightFalloff(9, 9)).toBe(0);
    expect(lightFalloff(12, 9)).toBe(0);
    let last = 1;
    for (let r = 0.5; r < 9; r += 0.5) {
      const now = lightFalloff(r, 9);
      expect(now).toBeLessThan(last);
      last = now;
    }
    expect(lightFalloff(3, 9)).toBeLessThan(0.45);
    expect(FALLOFF_GLSL).toContain((FALLOFF_CORE * FALLOFF_CORE).toFixed(1));
  });

  it('hält alle Lichtquellen warm und Laternen heller als Lokomotivlampen', () => {
    for (const { color } of [...Object.values(LIGHT_LOOKS), WINDOW_LIGHT]) {
      expect(color[0]).toBeGreaterThanOrEqual(color[1]);
      expect(color[1]).toBeGreaterThan(color[2]);
      expect(color[2]).toBeLessThan(0.6);
    }
    expect(LIGHT_LOOKS.gas.color[1]).toBeGreaterThan(
      LIGHT_LOOKS.electric.color[1],
    );
    expect(LIGHT_LOOKS.oil.power).toBeLessThan(LIGHT_LOOKS.gas.power / 2);
    expect(LIGHT_LOOKS.oil.reach).toBeLessThan(LIGHT_LOOKS.gas.reach);
    expect(WINDOW_LIGHT.power).toBeLessThan(LIGHT_LOOKS.oil.power);
  });

  it('beleuchtet zugewandte Flächen voll und abgewandte nur als Streulicht', () => {
    const toLight = { x: 3, y: 0, z: 0 };
    expect(lightFacing({ x: 1, y: 0, z: 0 }, toLight)).toBeCloseTo(1);
    expect(lightFacing({ x: -1, y: 0, z: 0 }, toLight)).toBeCloseTo(LIGHT_WRAP);
    expect(lightFacing({ x: 0, y: 0, z: 1 }, toLight)).toBeCloseTo(LIGHT_WRAP);
    expect(LAMP_GLSL).toContain(LIGHT_WRAP.toFixed(2));
    expect(THREE_MODEL_FRAGMENT).toContain('lampLight(vWorld, normal)');
  });

  it('lässt kleine Scheiben nicht leuchten und große nicht überstrahlen', () => {
    expect(windowPower(0.1)).toBe(0);
    expect(windowPower(0.45)).toBeCloseTo(WINDOW_LIGHT.power / 2);
    expect(windowPower(4)).toBe(WINDOW_LIGHT.power);
  });
});

describe('Lichtquellenliste', () => {
  it('zählt nur echte Änderungen der bewegten Lampen', () => {
    const set = createLightSet();
    set.add([lamp(1, 2)]);
    const added = set.version();
    expect(set.move([lamp(5, 5, 'oil')])).toBe(true);
    const moved = set.version();
    expect(moved).toBeGreaterThan(added);
    const shown = set.moving();
    expect(set.move([lamp(5, 5, 'oil')])).toBe(false);
    expect(set.moving()).toBe(shown);
    expect(set.version()).toBe(moved);
    expect(set.move([lamp(5.5, 5, 'oil')])).toBe(true);
    set.add([]);
    expect(set.version()).toBe(moved + 1);
  });

  it('setzt die Lampen einer rangierenden T 3 an beide Enden', () => {
    const s = level.build(),
      lights = locoLampLights(s, renderVehiclePoses(s));
    expect(lights).toHaveLength(2);
    expect(lights.every((l) => l.tone === 'oil')).toBe(true);
    expect(lights[0].aim!.x).toBeCloseTo(-1);
    expect(lights[1].aim!.x).toBeCloseTo(1);
    expect(lights[1].x - lights[0].x).toBeGreaterThan(6);
    for (const l of lights) expect(l.z).toBeGreaterThan(1.5);
  });
});

describe('Lichtfeld', () => {
  it('rastet auf Texel ein und deckt den sichtbaren Bereich', () => {
    const size = fieldSize(2),
      a = fieldArea({ x: 500.03, y: 300.07 }, 64, size),
      b = fieldArea({ x: 500.05, y: 300.09 }, 64, size),
      texel = 128 / size;
    expect(fieldSize(1)).toBe(size / 2);
    expect(a).toEqual(b);
    expect(a.span).toBe(128);
    expect(a.x / texel).toBeCloseTo(Math.round(a.x / texel), 6);
    expect(a.x).toBeLessThanOrEqual(500.03 - 64);
    expect(a.x).toBeGreaterThan(500.03 - 64 - texel);
  });

  it('lässt Lampen außerhalb ihrer Reichweite weg', () => {
    const area = { x: 100, y: 100, span: 50 };
    expect(reaches(area, 125, 125, 9)).toBe(true);
    expect(reaches(area, 95, 125, 9)).toBe(true);
    expect(reaches(area, 90, 125, 9)).toBe(false);
    expect(reaches(area, 125, 160, 9)).toBe(false);
    expect(reaches(area, 158, 149, 9)).toBe(true);
  });

  it('schreibt Lampen und Fensterscheiben in gleich große Datensätze', () => {
    const out = new Float32Array(FIELD_FLOATS * 2);
    packLamp(out, FIELD_FLOATS, lamp(7, 8, 'electric'));
    expect([...out.slice(FIELD_FLOATS, FIELD_FLOATS + 4)]).toEqual([
      7,
      8,
      3.5,
      Math.fround(LIGHT_LOOKS.electric.reach),
    ]);
    expect(out[FIELD_FLOATS + 11]).toBe(0);
    const turned = [0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 100, 200, 0.5, 1],
      panes = new Float32Array([2, 0, 3, 1, 1, 0, 0, 0.08]),
      record = packPanes(panes, turned, [100, 200]);
    expect(record).toHaveLength(FIELD_FLOATS);
    expect(record[0]).toBeCloseTo(100);
    expect(record[1]).toBeCloseTo(200 + 2 + WINDOW_LIGHT.stand);
    expect(record[2]).toBeCloseTo(3.5);
    expect([...record.slice(8, 14)]).toEqual([2, 0, 3, 1, 100, 200]);
  });

  it('wählt beleuchtete Scheiben mit derselben Streuung wie das Fensterglühen', () => {
    for (const part of PANE_HASH) {
      expect(GLOW_VERTEX).toContain(part);
      expect(FIELD_VERTEX).toContain(part);
    }
  });
});

describe('Fensterscheiben als Lichtquellen', () => {
  const quad = (x: number, w: number, h: number) => [
    [x, 0, 1],
    [x + w, 0, 1],
    [x + w, 0, 1 + h],
    [x, 0, 1 + h],
  ];
  const glass = [quad(0, 1, 1), quad(3, 0.3, 0.3), quad(6, 1, 1)];
  const kinds = [1, 3, 2];
  const position = glass.flat(2),
    normal = glass.flatMap((q) => q.flatMap(() => [0, -127, 0, 0])),
    glow = glass.flatMap((q, i) =>
      q.flatMap(() => [q[0][0] + 0.5, 0, 1.5, kinds[i]]),
    ),
    index = glass.flatMap((_, i) =>
      [0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner),
    );

  it('fasst die Dreiecke einer Scheibe zusammen und lässt Signallampen und Kleinteile aus', () => {
    const panes = glowPanes(position, normal, glow, index);
    expect(panes).toHaveLength(PANE_FLOATS);
    expect([...panes.slice(0, 4)]).toEqual([0.5, 0, 1.5, 1]);
    expect(panes[5]).toBeCloseTo(-1);
    expect(panes[7]).toBeCloseTo(WINDOW_LIGHT.power);
  });
});

describe('Lampenschein mit Tiefenprüfung', () => {
  it('prüft die Tiefe, ohne sie zu schreiben, und liegt knapp vor der Lampe', () => {
    expect(GLOW_STATE.depthTest).toBe(true);
    expect(GLOW_STATE.depthMask).toBe(false);
    expect(GLOW_STATE.blendMode).toBe('add');
    expect(GLOW_VERTEX_SOURCE).toContain('worldDepth(depth)');
    expect(GLOW_VERTEX_SOURCE).toContain(`+ ${GLOW_NEAR.toFixed(2)}`);
    expect(GLOW_NEAR).toBeGreaterThan(0.2);
    expect(GLOW_NEAR).toBeLessThan(0.8);
  });

  it('baut je Lampe ein Rechteck mit Farbe, Radius und Blickrichtung', () => {
    const arrays = glowArrays([
      lamp(1, 2),
      { ...lamp(4, 5, 'oil'), aim: { x: 0, y: -1 } },
    ]);
    expect(arrays.position).toHaveLength(24);
    expect(arrays.index).toHaveLength(12);
    expect([...arrays.position.slice(12, 15)]).toEqual([4, 5, 3.5]);
    expect(arrays.look[3]).toBeCloseTo(LIGHT_LOOKS.gas.halo);
    expect([...arrays.aim.slice(0, 2)]).toEqual([0, 0]);
    expect([...arrays.aim.slice(16, 18)]).toEqual([0, -1]);
    expect(arrays.aim[3]).toBe(GLOW_DAY.gas);
    expect(arrays.aim[19]).toBeCloseTo(GLOW_DAY.oil);
    expect(GLOW_DAY.gas).toBe(0);
  });
});

describe('Dunst im Tagesverlauf', () => {
  it('ist mittags am schwächsten und in der Dämmerung am stärksten', () => {
    const noon = hazeOf(at(13)).strength;
    for (let hour = 0; hour < 24; hour += 0.25)
      expect(hazeOf(at(hour)).strength).toBeGreaterThanOrEqual(noon - 1e-9);
    expect(noon).toBeLessThan(0.1);
    expect(hazeOf(at(18.5)).strength).toBeGreaterThan(noon * 2);
    expect(hazeOf(at(8)).strength).toBeGreaterThan(noon * 2);
    expect(hazeOf(at(18.5)).strength).toBeGreaterThan(hazeOf(at(2)).strength);
    expect(hazeOf(at(18.5)).strength).toBeLessThan(0.35);
    expect(twilight(at(13))).toBe(0);
    expect(twilight(at(2))).toBe(0);
  });

  it('wechselt die Farbe von hell über warm zu dunkelblau ohne Sprünge', () => {
    const noon = hazeOf(at(13)).color,
      dusk = hazeOf(at(18.5)).color,
      night = hazeOf(at(2)).color;
    expect(noon[2]).toBeGreaterThan(noon[0]);
    expect(dusk[0]).toBeGreaterThan(dusk[2]);
    expect(night[2]).toBeGreaterThan(night[0]);
    expect(Math.max(...night)).toBeLessThan(0.3);
    for (let hour = 0; hour < 24; hour += 0.05) {
      const a = hazeOf(at(hour)),
        b = hazeOf(at(hour + 0.05));
      expect(Math.abs(a.strength - b.strength)).toBeLessThan(0.03);
      a.color.forEach((v, i) =>
        expect(Math.abs(v - b.color[i])).toBeLessThan(0.12),
      );
    }
  });

  it('wirkt nur in der Übersicht', () => {
    expect(hazeReach(HAZE_REACH.near)).toBe(0);
    expect(hazeReach(40)).toBe(0);
    expect(hazeReach(HAZE_REACH.far)).toBe(1);
    expect(hazeReach(250)).toBeGreaterThan(0.2);
    expect(hazeReach(250)).toBeLessThan(0.8);
    expect(groundDepth({ scale: 2, squash: 0.5 }, 900)).toBe(900);
    expect(groundDepth({ scale: 40 }, 900)).toBeCloseTo(22.5);
  });
});

describe('Sockelschatten', () => {
  it('dunkelt nur senkrechte Flächen dicht über dem Fuß ab', () => {
    expect(footShade(0, 0)).toBeCloseTo(1 - FOOT_SHADE.depth);
    expect(footShade(FOOT_SHADE.height, 0)).toBe(1);
    expect(footShade(3, 0)).toBe(1);
    expect(footShade(0, 1)).toBe(1);
    expect(footShade(-0.4, 0)).toBe(1);
    expect(footShade(0.1, 0)).toBeLessThan(footShade(0.3, 0));
    expect(FOOT_SHADE.depth).toBeLessThanOrEqual(0.2);
  });
});
