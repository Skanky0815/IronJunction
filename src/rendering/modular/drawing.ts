import type { ModelLayer } from '../model-layer';
import {
  LOCOMOTIVE_TEXTURE_ALPHA,
  textureRepeatScale,
  textureTint,
} from './texture-style';
import { gpuTarget } from '../gpu/gpu-routing';
import { poseRepeated } from '../gpu/gpu-pose';
import { paintedLight, paintFaceRim } from './painted-finish';
import { materialMatrix } from './material-mapping';
import type { MaterialPalette } from '../coal-materials';
import type { Face } from './mesh';
import type { Graphics } from '../scene';
import { project } from './assembly';
import type { PlacedPart } from './assembly';
import { assemblyFaces, litColor, orderedFaces, ORDERED_BIAS } from './mesh';

export { textureRepeatScale, textureTint };

export function paintAssemblyParts(
  g: ModelLayer,
  parts: PlacedPart[],
  detailed = true,
  materials: MaterialPalette = {},
  painted = false,
  rims = painted,
) {
  g.clear();
  const geometry = detailed
    ? parts
    : parts
        .filter((p) => p.id !== 'valve')
        .map((p) => ({
          ...p,
          shapes: p.shapes.filter((s) => s.kind !== 'tube' || s.radius >= 0.05),
        }));
  if (detailed && poseRepeated(g, parts, materials)) return;
  paintAssemblyFaces(g, assemblyFaces(geometry), materials, painted, rims);
}

function fillFace(
  g: Graphics,
  face: Face,
  materials: MaterialPalette,
  painted: boolean,
) {
  const light = painted ? paintedLight(face) : face.light;
  const texture = face.material ? materials[face.material] : null;
  if (!texture || !face.mapping || face.material === 'locomotivePaint')
    return g.fill({ color: litColor(face.color, light), alpha: face.alpha });
  return g.fill({
    texture,
    alpha: face.alpha,
    color: litColor(faceTint(face), light),
    textureSpace: 'global',
    matrix: materialMatrix(
      face.material === 'sawmillBoard' ||
        face.material === 'wagonCabWood' ||
        face.material === 'wagonWhite' ||
        face.material === 'coachPaint'
        ? { ...face.mapping, u: face.mapping.v, v: face.mapping.u }
        : face.mapping,
      texture.source.width / textureRepeatScale(face.material),
      texture.source.height / textureRepeatScale(face.material),
    ),
  });
}

function paintWagonFinish(
  g: Graphics,
  face: Face,
  flat: number[],
  materials: MaterialPalette,
) {
  if (face.material === 'cargoWood' && materials.cargoWood)
    g.poly(flat).fill({
      color: litColor(face.color, paintedLight(face)),
      alpha: 0.67,
    });
  if (face.material === 'wagonInteriorWood' && materials.wagonInteriorWood)
    g.poly(flat).fill({
      color: litColor(0xa4a8a4, paintedLight(face)),
      alpha: 0.52,
    });
  if (face.material === 'wagonRoof' && materials.wagonRoof)
    g.poly(flat).fill({ color: 0x9ba5a2, alpha: 0.68 });
}

function paintMaterialFinish(
  g: Graphics,
  face: Face,
  flat: number[],
  materials: MaterialPalette,
) {
  paintWagonFinish(g, face, flat, materials);
  paintTownFinish(g, face, flat, materials);
  paintCoachFinish(g, face, flat, materials);
  paintLocomotiveFinish(g, face, flat, materials);
  if (face.material === 'quarryBallast' && materials.quarryBallast)
    g.poly(flat).fill({ color: 0x969899, alpha: 0.28 });
  if (face.material === 'stationOchreBrick' && materials.stationOchreBrick)
    g.poly(flat).fill({ color: 0xd0b27a, alpha: 0.42 });
  if (face.material === 'hutPlaster' && materials.hutPlaster)
    g.poly(flat).fill({ color: 0xfffdf7, alpha: 0.65 });
  if (
    face.material === 'platformWeatheredWood' &&
    materials.platformWeatheredWood
  )
    g.poly(flat).fill({ color: 0xa29d94, alpha: 0.35 });
}

const ORDERED = { ordered: true, bias: ORDERED_BIAS };
export function paintAssemblyInOrder(
  g: ModelLayer,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  g.clear();
  if (poseRepeated(g, parts, materials, ORDERED)) return;
  const model = gpuTarget(g, materials);
  if (model) return model.setFaces(orderedFaces(parts), materials);
  for (const part of parts) {
    for (const shape of part.shapes) {
      for (const face of assemblyFaces([{ ...part, shapes: [shape] }]))
        paintFace(g.ink, face, materials, true, false);
    }
  }
}
function paintFace(
  g: Graphics,
  face: Face,
  materials: MaterialPalette,
  painted: boolean,
  rims: boolean,
) {
  const flat = face.points.flatMap((p) => {
    const q = project(p);
    return [q.x, q.y];
  });
  g.poly(flat);
  fillFace(g, face, materials, painted);
  paintMaterialFinish(g, face, flat, materials);
  if (rims) paintFaceRim(g, face, flat);
}

export function paintAssemblyFaces(
  g: ModelLayer,
  faces: Face[],
  materials: MaterialPalette,
  painted = true,
  rims = false,
) {
  g.clear();
  const model = gpuTarget(g, materials);
  if (model) return model.setFaces(faces, materials);
  for (const face of faces) paintFace(g.ink, face, materials, painted, rims);
}

function paintCoachFinish(
  g: Graphics,
  face: Face,
  flat: number[],
  materials: MaterialPalette,
) {
  if (face.material === 'coachPaint' || face.material === 'wagonWhite')
    g.poly(flat).fill({
      color: litColor(face.color, paintedLight(face)),
      alpha: face.material === 'wagonWhite' ? 0.82 : 0.62,
    });
  if (face.material === 'pw3Roof' && materials.pw3Roof)
    g.poly(flat).fill({
      color: litColor(0xd1d2c3, paintedLight(face)),
      alpha: 0.68,
    });
  if (face.material === 'coachRoof' && materials.coachRoof)
    g.poly(flat).fill({
      color: litColor(0xe4d3ad, paintedLight(face)),
      alpha: 0.68,
    });
}

function paintLocomotiveFinish(
  g: Graphics,
  face: Face,
  flat: number[],
  materials: MaterialPalette,
) {
  if (
    face.material !== 'locomotivePaint' ||
    !face.mapping ||
    !materials.locomotivePaint
  )
    return;
  const texture = materials.locomotivePaint;
  g.poly(flat).fill({
    texture,
    alpha: LOCOMOTIVE_TEXTURE_ALPHA,
    color: litColor(face.color, face.light),
    textureSpace: 'global',
    matrix: materialMatrix(
      face.mapping,
      texture.source.width * 2,
      texture.source.height * 2,
    ),
  });
}

function faceTint(face: Face) {
  return face.material === 'wagonWhite' ||
    face.material === 'coachPaint' ||
    face.material === 'townPlaster' ||
    face.material === 'townDoor' ||
    face.material === 'townPaving'
    ? face.color
    : textureTint(face.material);
}

function paintTownFinish(
  g: Graphics,
  face: Face,
  flat: number[],
  materials: MaterialPalette,
) {
  if (
    (face.material === 'townPlaster' ||
      face.material === 'townDoor' ||
      face.material === 'townPaving') &&
    materials[face.material]
  )
    g.poly(flat).fill({
      color: litColor(face.color, paintedLight(face)),
      alpha: 0.72,
    });
}
