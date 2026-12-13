import { Container, Mesh } from '../../src/rendering/scene';
import { describe, expect, it, vi } from 'vitest';
import {
  letterArrays,
  letterBuilds,
} from '../../src/rendering/gpu/gpu-letters';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { turnObject } from '../../src/rendering/gpu/gpu-turn';
import {
  ATLAS,
  CELL,
  cellOrigin,
  FONT_CELLS,
  GLYPH_CHARS,
  GLYPH_FONTS,
  GLYPH_SPRITES,
  glyphAdvance,
  glyphCode,
  layoutText,
  spriteCode,
} from '../../src/rendering/lettering/glyph-layout';
import {
  legendQuads,
  LETTER_OFFSET,
  wallSpec,
} from '../../src/rendering/lettering/letter-quads';
import type { LetterQuad } from '../../src/rendering/lettering/letter-quads';
import {
  createLettering,
  LETTERING_LABEL,
  letteringOf,
} from '../../src/rendering/lettering/lettering';
import {
  numberRow,
  numberWrites,
} from '../../src/rendering/lettering/number-table';
import {
  addPlate,
  addLocoPlates,
  plateKey,
  seatLoco,
} from '../../src/rendering/loco-plate-lettering';
import { addOmkLettering } from '../../src/rendering/omk-lettering';
import { T3_PLAQUES } from '../../src/rendering/t3-drawing';
import { point } from '../../src/rendering/modular/assembly';
import type { Vec3 } from '../../src/rendering/modular/assembly';
import { geometryKey } from '../../src/rendering/three/geometry-key';

const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const minus = (a: Vec3, b: Vec3) => point(a.x - b.x, a.y - b.y, a.z - b.z);
const unit = (a: Vec3) => {
  const n = Math.hypot(a.x, a.y, a.z);
  return point(a.x / n, a.y / n, a.z / n);
};
const reading = (q: LetterQuad) => unit(minus(q.points[1], q.points[0]));
const falling = (q: LetterQuad) => unit(minus(q.points[3], q.points[0]));

function loco(number: string) {
  return gpuScope(() => {
    const object = new Container();
    addLocoPlates(object, T3_PLAQUES, number, { angle: 0, side: false });
    return object;
  });
}
const lettering = (object: Container) =>
  letteringOf(object.getChildByLabel(LETTERING_LABEL)!)!;
const mesh = (object: Container) =>
  lettering(object).model.root.children[0] as Mesh;

describe('glyph atlas layout', () => {
  it('holds every font, the German letters and the plate sprites', () => {
    for (const char of 'ÄÖÜäöüß·.-/0123456789')
      expect(GLYPH_CHARS).toContain(char);
    const codes = [
      ...GLYPH_FONTS.flatMap((font) =>
        [...GLYPH_CHARS].map((char) => glyphCode(font, char)),
      ),
      ...GLYPH_SPRITES.map(spriteCode),
    ];
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      const { x, y } = cellOrigin(code);
      expect(x + CELL.width).toBeLessThanOrEqual(ATLAS.width);
      expect(y + CELL.height).toBeLessThanOrEqual(ATLAS.height);
    }
  });

  it('keeps every glyph inside its cell with room for filtering', () => {
    for (const font of GLYPH_FONTS)
      for (const char of GLYPH_CHARS)
        expect(
          CELL.originX + glyphAdvance(glyphCode(font, char)) * 64,
        ).toBeLessThan(CELL.width - 4);
    expect(FONT_CELLS % ATLAS.columns).toBe(0);
  });

  it('centres lines and falls back to a question mark', () => {
    const { glyphs, width } = layoutText('Halle 4095\nPw', { align: 'center' });
    const second = glyphs.filter((g) => g.y > 1.5);
    expect(second).toHaveLength(2);
    expect(second[0].x).toBeGreaterThan(width / 4);
    expect(glyphCode('bold', '€')).toBe(glyphCode('bold', '?'));
  });
});

describe('glyph quads on a wall', () => {
  const text = { text: 'AB', fill: 0xffffff };

  it.each([1, -1])('aligns the three K.P.E.V. layers on side %i', (side) => {
    const plates = createLettering();
    const spec = wallSpec(point(0, side * 1.3, 2), 0, side, 0.1 / 32);
    addPlate(plates, 'emblem', 'T 3 · 6101', spec);
    expect(plates.quads).toHaveLength(3);
    const [ground, brass, light] = plates.quads;
    expect(brass.points).toEqual(ground.points);
    expect(light.points).toEqual(ground.points);
    expect(new Set(plates.quads.map((q) => q.uv.join(','))).size).toBe(3);
    expect(reading(brass).x).toBeCloseTo(side);
    expect(falling(brass).z).toBeCloseTo(-1);
  });

  it.each([1, -1])('reads left to right on side %i', (side) => {
    const spec = wallSpec(point(2, side * 1.5, 2), 0, side, 0.01),
      [a, b] = legendQuads(text, spec);
    expect(a.normal.y).toBeCloseTo(side);
    expect(reading(a).x).toBeCloseTo(side);
    expect((b.points[0].x - a.points[0].x) * side).toBeGreaterThan(0);
    expect(falling(a).z).toBeCloseTo(-1);
    const outward = cross(falling(a), reading(a));
    expect(outward.y).toBeCloseTo(-a.normal.y);
    expect(a.points[0].y).toBeCloseTo(side * (1.5 + LETTER_OFFSET));
    expect(a.uv[2]).toBeGreaterThan(a.uv[0]);
    expect(a.uv[3]).toBeGreaterThan(a.uv[1]);
  });

  it('turns with the wall instead of mirroring', () => {
    const [a] = legendQuads(text, wallSpec(point(0, 1, 2), Math.PI / 2, 1, 1));
    expect(a.normal.x).toBeCloseTo(-1);
    expect(reading(a).y).toBeCloseTo(1);
    expect(cross(falling(a), reading(a)).x).toBeCloseTo(1);
  });
});

