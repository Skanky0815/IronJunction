import { detailKey } from '../gpu/model-detail';
import type { Geometry } from '../scene';

type Bytes = {
  buffer: ArrayBufferLike;
  byteOffset: number;
  byteLength: number;
};
type Hash = [number, number];

export const SHARED_VERTEX_LIMIT = 60000;
const NAMES = [
  'aPosition',
  'aNormal',
  'aColor',
  'aUv',
  'aMaterial',
  'aOverlay',
  'aGlow',
  'aGlyph',
];

function hashTail(data: Bytes, from: number, hash: Hash) {
  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  for (let i = from; i < bytes.length; i++) {
    hash[0] = Math.imul(hash[0] ^ bytes[i], 16777619);
    hash[1] = (Math.imul(hash[1], 31) + bytes[i]) | 0;
  }
}

export function hashBytes(data: Bytes, hash: Hash) {
  const aligned = data.byteOffset % 4 === 0,
    count = aligned ? data.byteLength >> 2 : 0,
    words = new Int32Array(data.buffer, aligned ? data.byteOffset : 0, count);
  let a = hash[0] | 0,
    b = hash[1] | 0;
  for (let i = 0; i < count; i++) {
    const word = words[i];
    a = Math.imul(a ^ word, 16777619);
    b = (Math.imul(b, 31) + word) | 0;
  }
  hash[0] = a;
  hash[1] = b;
  hashTail(data, count * 4, hash);
  return hash;
}

export function geometryKey(source: Geometry) {
  const position = source.attributes.aPosition?.buffer.data;
  if (source.attributes.aBone || !position) return null;
  if (position.length > SHARED_VERTEX_LIMIT * 3) return null;
  const hash: Hash = [0x811c9dc5, 0x9e3779b9],
    sizes: number[] = [];
  for (const name of NAMES) {
    const data = source.attributes[name]?.buffer.data;
    sizes.push(data?.byteLength ?? -1);
    if (data) hashBytes(data, hash);
  }
  const index = source.indexBuffer.data;
  hashBytes(index, hash);
  return `${detailKey(source)}/${sizes.join(',')},${index.byteLength}/${hash[0] >>> 0}/${hash[1] >>> 0}`;
}
