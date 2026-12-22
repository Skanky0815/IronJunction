import { placedBay243 } from '../rendering/bay243';
import { placedExpressBogie } from '../rendering/express-coach-bogie-study';
import { placedExpressCoach } from '../rendering/express-coach-model';
import type { ExpressModel } from '../rendering/express-coach-spec';
import { pwViewAngle } from './asset-lab-pw';
import { Container, Graphics, Text } from '../rendering/scene';
import { placedPwParts } from '../rendering/pw-model';
import { placedPostParts } from '../rendering/post-model';
import { placedPwPostParts } from '../rendering/pwpost-model';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawPwAnchors(view: LabView, asset: LabAsset) {
  if (asset.kind.includes('crate:')) return;
  const { side, angle } = anchorView(asset);
  const parts = anchorParts(asset, angle),
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  const root = parts[0];
  for (const id of Object.keys(root.anchors!)) {
    const p = assemblyAnchor(parts, parts[0].id, id)!;
    if (side && p.y < 0) continue;
    const q = (side ? g10SideProject : project)(p);
    const marker = new Container();
    marker.position.set(q.x, q.y);
    marker.addChild(
      new Graphics()
        .circle(0, 0, 0.065)
        .stroke({ color: 0xb88938, width: 0.02 }),
    );
    const label = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 12, fill: 0x405744 },
    });
    label.scale.set(0.014);
    label.position.set(0.1, -0.1);
    marker.addChild(label);
    layer.addChild(marker);
  }
  view.marks.addChild(layer);
}

function anchorView(asset: LabAsset) {
  const variant = asset.kind.split(':').at(-1)!;
  return {
    side: ![
      'model',
      'open',
      'cab-open',
      'turned',
      'fittings',
      'passengers',
      'bogie',
    ].includes(variant),
    angle: ['open', 'cab-open'].includes(variant)
      ? asset.angle
      : pwViewAngle(variant, asset.angle),
  };
}

function anchorParts(asset: LabAsset, angle: number) {
  if (asset.kind.startsWith('bay243:')) return placedBay243(angle);
  if (asset.kind.startsWith('express:') && asset.kind.includes(':bogie'))
    return placedExpressBogie(
      asset.kind.split(':')[1] as ExpressModel,
      asset.kind.endsWith('bogie-side') ? 0 : angle,
    );
  if (asset.kind.startsWith('express:'))
    return placedExpressCoach(
      asset.kind.split(':')[1] as ExpressModel,
      angle,
      asset.kind.endsWith(':turned') ? [-0.12, 0.12] : [0, 0],
    );
  if (asset.kind.startsWith('post:')) return placedPostParts(angle);
  return asset.kind.startsWith('pwpost:')
    ? placedPwPostParts(angle)
    : placedPwParts(angle);
}
