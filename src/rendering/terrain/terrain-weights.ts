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

function paint(
  channels: Float32Array[],
  index: number,
  channel: number,
  strength: number,
) {
  for (let i = 0; i < channels.length; i++) {
    const c = channels[i];
    c[index] =
      i === channel ? Math.max(c[index], strength) : c[index] * (1 - strength);
  }
}

function cover(
  grid: Grid,
  box: TerrainBounds,
  { kind, strength = 1 }: Paint,
  inside: (x: number, y: number) => boolean,
) {
  const { bounds: b, metersPerPixel: m } = grid.layout,
    channel = kind === 'meadow' ? -1 : TERRAIN_CHANNELS.indexOf(kind);
  const x0 = Math.max(0, Math.floor((box.left - b.left) / m)),
    x1 = Math.min(grid.width - 1, Math.ceil((box.right - b.left) / m)),
    y0 = Math.max(0, Math.floor((box.top - b.top) / m)),
    y1 = Math.min(grid.height - 1, Math.ceil((box.bottom - b.top) / m));
  for (let y = y0; y <= y1; y++) {
    const py = b.top + (y + 0.5) * m;
    for (let x = x0; x <= x1; x++)
      if (inside(b.left + (x + 0.5) * m, py))
        paint(grid.channels, y * grid.width + x, channel, strength);
  }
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

function insideAt(px: number, py: number, outline: Point[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i],
      b = outline[j];
    if (
      a.y > py !== b.y > py &&
      px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  }
  return inside;
}

export function insidePolygon(p: Point, outline: Point[]) {
  return insideAt(p.x, p.y, outline);
}

function distanceAt(px: number, py: number, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    length = dx * dx + dy * dy,
    t =
      length === 0
        ? 0
        : Math.max(
            0,
            Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / length),
          );
  return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
}

export function segmentDistance(p: Point, a: Point, b: Point) {
  return distanceAt(p.x, p.y, a, b);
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
      (x, y) => distanceAt(x, y, a, b) <= half,
    );
  }
}

function paintLayout(grid: Grid) {
  const { areas, spots, paths } = grid.layout;
  for (const area of areas)
    cover(grid, boxOf(area.outline), area, (x, y) =>
      insideAt(x, y, area.outline),
    );
  for (const s of spots)
    cover(
      grid,
      boxOf([s], s.radius),
      s,
      (x, y) => Math.hypot(x - s.x, y - s.y) <= s.radius,
    );
  for (const path of paths) paintPath(grid, path);
}

function blurLine(
  source: Float32Array,
  target: Float32Array,
  [offset, stride, count]: [number, number, number],
  radius: number,
) {
  let sum = 0;
  const last = count - 1,
    at = (i: number) =>
      source[offset + (i < 0 ? 0 : i > last ? last : i) * stride];
  for (let i = -radius; i <= radius; i++) sum += at(i);
  for (let i = 0; i < count; i++) {
    target[offset + i * stride] = sum / (radius * 2 + 1);
    sum += at(i + radius + 1) - at(i - radius);
  }
}

function blurColumns(
  source: Float32Array,
  target: Float32Array,
  width: number,
  height: number,
  radius: number,
) {
  const sums = new Float64Array(width),
    last = height - 1,
    row = (y: number) => (y < 0 ? 0 : y > last ? last : y) * width;
  for (let i = -radius; i <= radius; i++)
    for (let x = 0, r = row(i); x < width; x++) sums[x] += source[r + x];
  for (let y = 0; y < height; y++) {
    const out = y * width,
      next = row(y + radius + 1),
      prev = row(y - radius);
    for (let x = 0; x < width; x++) {
      target[out + x] = sums[x] / (radius * 2 + 1);
      sums[x] += source[next + x] - source[prev + x];
    }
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
    blurLine(channel, temp, [y * width, 1, width], radius);
  blurColumns(temp, out, width, height, radius);
  return out;
}

function pack(grid: Grid, blurred: Float32Array[]) {
  const count = grid.width * grid.height,
    layers = Array.from(
      { length: Math.ceil(blurred.length / 4) },
      () => new Uint8Array(count * 4),
    );
  for (let i = 0; i < count; i++) {
    let sum = 0;
    for (let k = 0; k < blurred.length; k++) sum += blurred[k][i];
    const scale = sum > 1 ? 1 / sum : 1;
    for (let k = 0; k < blurred.length; k++)
      layers[k >> 2][i * 4 + (k & 3)] = Math.round(blurred[k][i] * scale * 255);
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
        blurLine(channel, scratch, [y * width, 1, width], radius);
      blurColumns(scratch, channel, width, height, radius);
    }
}
