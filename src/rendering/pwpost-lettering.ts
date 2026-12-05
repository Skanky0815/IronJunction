import { Text, Matrix } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { Vec3 } from './modular/assembly';
import { point, transform, project } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { liveDecal, wallSpec } from './live-decals';
import { gpuActive } from './gpu/gpu-routing';
export function addPwPostLettering(
  object: Container,
  angle: number,
  sideView: boolean,
) {
  for (const side of [-1, 1]) {
    if (!gpuActive() && side !== (Math.cos(angle) >= 0 ? 1 : -1)) continue;
    for (const [value, x, z, height] of legends()) {
      const text = postText(value);
      object.addChild(text);
      const local = point(x, side * 1.53, z),
        k = height / 32;
      placePostLabel(text, local, angle, side, k, sideView);
    }
  }
}
function legends(): [string, number, number, number][] {
  return [
    ['Kaiserliche Post', 0.1, 3.08, 0.16],
    ['2678', -3.49, 3.18, 0.15],
    ['2678', 3.46, 3.18, 0.15],
    ['Erfurt · PwPost', 0.1, 1.22, 0.075],
    ['Post', -3.51, 2.12, 0.065],
  ];
}

function postText(value: string) {
  const text = new Text({
    text: value,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xd8c88e,
      fontWeight: 'bold',
      align: 'center',
    },
  });
  text.anchor.set(0.5, 1);
  return text;
}

function placePostLabel(
  text: Text,
  local: Vec3,
  angle: number,
  side: number,
  k: number,
  sideView: boolean,
) {
  if (gpuActive() && !sideView)
    liveDecal(text, wallSpec(local, angle, side, k));
  else {
    const q = (sideView ? g10SideProject : project)(
      transform(local, point(), angle),
    );
    text.setFromMatrix(
      new Matrix(
        side * Math.cos(angle) * k,
        side * Math.sin(angle) * k,
        0,
        k * (sideView ? 1 : 0.55),
        q.x,
        q.y,
      ),
    );
  }
}
