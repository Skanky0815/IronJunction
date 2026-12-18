import { describe, expect, it } from 'vitest';
import { editorCatalogue } from '../../src/review/asset-editor/editor-catalogue';
import {
  readOverrides,
  recordOwners,
  withPartOverrides,
} from '../../src/rendering/part-overrides';
import { familyOf, PARAM_FILES } from '../../src/rendering/param-files';
import { fitShapes } from '../../src/rendering/modular/shape-transform';
import { shapeSpan, spanBox } from '../../src/rendering/modular/shape-override';
import { placedPwPostParts } from '../../src/rendering/pwpost-model';
import { box, tube } from '../../src/rendering/platform-primitives';
import { placeAssembly, point } from '../../src/rendering/modular/assembly';

const built = () =>
  editorCatalogue()
    .filter((a) => a.available)
    .flatMap((a) => a.variants.map((v) => ({ a, v: v.id })));
const build = (a: ReturnType<typeof built>[number]) =>
  a.a.parts(a.v, a.a.params?.(a.v) ?? null, {});

describe('part overrides', () => {
  it('ships every parameter file without overrides', () => {
    for (const [family, file] of Object.entries(PARAM_FILES))
      expect(readOverrides(file.data), family).toEqual({});
  });
  it('keeps every editor asset byte-identical without overrides', () => {
    for (const item of built()) {
      const { value, owners } = recordOwners(() => build(item));
      const families = new Set([...owners.values()].map(familyOf));
      let again = build(item);
      for (const family of families)
        again = withPartOverrides(family, {}, () => build(item));
      expect(JSON.stringify(again), item.a.id).toBe(JSON.stringify(value));
    }
  });
  it('fits shapes to a box and leaves them unchanged for their own span', () => {
    const shapes = [
      box(0, 0, 0, 1, 2, 3, 1),
      tube(point(0, 1, 1), point(1, 1, 1), 0.2, 1),
    ];
    const own = spanBox(shapeSpan(shapes));
    expect(fitShapes(shapes, own)).toEqual(shapes);
    const moved = fitShapes(shapes, { ...own, x: 0.5, length: 2 });
    expect(spanBox(shapeSpan(moved))).toEqual({ ...own, x: 0.5, length: 2 });
    expect(moved[1]).toMatchObject({ radius: 0.2 });
  });
  it('changes only the overridden part of a wagon', () => {
    const before = placedPwPostParts();
    const wheel = before.find(
      (p) => p.id.includes('wheel') && p.shapes.length,
    )!;
    const span = spanBox(shapeSpan(wheel.shapes));
    const after = withPartOverrides(
      'pwpost',
      { [wheel.id]: { box: { ...span, z: span.z + 0.1 } } },
      () => placedPwPostParts(0, 0.5),
    );
    const reference = placedPwPostParts(0, 0.5);
    for (const p of after) {
      const q = reference.find((r) => r.id === p.id)!;
      expect(p.position).toEqual(q.position);
      if (p.id !== wheel.id) expect(p.shapes).toEqual(q.shapes);
    }
    const changed = after.find((p) => p.id === wheel.id)!;
    expect(spanBox(shapeSpan(changed.shapes)).z).toBeCloseTo(span.z + 0.1, 9);
  });
  it('moves children with a shifted parent and keeps them for a resized one', () => {
    const parts = [
      { id: 'probe', origin: point(), shapes: [] },
      {
        id: 'probe:arm',
        parent: 'probe',
        origin: point(1, 0, 0),
        yaw: Math.PI / 2,
        shapes: [box(0, 0, 0, 1, 0.2, 0.2, 1)],
      },
      {
        id: 'probe:hand',
        parent: 'probe:arm',
        origin: point(1, 0, 0),
        shapes: [box(0, 0, 0, 0.1, 0.1, 0.1, 1)],
      },
    ];
    const place = () => placeAssembly({ id: 'probe', parts }, {});
    const base = place();
    const at = (list: typeof base, id: string) =>
      list.find((p) => p.id === id)!.position;
    const shifted = withPartOverrides(
      'probe',
      { 'probe:arm': { shift: point(0.5, 0, 0.2) } },
      place,
    );
    expect(at(shifted, 'probe:arm')).toEqual(point(1.5, 0, 0.2));
    expect(at(shifted, 'probe:hand').x).toBeCloseTo(
      at(base, 'probe:hand').x + 0.5,
      9,
    );
    expect(at(shifted, 'probe:hand').z).toBeCloseTo(0.2, 9);
    const resized = withPartOverrides(
      'probe',
      {
        'probe:arm': {
          box: { x: 0, y: 0, z: 0, length: 2, width: 0.2, height: 0.2 },
        },
      },
      place,
    );
    expect(at(resized, 'probe:hand')).toEqual(at(base, 'probe:hand'));
    expect(resized.find((p) => p.id === 'probe:arm')!.shapes[0]).toMatchObject({
      size: { x: 2 },
    });
  });
  it('reads older plain box overrides and rejects empty ones', () => {
    const plain = { x: 0, y: 0, z: 0, length: 1, width: 1, height: 1 };
    expect(readOverrides({ overrides: { a: plain } })).toEqual({
      a: { box: plain },
    });
    expect(() => readOverrides({ overrides: { a: {} } })).toThrow();
    expect(() =>
      readOverrides({ overrides: { a: { shift: { x: 1 } } } }),
    ).toThrow();
  });
});
