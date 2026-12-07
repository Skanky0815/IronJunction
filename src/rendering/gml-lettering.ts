import { Container, Text } from 'pixi.js';
import { gpuActive } from './gpu/gpu-routing';
import { liveDecal, wallSpec } from './live-decals';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { gmlSpec } from './gml-spec';
export function gmlLettering(
  root: Container,
  cab: boolean,
  angle: number,
  sideView: boolean,
) {
  const shift = gmlSpec(cab).shift;
  for (const sign of [-1, 1]) {
    const at = point(-4.6 - shift, sign * 1.445, 1.88);
    const label = lettering(cab);
    label.anchor.set(0.5);
    root.addChild(label);
    if (gpuActive() && !sideView)
      liveDecal(label, wallSpec(at, angle, sign, 0.13 / 32));
    else {
      label.visible = sign * Math.cos(angle) > 0;
      const p = (sideView ? g10SideProject : project)(
        transform(at, point(), angle),
      );
      label.position.set(p.x, p.y);
      label.scale.set(0.13 / 32, (sideView ? 0.13 : 0.09) / 32);
    }
  }
}

function lettering(cab: boolean) {
  return new Text({
    text: cab ? 'Erfurt\n8751\nGml' : 'Erfurt\n8835\nGml',
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize: 32,
      fill: 0xe7e1d1,
      align: 'center',
    },
  });
}
