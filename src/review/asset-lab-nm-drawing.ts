import { definition } from './asset-lab-catalogue';
import { drawBeer, drawBeerAnchors } from './asset-lab-beer';
import { Container } from '../rendering/scene';
import { NM, nmAnchors, placedNm } from '../rendering/nm-model';
import { nmPlates } from '../rendering/nm-vehicle';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { omkLayer } from '../rendering/omk-paint';
import { fischwagenPalette } from '../rendering/world-view-fischwagen';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawWagonPoints } from './asset-lab-fischwagen';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawLabNm(view: LabView, a: LabAsset, state: LabState) {
  if (a.kind.startsWith('nm:esslingen')) return drawBeer(view, a, state);
  if (restoreNature(view, a)) return;

  const wagon = definition(a.kind).vehicle?.();
  const open = a.kind === 'nm:open' || a.kind.endsWith('-open');
  const section = a.kind === 'nm:section';
  const side = a.kind.endsWith('side');
  const object = new Container({ label: 'vehicle:nm' });
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, NM.length / 2 + 1));
  object.addChild(
    omkLayer(
      placedNm(a.angle, section, section || a.kind === 'nm:open', open ? 1 : 0),
      fischwagenPalette({ ...view.coalMaterials, ...view.platformMaterials }),
      side,
    ),
  );
  wagonLegends(
    object,
    a.angle,
    side,
    nmPlates(wagon?.number, wagon?.model),
  ).mount();
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}

export function drawNmAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (a.kind.startsWith('nm:esslingen')) return drawBeerAnchors(view, a, state);
  if (state.selected === a.id)
    drawWagonPoints(view, a, nmAnchors(), a.kind.endsWith('side'));
}
