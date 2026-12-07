type Packed = Int8Array | Uint8Array;

export const packedValue = (value: number, scale: number) =>
  Math.round(Math.max(-1, Math.min(1, value)) * scale);

function pack<T extends Packed>(
  values: number[],
  size: number,
  out: T,
  scale: number,
) {
  for (let i = 0, v = 0; i < values.length; i += size, v += 4)
    for (let k = 0; k < size; k++)
      out[v + k] = packedValue(values[i + k], scale);
  return out;
}

export const packNormals = (values: number[]) =>
  pack(values, 3, new Int8Array((values.length / 3) * 4), 127);

export const packUnit = (values: number[], size: number) =>
  pack(values, size, new Uint8Array((values.length / size) * 4), 255);
