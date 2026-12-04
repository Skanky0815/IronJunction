import { gpuActive } from './gpu/gpu-routing';
import { streamPart } from './stream-parts';
import type { Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import type { CoalFrame } from './coal-bunker-state';
import { coalBunkerParts } from './coal-bunker-model';
import { paintAssemblyParts } from './modular/drawing';
import type { PlacedPart } from './modular/assembly';
import { assemblyAnchor, point, project, transform } from './modular/assembly';

export function paintCoalInstallation(
  base: Graphics,
  head: Graphics,
  frame: CoalFrame,
  fill: number,
  angle: number,
  materials: MaterialPalette,
  detailed = true,
) {
  const parts = turnedCoalParts(frame, fill, angle);
  const overhead = ['jib', 'rope', 'hunt'];
  paintCoalParts(
    base,
    parts.filter((p) => !overhead.includes(p.id)),
    materials,
    detailed,
  );
  const stream = gpuActive() ? coalStream(frame, parts, angle) : [];
  paintCoalParts(
    head,
    [...parts.filter((p) => overhead.includes(p.id)), ...stream],
    materials,
    detailed,
  );
  if (!gpuActive()) paintCoalStream(head, frame, parts, angle);
  return parts;
}
function paintCoalStream(
  head: Graphics,
  frame: CoalFrame,
  parts: PlacedPart[],
  angle: number,
) {
  const outlet = assemblyAnchor(parts, 'hunt', 'outlet');
  if (frame.pouring && outlet && frame.target) {
    const target = transform(frame.target, point(), angle);
    const p = project(outlet),
      q = project({ ...outlet, z: target.z });
    head
      .moveTo(p.x, p.y)
      .lineTo(q.x, q.y)
      .stroke({ color: 0x30362e, width: 0.14 });
  }
}

function paintCoalParts(
  g: Graphics,
  parts: PlacedPart[],
  materials: MaterialPalette,
  detailed: boolean,
) {
  paintAssemblyParts(g, parts, detailed, materials, true);
}

function coalStream(frame: CoalFrame, parts: PlacedPart[], angle: number) {
  const outlet = assemblyAnchor(parts, 'hunt', 'outlet');
  if (!frame.pouring || !outlet || !frame.target) return [];
  const target = transform(frame.target, point(), angle);
  return [
    streamPart('coal-stream', outlet, { ...outlet, z: target.z }, [
      { radius: 0.07, color: 0x30362e },
    ]),
  ];
}

const turnedCoalParts = (frame: CoalFrame, fill: number, angle: number) =>
  coalBunkerParts(frame, fill).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
