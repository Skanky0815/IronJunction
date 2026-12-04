export type Vec3 = { x: number; y: number; z: number };
export type MaterialKind =
  | 'locomotivePaint'
  | 'pw3Roof'
  | 'coachFrostedGlass'
  | 'coachRoof'
  | 'coachPaint'
  | 'wagonInteriorWood'
  | 'wagonCabWood'
  | 'wagonWood'
  | 'wagonRoof'
  | 'trackBallast'
  | 'trackSand'
  | 'quarryChimney'
  | 'quarryBallast'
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
  | 'platformWeatheredWood';
export type Tube = {
  kind: 'tube';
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
  kind: 'surface';
  points: Vec3[];
  color: number;
  alpha?: number;
  underlay?: boolean;
  material?: MaterialKind;
};
export type Part = {
  id: string;
  parent?: string;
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
  for (const part of assembly.parts) {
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

export const project = (p: Vec3) => ({ x: p.x, y: p.y - p.z * 0.55 });
