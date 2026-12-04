import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { wagonDepthY } from './wagon-depth-layout';
import { Container, Text, Matrix } from 'pixi.js';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { OMK } from './omk-geometry';
const LETTERING = [
  ['Cöln', -1.35, 1.98, 0.15],
  ['82208', -1.35, 1.72, 0.18],
  ['Omk', -1.35, 1.47, 0.13],
  ['15 000 kg', -2.72, 2.08, 0.09],
  ['Radst. 4,0 m', -2.72, 1.89, 0.08],
] as const;
export function addOmkLettering(
  object: Container,
  angle: number,
  sideView: boolean,
  depth: number,
) {
  if (gpuActive() && !sideView)
    return addLiveOmkLettering(object, angle, depth);
  if (Math.abs(Math.cos(angle)) < 0.25) return;
  const side = Math.cos(angle) >= 0 ? 1 : -1;
  for (const [text, x, z, size] of LETTERING) {
    const label = wagonLabel(text);
    const p = labelPosition(side * x, side, z, angle, sideView, depth),
      k = size / 32;
    label.setFromMatrix(
      new Matrix(
        side * Math.cos(angle) * k,
        side * Math.sin(angle) * k,
        0,
        k * (sideView ? 1 : 0.55),
        p.x,
        p.y,
      ),
    );
    object.addChild(label);
  }
}
function wagonLabel(text: string) {
  return new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xe3d6b8,
      fontWeight: 'bold',
    },
  });
}

function labelPosition(
  x: number,
  side: number,
  z: number,
  angle: number,
  sideView: boolean,
  depth: number,
) {
  const p = point(x - OMK.center, wagonDepthY(side * 1.38, depth), z);
  return (sideView ? g10SideProject : project)(transform(p, point(), angle));
}

function addLiveOmkLettering(object: Container, angle: number, depth: number) {
  for (const side of [-1, 1])
    for (const [text, x, z, size] of LETTERING) {
      const label = wagonLabel(text);
      const local = point(
        side * x - OMK.center,
        wagonDepthY(side * 1.38, depth),
        z,
      );
      liveDecal(label, wallSpec(local, angle, side, size / 32));
      object.addChild(label);
    }
}
