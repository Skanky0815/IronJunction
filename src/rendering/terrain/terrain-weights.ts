import type { Point } from '../../shared/types';

export const TERRAIN_CHANNELS = ['field', 'track', 'forest', 'coal'] as const;
export type TerrainKind = (typeof TERRAIN_CHANNELS)[number] | 'meadow';
export type TerrainBounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
export type TerrainLayout = {
  bounds: TerrainBounds;
  metersPerPixel: number;
  blur: number;
  areas: (Strength & { kind: TerrainKind; outline: Point[] })[];
  spots: (Strength & {
    kind: TerrainKind;
    x: number;
    y: number;
    radius: number;
  })[];
  paths: (Strength & { kind: TerrainKind; points: Point[]; width: number })[];
};
type Strength = { strength?: number };
type Paint = { kind: TerrainKind; strength?: number };
export type TerrainWeights = {
  bounds: TerrainBounds;
  width: number;
  height: number;
  layers: Uint8Array[];
};

type Grid = {
  layout: TerrainLayout;
  width: number;
  height: number;
  channels: Float32Array[];
};

function createGrid(layout: TerrainLayout): Grid {
  const { bounds: b, metersPerPixel: m } = layout,
    width = Math.max(1, Math.ceil((b.right - b.left) / m)),
    height = Math.max(1, Math.ceil((b.bottom - b.top) / m));
  return {
    layout,
    width,
    height,
    channels: TERRAIN_CHANNELS.map(() => new Float32Array(width * height)),
  };
}

function paint(grid: Grid, index: number, { kind, strength = 1 }: Paint) {
  const channel = kind === 'meadow' ? -1 : TERRAIN_CHANNELS.indexOf(kind);
  grid.channels.forEach((c, i) => {
    c[index] =
      i === channel ? Math.max(c[index], strength) : c[index] * (1 - strength);
  });
}

function cover(
  grid: Grid,
  box: TerrainBounds,
  kind: Paint,
  inside: (p: Point) => boolean,
) {
  const { bounds: b, metersPerPixel: m } = grid.layout;
  const x0 = Math.max(0, Math.floor((box.left - b.left) / m)),
    x1 = Math.min(grid.width - 1, Math.ceil((box.right - b.left) / m)),
    y0 = Math.max(0, Math.floor((box.top - b.top) / m)),
    y1 = Math.min(grid.height - 1, Math.ceil((box.bottom - b.top) / m));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (inside({ x: b.left + (x + 0.5) * m, y: b.top + (y + 0.5) * m }))
        paint(grid, y * grid.width + x, kind);
}

function boxOf(points: Point[], margin = 0): TerrainBounds {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs) - margin,
    top: Math.min(...ys) - margin,
    right: Math.max(...xs) + margin,
    bottom: Math.max(...ys) + margin,
  };
}

export function insidePolygon(p: Point, outline: Point[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i],
      b = outline[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
}

export function segmentDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = dx * dx + dy * dy,
    t =
      length === 0
        ? 0
        : Math.max(
            0,
            Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length),
          );
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function paintPath(grid: Grid, path: TerrainLayout['paths'][number]) {
  const half = path.width / 2;
  for (let i = 1; i < path.points.length; i++) {
    const a = path.points[i - 1],
      b = path.points[i];
    cover(
      grid,
      boxOf([a, b], half),
      path,
      (p) => segmentDistance(p, a, b) <= half,
    );
  }
}

function paintLayout(grid: Grid) {
  const { areas, spots, paths } = grid.layout;
  for (const area of areas)
    cover(grid, boxOf(area.outline), area, (p) =>
      insidePolygon(p, area.outline),
    );
  for (const s of spots)
    cover(
      grid,
      boxOf([s], s.radius),
      s,
      (p) => Math.hypot(p.x - s.x, p.y - s.y) <= s.radius,
    );
  for (const path of paths) paintPath(grid, path);
}

function blurLine(
  source: Float32Array,
  target: Float32Array,
  count: number,
  at: (i: number) => number,
  radius: number,
) {
  let sum = 0;
  const value = (i: number) => source[at(Math.max(0, Math.min(count - 1, i)))];
  for (let i = -radius; i <= radius; i++) sum += value(i);
  for (let i = 0; i < count; i++) {
    target[at(i)] = sum / (radius * 2 + 1);
    sum += value(i + radius + 1) - value(i - radius);
  }
}

export function boxBlur(
  channel: Float32Array,
  width: number,
  height: number,
  radius: number,
  temp: Float32Array = new Float32Array(channel.length),
  out: Float32Array = new Float32Array(channel.length),
) {
  if (radius < 1) return channel;
  for (let y = 0; y < height; y++)
    blurLine(channel, temp, width, (x) => y * width + x, radius);
  for (let x = 0; x < width; x++)
    blurLine(temp, out, height, (y) => y * width + x, radius);
  return out;
}

function pack(grid: Grid, blurred: Float32Array[]) {
  const count = grid.width * grid.height,
    layers = Array.from(
      { length: Math.ceil(blurred.length / 4) },
      () => new Uint8Array(count * 4),
    );
  for (let i = 0; i < count; i++) {
    const sum = blurred.reduce((t, c) => t + c[i], 0),
      scale = sum > 1 ? 1 / sum : 1;
    blurred.forEach(
      (c, k) =>
        (layers[k >> 2][i * 4 + (k & 3)] = Math.round(c[i] * scale * 255)),
    );
  }
  return layers;
}

export function rasterizeTerrain(layout: TerrainLayout): TerrainWeights {
  const grid = createGrid(layout);
  paintLayout(grid);
  blurChannels(grid, Math.round(layout.blur));
  const { width, height } = grid;
  return {
    bounds: layout.bounds,
    width,
    height,
    layers: pack(grid, grid.channels),
  };
}

function blurChannels(grid: Grid, radius: number) {
  if (radius < 1) return;
  const { width, height, channels } = grid,
    scratch = new Float32Array(width * height);
  for (const channel of channels)
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < height; y++)
        blurLine(channel, scratch, width, (x) => y * width + x, radius);
      for (let x = 0; x < width; x++)
        blurLine(scratch, channel, height, (y) => y * width + x, radius);
    }
}
