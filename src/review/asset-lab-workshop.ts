import { workshopStage } from '../rendering/workshop-model';
import { PIT_LENGTH } from '../simulation/slag-pit';
import { slagPitPart } from '../rendering/slag-pit-model';
import { composite, line } from '../simulation/geometry';
import { placeAssembly, point } from '../rendering/modular/assembly';
import { railShapes } from '../rendering/tracks/track3d/track3d-shapes';
import { railCentre } from '../rendering/tracks/track3d/track3d-profile';
import { Container } from '../rendering/scene';
import { createT3 } from '../rendering/t3-drawing';
import { createT11 } from '../rendering/t11-drawing';
import { createP8 } from '../rendering/p8-drawing';
import { createG81 } from '../rendering/g81-drawing';
import { createG3 } from '../rendering/g3-drawing';
import { createG10l } from '../rendering/g10l-drawing';
import { createG12 } from '../rendering/g12-drawing';
import { createS1 } from '../rendering/s1-drawing';
import { updateG3Animation } from '../rendering/g3-animation';
import { createS9 } from '../rendering/s9-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { sandStationParts } from '../rendering/sand-station-model';
import { previewWorkshop } from '../rendering/workshop-animation';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { objectPreview } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const engines = {
  t3: createT3,
  t11: createT11,
  g81: createG81,
  p8: createP8,
  g3: createG3,
  s9: createS9,
  g10l: createG10l,
  g12: createG12,
  s1: createS1,
};
export const workshopSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'wartung';
export const workshopLabels = Object.fromEntries([
  ['stage', 'Bw · Rauchkammergestell und Lore'],
  ['slagpit', 'Bw · Schlackengrube'],
  ['sandstation', 'Bw · Besandungsanlage'],
  ...Object.keys(engines).map((k, i): [string, string] => [
    'wartung-' + k,
    'Wartung · ' +
      ['T 3', 'T 11', 'G 8.1', 'P 8', 'G 3', 'S 9', 'G 10', 'S 1'][i],
  ]),
]);
export function workshopDefaults(): LabAsset[] {
  return [
    { id: 'S01', kind: 'interlocking', x: 8, y: -10, angle: 0 },
    { id: 'R01', kind: 'personnel:stage', x: 0, y: -5, angle: 0 },
    { id: 'G01', kind: 'personnel:slagpit', x: -16, y: -8, angle: 0 },
    { id: 'B01', kind: 'personnel:sandstation', x: -5, y: -9, angle: 0 },
    ...Object.keys(engines).map((k, i) => ({
      id: 'W0' + (i + 1),
      kind: 'personnel:wartung-' + k,
      x: i % 2 ? 13 : -13,
      y: -2 + Math.floor(i / 2) * 6,
      angle: i % 2 ? Math.PI : 0,
    })),
  ];
}
export function drawWorkshop(view: LabView, a: LabAsset, state: LabState) {
  const key = a.kind.split('wartung-')[1] as keyof typeof engines;
  if (!restoreNature(view, a)) {
    const object = new Container();
    const materials = { ...view.coalMaterials, ...view.platformMaterials };
    const drawing = gpuScope(() => {
      if (key) return engines[key](materials, a.angle);
      const parts = equipment(a);
      return coachLayer(parts, materials, false);
    });
    if (key) object.addChild(comparisonTrack(a.angle, false, 11));
    object.addChild(drawing);
    object.position.set(a.x, a.y);
    view.below.addChild(object);
    view.hits.set(a.id, object);
    retainNature(view, a, object);
  }
  if (!key) return;
  const preview = objectPreview(state, a);
  const t = preview.elapsed ?? (preview.value === 'halt' ? 0 : 4);
  const model = view.hits.get(a.id)!.children[1] as Container;
  const remaining = t === 0 ? 0 : 11 - t;
  if (key === 's1') {
    const timing = remaining > 0 ? { elapsed: t, remaining } : undefined;
    const motion = { rotation: 0, timing };
    updateG3Animation(model, motion);
  } else previewWorkshop(model, t, remaining);
}

function equipment(a: LabAsset) {
  if (a.kind === 'personnel:stage') return [workshopStage(a.angle)];
  if (a.kind === 'personnel:slagpit') return pitPreview(a.angle);
  return sandStationParts(a.angle);
}

function pitPreview(angle: number) {
  const half = PIT_LENGTH / 2;
  const geometry = composite([line(point(-half), point(half))]);
  const span = { geometry, low: 0, high: PIT_LENGTH };
  const pit = slagPitPart(point(), angle);
  const rails = {
    id: 'pit-rails',
    origin: point(),
    yaw: angle,
    shapes: [
      ...railShapes(span, railCentre(1)),
      ...railShapes(span, railCentre(-1)),
    ],
  };
  return placeAssembly({ id: 'pit-preview', parts: [pit, rails] }, {});
}
