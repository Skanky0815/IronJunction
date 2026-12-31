import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { bulkCargo } from './cargo-loads';
import { bulkOfVariant } from './cargo-bed';
import { ommkBody } from './ommk-body';
import { ommkDoors } from './ommk-doors';
import { ommkFrame } from './ommk-frame';
import { ommkAnchors, ommkLampSockets } from './ommk-anchors';
import { OMMK, ommkSpec, ommkPart, type OmmkVariant } from './ommk-spec';
export function ommkParts(v: OmmkVariant, fill = 1): Part[] {
  const spec = ommkSpec(v);
  return [
    {
      id: 'ommk',
      origin: point(-spec.center),
      shapes: [],
      anchors: ommkAnchors(v),
    },
    ...ommkFrame(v),
    ...wagonRunningGear(OMMK.axleBase, spec.cab).map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'ommk:'),
      parent: 'ommk',
    })),
    ...ommkBody(v),
    ...ommkDoors(v, v.endsWith('Open') ? 1 : 0),
    ommkLampSockets(v),
    ...cargo(v, fill),
  ];
}
function cargo(v: OmmkVariant, fill: number) {
  const load = bulkOfVariant(v);
  if (!load || fill <= 0) return [];
  const spec = ommkSpec(v);
  return bulkCargo(ommkLoadBed(spec), load, fill, (id, shapes) =>
    ommkPart(id, shapes, point(spec.bodyCenter)),
  );
}
export function placedOmmkParts(v: OmmkVariant, angle = 0, fill = 1) {
  return placeAssembly({ id: 'ommk', parts: ommkParts(v, fill) }, {}).map(
    (p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }),
  );
}

export function ommkLoadBed(spec: ReturnType<typeof ommkSpec>) {
  const halfLength = (spec.bodyLength - 0.36) / 2;
  return {
    halfLength,
    halfWidth: 1.25,
    floor: 1.38,
    heapBase: spec.top - 0.2,
    clamp: { x: halfLength, y: 1.25 },
  };
}
