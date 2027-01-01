import { partFitter } from '../part-overrides';
export type Vec3 = { x: number; y: number; z: number };
export type MaterialKind =
  | 'cabMetal'
  | 'cabWood'
  | 'locomotivePaint'
  | 'pw3Roof'
  | 'coachFrostedGlass'
  | 'coachRoof'
  | 'coachPaint'
  | 'wagonTeak'
  | 'wagonInteriorWood'
  | 'wagonCabWood'
  | 'wagonGreenWood'
  | 'wagonWhite'
  | 'wagonWood'
  | 'wagonRoof'
  | 'trackBallast'
  | 'trackSand'
  | 'field'
  | 'meadow'
  | 'forest'
  | 'mud'
  | 'quarryChimney'
  | 'quarryBallast'
  | 'bulkClay'
  | 'bulkSand'
  | 'bulkQuicklime'
  | 'bulkPulp'
  | 'bulkBeets'
  | 'bulkOre'
  | 'bulkCoke'
  | 'bulkLimestone'
  | 'cargoWood'
  | 'sawmillBoard'
  | 'sawmillBeam'
  | 'sawmillRoof'
  | 'flower'
  | 'timber'
  | 'brick'
  | 'iron'
  | 'coal'
  | 'stone'
  | 'paving'
  | 'townDoor'
  | 'townPlaster'
  | 'townPaving'
  | 'hutPlaster'
  | 'stationOchreBrick'
  | 'stationPaint'
  | 'stationSlate'
  | 'roofingFelt'
  | 'hutRoof'
  | 'hutBrick'
  | 'hutTimber'
  | 'platformStone'
  | 'platformGravel'
  | 'platformIron'
  | 'platformWood'
  | 'platformGreenWood'
  | 'platformWeatheredWood'
  | 'windowGlass'
  | 'lampGlass'
  | 'litGlass'
  | 'shedGlass'
  | 'foliage';
export type Tube = {
  kind: 'tube';
  flatRatio?: number;
  from: Vec3;
  to: Vec3;
  radius: number;
  color: number;
  alpha?: number;
  underlay?: boolean;
  material?: MaterialKind;
};
export type BoxFace = 'xMin' | 'xMax' | 'yMin' | 'yMax' | 'zMin' | 'zMax';
export type BoxFaceStyle = { color: number; material?: MaterialKind };
export type Box = {
  kind: 'box';
  from: Vec3;
  size: Vec3;
  color: number;
  alpha?: number;
  underlay?: boolean;
  material?: MaterialKind;
  faceStyles?: Partial<Record<BoxFace, BoxFaceStyle>>;
};
export type Surface = {
  portraitOffset?: number;
  kind: 'surface';
  detail?: import('./shape-detail').DetailLevel;
  points: Vec3[];
  uv?: [number, number][];
  color: number;
  alpha?: number;
  underlay?: boolean;
  material?: MaterialKind;
  glowAt?: Vec3;
};
export type Part = {
  id: string;
  parent?: string;
  base?: string;
  origin: Vec3;
  yaw?: number;
  drive?: string;
  shapes: (Tube | Box | Surface)[];
  anchors?: Record<string, Vec3>;
};
export type Assembly = { id: string; parts: Part[] };
export type PlacedPart = Part & { position: Vec3; angle: number };
export const point = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export function transform(p: Vec3, origin: Vec3, angle: number): Vec3 {
  return {
    x: origin.x + p.x * Math.cos(angle) - p.y * Math.sin(angle),
    y: origin.y + p.x * Math.sin(angle) + p.y * Math.cos(angle),
    z: origin.z + p.z,
  };
}

export function placeAssembly(
  assembly: Assembly,
  drives: Record<string, number>,
): PlacedPart[] {
  const placed = new Map<string, PlacedPart>();
  const fit = partFitter(assembly.id);
  for (const source of assembly.parts) {
    const part = fit(source);
    const parent = part.parent ? placed.get(part.parent) : undefined;
    if (part.parent && !parent)
      throw Error(`Fehlender Elternanker: ${part.id}`);
    if (placed.has(part.id)) throw Error(`Doppeltes Bauteil: ${part.id}`);
    const angle =
      (parent?.angle ?? 0) + (part.yaw ?? 0) + (drives[part.drive ?? ''] ?? 0);
    const position = transform(
      part.origin,
      parent?.position ?? point(),
      parent?.angle ?? 0,
    );
    placed.set(part.id, { ...part, position, angle });
  }
  return [...placed.values()];
}

export function assemblyAnchor(
  parts: PlacedPart[],
  id: string,
  anchor: string,
) {
  const part = parts.find((p) => p.id === id);
  const local = part?.anchors?.[anchor];
  return part && local ? transform(local, part.position, part.angle) : null;
}

export const HEIGHT_SLANT = 0.55;
export const DEFAULT_ELEVATION = Math.atan(1 / HEIGHT_SLANT);
const view = {
  angle: 0,
  sin: 0,
  cos: 1,
  slant: HEIGHT_SLANT,
  elevation: DEFAULT_ELEVATION,
};
export function setViewAngle(angle: number, elevation = DEFAULT_ELEVATION) {
  const slant = Math.cos(elevation) / Math.sin(elevation);
  Object.assign(view, {
    angle,
    elevation,
    sin: Math.sin(angle),
    cos: Math.cos(angle),
    slant: Math.abs(slant) < 1e-9 ? 0 : slant,
  });
}
export const viewAngle = () => view.angle;
export function withDefaultView<T>(run: () => T): T {
  const { angle, elevation } = view;
  setViewAngle(0);
  try {
    return run();
  } finally {
    setViewAngle(angle, elevation);
  }
}
export function withBakeView<T>(elevation: number, run: () => T): T {
  const { angle, elevation: before } = view;
  setViewAngle(0, elevation);
  try {
    return run();
  } finally {
    setViewAngle(angle, before);
  }
}
export const viewElevation = () => view.elevation;
export const groundSquash = (elevation: number) =>
  Math.sin(elevation) / Math.sin(DEFAULT_ELEVATION);
export const heightOffset = (z: number) => ({
  x: -z * view.slant * view.sin,
  y: -z * view.slant * view.cos,
});
export const viewDepth = (p: Vec3) =>
  (p.x * view.sin + p.y * view.cos) * view.slant + p.z;
export const facesViewer = (n: Vec3) =>
  n.z + (n.x * view.sin + n.y * view.cos) * view.slant;
export function project(p: Vec3) {
  const h = heightOffset(p.z);
  return { x: p.x + h.x, y: p.y + h.y };
}
