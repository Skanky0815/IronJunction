import { smlAnchors } from './sml-anchors';
import { isSmlVehicle } from './sml-vehicle';
import type { Vehicle } from '../shared/types';
import { point, assemblyAnchor } from './modular/assembly';
import type { Vec3, PlacedPart } from './modular/assembly';
import { modeledWagon } from './vehicle-catalog';

export type VehicleTailAnchors = {
  upper: Vec3[];
  disc: Vec3;
  evidence: 'model' | 'provisional';
};
const STEM_BEHIND_PLATE = 0.12;
const STEM_TOP = 0.06;
const stemHook = (buffer: Vec3, end: 1 | -1) =>
  point(buffer.x - end * STEM_BEHIND_PLATE, buffer.y, buffer.z + STEM_TOP);
const cache = new Map<string, VehicleTailAnchors>();

export function vehicleTailAnchors(
  v: Vehicle,
  end: 1 | -1,
): VehicleTailAnchors {
  const key = `${v.model}/${v.length}/${v.brakeCab}/${end}`;
  let anchors = cache.get(key);
  if (!anchors) {
    anchors = isSmlVehicle(v)
      ? smlTailAnchors(v, end)
      : (modelAnchors(v, end) ?? provisionalAnchors(v, end));
    cache.set(key, anchors);
  }
  return anchors;
}

export function vehicleTailModelParts(v: Vehicle): PlacedPart[] | null {
  return modeledWagon(v)?.parts ?? null;
}

function modelAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors | null {
  const model = modeledWagon(v);
  if (!model) return null;
  const { parts, anchors } = model;
  const root = parts[0].id;
  return {
    upper: [-1, 1].map((side) =>
      assemblyAnchor(parts, root, anchors.tail(end, side))!,
    ),
    disc: stemHook(assemblyAnchor(parts, root, anchors.buffer(end))!, end),
    evidence: 'model',
  };
}

function provisionalAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors {
  return {
    upper: [-1, 1].map((side) =>
      point(
        end * (v.length / 2 - 0.65),
        side * 1.05,
        v.kind === 'wagon' ? 2.45 : 3.4,
      ),
    ),
    disc: point(
      end * (v.length / 2 - STEM_BEHIND_PLATE),
      -end * 0.875,
      1.04 + STEM_TOP,
    ),
    evidence: 'provisional',
  };
}

function smlTailAnchors(v: Vehicle, end: 1 | -1): VehicleTailAnchors {
  const anchors = smlAnchors(v.brakeCab);
  const buffer = anchors[`buffer:${end}:${-end}`];
  return {
    upper: [-1, 1].map((side) => anchors[`tail:${end}:${side}`]),
    disc: stemHook(buffer, end),
    evidence: 'model',
  };
}