describe('loco numbers', () => {
  it('writes glyph codes and centred offsets into the table row', () => {
    const row = numberRow(lettering(loco('T 3 · 6101')).row);
    expect([0, 4, 8, 12].map((i) => row[i])).toEqual(
      [...'6101'].map((char) => glyphCode('bold', char)),
    );
    expect(row[1]).toBeLessThan(0);
    expect(row[13]).toBeGreaterThan(row[9]);
    expect(row[1] + row[13] + glyphAdvance(row[12])).toBeCloseTo(0);
    expect(row[16]).toBe(0);
  });

  it('keeps the number out of the geometry', () => {
    const first = loco('T 3 · 6101'),
      second = loco('T 3 · 6102');
    expect(lettering(first).row).not.toBe(lettering(second).row);
    expect(geometryKey(mesh(first).geometry)).toBe(
      geometryKey(mesh(second).geometry),
    );
    expect(geometryKey(mesh(first).geometry)).not.toBeNull();
  });

  it('marks number glyphs as table slots with a reading vector', () => {
    const plates = createLettering();
    plates.add(
      { text: '6101', fill: 0, anchor: [0.5, 0.5], slots: 4 },
      wallSpec(point(0, -1, 2), 0, -1, 0.004),
    );
    const { glyph, uv } = letterArrays(plates.quads);
    expect([0, 16, 32, 48].map((i) => glyph[i])).toEqual([0, 1, 2, 3]);
    expect(glyph[1]).toBeCloseTo(-0.004 * 32);
    expect(uv[0]).toBe(0);
    expect(uv[2]).toBeCloseTo(CELL.width / ATLAS.width);
  });

  it('renumbers without rebuilding the lettering', () => {
    const object = loco('T 3 · 6101'),
      builds = letterBuilds(),
      writes = numberWrites(),
      geometry = mesh(object).geometry,
      { row } = lettering(object);
    gpuScope(() => expect(plateKey('T 3 · 6101')).toBe(plateKey('T 3 · 7244')));
    seatLoco(object, { x: 4, y: 5 }, 'T 3 · 7244');
    seatLoco(object, { x: 4, y: 5 }, 'T 3 · 7244');
    expect(letterBuilds()).toBe(builds);
    expect(numberWrites()).toBe(writes + 1);
    expect(mesh(object).geometry).toBe(geometry);
    expect(numberRow(row)[0]).toBe(glyphCode('bold', '7'));
    expect(
      (
        mesh(object).shader!.resources.place as {
          uniforms: { uPlace: Float32Array; uText: number };
        }
      ).uniforms.uText,
    ).toBe(row);
  });

  it('frees the table row with the vehicle', () => {
    const object = loco('T 3 · 6101'),
      { row } = lettering(object);
    const shader = mesh(object).shader!;
    const destroy = vi.spyOn(shader, 'destroy');
    expect(shader.destroyed).toBe(false);
    object.destroy({ children: true });
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(shader.destroyed).toBe(true);
    expect(lettering(loco('T 3 · 6103')).row).toBe(row);
  });
});

describe('lettering models', () => {
  const omk = () =>
    gpuScope(() => {
      const object = new Container();
      addOmkLettering(object, 0, false, 1);
      return object;
    });

  it('shares one geometry between identical wagons', () => {
    const [a, b] = [omk(), omk()];
    expect(geometryKey(mesh(a).geometry)).toBe(geometryKey(mesh(b).geometry));
    expect(a.children).toHaveLength(1);
  });

  it('letters both sides and stays small', () => {
    const { geometry } = mesh(omk()),
      normals = geometry.getBuffer('aNormal').data as Int8Array,
      sides = new Set<number>();
    for (let i = 1; i < normals.length; i += 4) sides.add(normals[i]);
    expect([...sides].sort()).toEqual([-127, 127]);
    expect(normals.length / 4).toBeLessThan(400);
  });

  it('turns with the vehicle through its placement', () => {
    const object = omk(),
      place = (
        mesh(object).shader!.resources.place as {
          uniforms: { uPlace: Float32Array; uText: number };
        }
      ).uniforms;
    turnObject(object, 1.25);
    expect(place.uPlace[2]).toBeCloseTo(1.25);
  });
});
