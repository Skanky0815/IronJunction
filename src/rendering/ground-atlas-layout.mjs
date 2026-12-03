export const groundAtlasLayout = {
  width: 512,
  height: 512,
  columns: 7,
  stride: 72,
  gutter: 4,
  tilePixels: 64,
};

export function canonicalGroundMask(mask) {
  let canonical = mask & 255;
  if (mask & 9) canonical &= ~16;
  if (mask & 3) canonical &= ~32;
  if (mask & 6) canonical &= ~64;
  if (mask & 12) canonical &= ~128;
  return canonical;
}

export const groundAtlasMasks = [
  ...new Set(
    Array.from({ length: 256 }, (_, mask) => canonicalGroundMask(mask)),
  ),
].sort((a, b) => a - b);
export const groundAtlasIndices = Array.from({ length: 256 }, (_, mask) =>
  groundAtlasMasks.indexOf(canonicalGroundMask(mask)),
);
