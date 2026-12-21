type Block = { left: number; right: number; top: number; bottom: number };
type Grid = { position: Float32Array; columns: number; rows: number };

function flat(
  { position, columns }: Grid,
  { left, right, top, bottom }: Block,
) {
  const z = position[3 * (top * columns + left) + 2];
  for (let y = top; y <= bottom; y++) {
    let i = 3 * (y * columns + left) + 2;
    for (let x = left; x <= right; x++, i += 3)
      if (position[i] !== z) return false;
  }
  return true;
}

function fan(out: number[], n: number, { left, right, top, bottom }: Block) {
  const center =
    Math.floor((top + bottom) / 2) * n + Math.floor((left + right) / 2);
  for (let x = left; x < right; x++) {
    const a = top * n + x,
      b = bottom * n + x;
    out.push(center, a, a + 1, center, b + 1, b);
  }
  for (let y = top; y < bottom; y++) {
    const a = y * n + left,
      b = y * n + right;
    out.push(center, a + n, a, center, b, b + n);
  }
}

function cells(out: number[], n: number, { left, right, top, bottom }: Block) {
  for (let y = top; y < bottom; y++)
    for (let x = left; x < right; x++) {
      const a = y * n + x,
        b = a + n;
      out.push(a, a + 1, b + 1, a, b + 1, b);
    }
}

function split(grid: Grid, block: Block, out: number[]) {
  const { left, right, top, bottom } = block,
    w = right - left,
    h = bottom - top;
  if (w < 3 || h < 3) return cells(out, grid.columns, block);
  if (flat(grid, block)) return fan(out, grid.columns, block);
  if (w <= 6 && h <= 6) return cells(out, grid.columns, block);
  if (w >= h) {
    const x = left + Math.floor(w / 2);
    split(grid, { ...block, right: x }, out);
    split(grid, { ...block, left: x }, out);
  } else {
    const y = top + Math.floor(h / 2);
    split(grid, { ...block, bottom: y }, out);
    split(grid, { ...block, top: y }, out);
  }
}

export function reliefIndex(
  grid: Grid,
  block: Block = {
    left: 0,
    top: 0,
    right: grid.columns - 1,
    bottom: grid.rows - 1,
  },
) {
  const out: number[] = [];
  split(grid, block, out);
  return new Uint32Array(out);
}
