import { BAY243 as B, bay243Number } from '../shared/bay243';
import { placedBay243, bay243Plates } from '../rendering/bay243';
import { bay243Palette } from '../rendering/world-view-bay243';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { Container } from '../rendering/scene';
import {
  coachLayer,
  paintCoachLayer,
} from '../rendering/compartment-coach-paint';
import { wheelSpokes } from '../rendering/goods-wagon-running-gear';
import { comparisonTrack } from './asset-lab-g10-drawing';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
import type { Definition } from './asset-lab-catalogue';
import { objectPreview } from './asset-lab-preview-model';
import { pwViewAngle } from './asset-lab-pw';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export const bay243Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'bay243';
const number = bay243Number(1);
function previewVehicle() {
  return wagonVehicle(
    wagonClasses.find((c) => c.key === 'bay243')!,
    {
      id: 'lab-bay243',
      number,
      owner: 'K.Bay.Sts.B.',
      administration: 'bayern',
    },
  );
}
export function bay243Catalogue(): Record<string, Definition> {
  const views = {
    model: 'Schrägansicht',
    side: 'Einstieg',
    opposite: 'Gegenseite',
    front: 'Kanzelende',
    rear: 'Gepäckende',
  };
  return Object.fromEntries(
    Object.entries(views).map(([variant, name]) => [
      'bay243:' + variant,
      {
        label: B.model + ' · ' + name,
        category: 'vehicle',
        prefix: 'PG',
        object: { type: 'pw', variant },
        vehicle: previewVehicle,
      },
    ]),
  );
}
export function bay243Defaults(): LabAsset[] {
  return [
    { id: 'PG1', kind: 'bay243:side', x: -6, y: -6, angle: 0 },
    { id: 'PG2', kind: 'bay243:opposite', x: 6, y: -6, angle: 0 },
    { id: 'PG3', kind: 'bay243:model', x: -6, y: 0, angle: 0.32 },
    { id: 'PG4', kind: 'bay243:model', x: 6, y: 0, angle: Math.PI + 0.32 },
    { id: 'PG5', kind: 'bay243:front', x: -9, y: 7, angle: 0 },
    { id: 'PG6', kind: 'bay243:rear', x: -4, y: 7, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 5, y: 8, angle: 0 },
  ];
}
const animations = new WeakMap<Container, (phase: number) => void>();
function build(view: LabView, asset: LabAsset) {
  const car = new Container(),
    variant = asset.kind.split(':')[1],
    side = variant !== 'model';
  const angle = pwViewAngle(variant, asset.angle);
  const palette = materials(view);
  const parts = placedBay243(angle),
    spokes = parts.filter((p) => p.id.includes(':wheel-spokes:'));
  const body = coachLayer(
    parts.filter((p) => !spokes.includes(p)),
    palette,
    side,
  );
  const wheels = coachLayer(spokes, palette, side);
  car.addChild(
    comparisonTrack(
      angle,
      side,
      ['front', 'rear'].includes(variant) ? 1.9 : 5.5,
    ),
    body,
    wheels,
  );
  wagonLegends(car, angle, side, bay243Plates(number)).mount();
  animate(car, wheels, spokes, palette, side);
  car.position.set(asset.x, asset.y);
  view.cars.addChild(car);
  view.hits.set(asset.id, car);
  retainNature(view, asset, car);
}
export function drawBay243(view: LabView, asset: LabAsset, state: LabState) {
  if (!restoreNature(view, asset)) build(view, asset);
  const p = objectPreview(state, asset);
  animations.get(view.hits.get(asset.id)!)?.(
    (p.elapsed ?? 0) * (p.value === 'reverseRolling' ? 1.3 : -1.3),
  );
}
function animate(
  car: Container,
  wheels: ReturnType<typeof coachLayer>,
  spokes: ReturnType<typeof placedBay243>,
  palette: ReturnType<typeof bay243Palette>,
  side: boolean,
) {
  let last = 0;
  animations.set(car, (phase) => {
    if (phase === last) return;
    last = phase;
    paintCoachLayer(
      wheels,
      spokes.map((p) => ({
        ...p,
        shapes: wheelSpokes(Number(p.id.split(':').at(-1)), phase),
      })),
      palette,
      side,
    );
  });
}

function materials(view: LabView) {
  return bay243Palette({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
}
