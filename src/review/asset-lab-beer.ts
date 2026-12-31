import { placedNm } from '../rendering/nm-model';
import { esslingenPlates } from '../rendering/esslingen';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { beerDimensions } from '../shared/beer-wagon';
import { placedBeerWagon } from '../rendering/beer-wagon';
import { beerLabAnchors } from '../rendering/beer-wagon-anchors';
import { beerMotion } from './asset-lab-beer-preview';
import { beerSigns } from '../rendering/beer-wagon-lettering';
import { Container, type Text } from '../rendering/scene';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawAnchorRows } from './asset-lab-anchor-rows';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const poses = new WeakMap<Container, string>();
const moving = /:(door|cab-door|wheel-spokes|lid|crank)\b/;
function previewParts(
  a: LabAsset,
  angle: number,
  m: ReturnType<typeof beerMotion>,
) {
  return a.kind.startsWith('nm:esslingen')
    ? placedNm(angle, false, a.kind === 'nm:esslingen-open', 0, true, m)
    : placedBeerWagon(
        a.kind.startsWith('bierwagen:cab'),
        angle,
        m,
        a.kind.includes('cab-feld'),
      );
}
export function drawBeer(view: LabView, a: LabAsset, state: LabState) {
  const cached = restoreNature(view, a);
  const object = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const motion = beerMotion(a, state),
    key = JSON.stringify(motion);
  if (poses.get(object) === key) return;
  const scene = beerScene(view, a, motion);
  if (!cached) mountBeer(view, a, object, scene);
  updateBeer(a, object, scene, cached);
  poses.set(object, key);
}
function beerScene(
  view: LabView,
  a: LabAsset,
  motion: ReturnType<typeof beerMotion>,
) {
  const side = a.kind.endsWith('side'),
    cab = a.kind.startsWith('bierwagen:cab');
  const parts = previewParts(a, a.angle, motion);
  const palette = omkPalette({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  return { side, cab, parts, palette };
}
type BeerScene = ReturnType<typeof beerScene>;
function mountBeer(
  view: LabView,
  a: LabAsset,
  object: Container,
  { side, cab, parts, palette }: BeerScene,
) {
  object.position.set(a.x, a.y);
  object.addChild(
    comparisonTrack(
      a.angle,
      side,
      a.kind.startsWith('nm:esslingen') ? 4.74 : beerDimensions(cab).end + 1.1,
    ),
  );
  if (!side)
    gpuScope(() =>
      object.addChild(
        omkLayer(
          parts.filter((p) => !moving.test(p.id)),
          palette,
          false,
        ),
      ),
    );
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}

function updateBeer(
  a: LabAsset,
  object: Container,
  { side, cab, parts, palette }: BeerScene,
  cached: boolean,
) {
  object.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const draw = () => {
    const layer = omkLayer(
      side ? parts : parts.filter((p) => moving.test(p.id)),
      palette,
      side,
    );
    layer.label = 'motion';
    object.addChildAt(layer, 1);
    if (!cached && a.kind.startsWith('nm:esslingen'))
      wagonLegends(object, a.angle, side, esslingenPlates()).mount();
    else if (!cached) {
      const feld = a.kind.includes('cab-feld');
      beerSigns(object, a.angle, cab, side, feld ? '7249' : undefined, feld);
    }
  };
  if (side) draw();
  else gpuScope(draw);
}
export function drawBeerAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected === a.id)
    drawAnchorRows(
      view,
      a,
      beerLabAnchors(previewParts(a, 0, beerMotion(a, state))),
      a.kind.endsWith('side'),
    );
}

export function beerLabel(label: Text, a: LabAsset) {
  const cab = a.kind.includes(':cab');
  label.text = a.id + ' · ' + (cab ? 'Mit' : 'Ohne') + ' Bremserhaus';
  label.anchor.set(0.5, 0);
  label.scale.set(0.026);
  label.position.set(0, a.kind.endsWith('side') ? 0.18 : 2.41);
  return label;
}
