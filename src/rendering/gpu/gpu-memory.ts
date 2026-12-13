import type { Geometry } from '../scene';

const tracked: { ref: WeakRef<Geometry>; kind: string; gpuBytes: number }[] =
  [];
export function trackGeometry(geometry: Geometry, kind: string) {
  if (
    typeof location === 'undefined' ||
    !new URLSearchParams(location.search).has('stadtProfil')
  )
    return;
  tracked.push({
    ref: new WeakRef(geometry),
    kind,
    gpuBytes: geometry.buffers.reduce((sum, b) => sum + b.data.byteLength, 0),
  });
}
export function geometryMemory() {
  const groups = new Map<
    string,
    {
      count: number;
      gpuBytes: number;
      cpuVertexBytes: number;
      cpuIndexBytes: number;
    }
  >();
  for (const entry of tracked) {
    const geometry = entry.ref.deref();
    if (!geometry?.buffers?.length) continue;
    const group = groups.get(entry.kind) ?? {
      count: 0,
      gpuBytes: 0,
      cpuVertexBytes: 0,
      cpuIndexBytes: 0,
    };
    group.count++;
    group.gpuBytes += entry.gpuBytes;
    for (const buffer of geometry.buffers) {
      const bytes = buffer.data?.byteLength ?? 0;
      if (buffer === geometry.indexBuffer) group.cpuIndexBytes += bytes;
      else group.cpuVertexBytes += bytes;
    }
    groups.set(entry.kind, group);
  }
  return Object.fromEntries(groups);
}
