import { gpuScope } from '../rendering/gpu/gpu-routing';

import { placedT18, number, t18Plates } from '../rendering/t18-model';
import { drive } from '../rendering/t18-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { addLocoPlates } from '../rendering/loco-plate-lettering';
import { sampleFleet } from '../test-levels/sample-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { hatchMotion, hatchStates } from './asset-lab-t161';
import type { T18Service } from '../rendering/t18-service';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';

export const t18Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 't18';
export const t18HatchSetup = () =>
  t18Setup() && new URLSearchParams(location.search).has('klappen');
export const t18CabSetup = () =>
  t18Setup() && new URLSearchParams(location.search).has('stand');
export function t18Zoom() {
  const v = document.querySelector('#viewport')!;
  if (t18CabSetup())
    return Math.min(v.clientWidth / 6, v.clientHeight / 6, 110);
  if (t18HatchSetup())
    return Math.min((v.clientWidth - 40) / 17, (v.clientHeight - 60) / 12);
  return Math.min((v.clientWidth - 24) / 34, (v.clientHeight - 30) / 19);
}
export function t18Catalogue(): Record<string, Definition> {
  const variants = {
    model: 'Schrägansicht',
    cab: 'Führerstand',
    side: 'Seitenansicht',
    chassis: 'Fahrwerk',
    front: 'Front',
    rear: 'Heck',
  };
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      't18:' + variant,
      {
        label: 'T 18 · 8404 · ' + label,
        prefix: 'T18-',
        category: 'vehicle',
        object: { type: 't18', variant },
        vehicle: () => ({
          ...sampleFleet()['lok-01'],
          model: 'Preußische T 18',
          number,
          length: 14.8,
        }),
      },
    ]),
  );
}
export function t18Defaults(): LabAsset[] {
  if (t18CabSetup())
    return [{ id: 'F01', kind: 't18:cab', x: 3.74, y: 2.48, angle: 0.37 }];
  if (t18HatchSetup())
    return [{ id: 'K01', kind: 't18:model', x: -0.35, y: 1, angle: 0.36 }];
  return [
    { id: 'A01', kind: 't18:model', x: -8.3, y: -3.8, angle: 0.36 },
    { id: 'A02', kind: 't18:model', x: 8.3, y: -3.8, angle: Math.PI + 0.36 },
    { id: 'B01', kind: 't18:side', x: -8.3, y: 6.5, angle: 0 },
    { id: 'B02', kind: 't18:side', x: 8.3, y: 6.5, angle: Math.PI },
  ];
}
export function describeT18() {
  if (!t18Setup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Preußische T 18 · 8404 · 2′C2′ h2t · 14,80 m';
  document.querySelector('footer')!.textContent = t18CabSetup()
    ? 'F01 · T 18 · Führerstand ohne Dach'
    : t18HatchSetup()
      ? 'K01 · T 18 · Fahrwerk, Klappen und Rauchkammer'
      : 'A01 und A02 · Front und Heck in Schrägansicht · B01 und B02 · Beide Seiten der T 18';
}
export function t18Preview(variant: string): PreviewSpec {
  const states: PreviewSpec['states'] =
    variant === 'chassis'
      ? []
      : [
          ...hatchStates(),
          { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
          { value: 'hatchClosed', label: 'Sanddeckel schließen' },
        ];
  return {
    kind: 'vehicle',
    title:
      variant === 'chassis' ? 'T 18 · Fahrwerk' : 'T 18 · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...states,
    ],
  };
}
function pose(a: LabAsset) {
  return labT11View(
    a.kind === 't18:rear' && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
  );
}
export function drawT18Anchors(view: LabView, a: LabAsset, state: LabState) {
  const { angle, side } = pose(a);
  if (state.selected && a.id !== state.selected) return;
  const parts = placedT18(
    angle,
    a.kind.endsWith(':chassis'),
    phaseOf(a, state),
    serviceOf(a, state),
  );
  drawEngineAnchors(view, a, state, parts, side);
}
const phases = new WeakMap<Container, string>();
const moving = (id: string) =>
  !id.startsWith('t18:') ||
  /:(spokes|counterweight)$|^t18:(rods:|valve:|hatch:|lamp:1:0|smokebox-door)/.test(
    id,
  );
function phaseOf(a: LabAsset, state: LabState) {
  const { elapsed, value } = objectPreview(state, a);
  return (
    ((elapsed ?? 0) *
      (value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0) *
      6) /
    3.6 /
    drive.radius
  );
}
function mount(view: LabView, a: LabAsset, obj: Container) {
  const { side, angle } = pose(a);
  obj.position.set(a.x, a.y);
  obj.addChild(
    comparisonTrack(angle, side, /:(front|rear)$/.test(a.kind) ? 1.9 : 8),
  );
  view.cars.addChild(obj);
  view.hits.set(a.id, obj);
  retainNature(view, a, obj);
}
export function drawLabT18(view: LabView, a: LabAsset, state: LabState) {
  const { side } = pose(a);
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const phase = phaseOf(a, state);
  const service = serviceOf(a, state);
  const key = JSON.stringify([phase, service]);
  if (phases.get(obj) === key) return;
  if (!cached) mount(view, a, obj);
  const draw = () => paint(view, a, obj, phase, service, cached);
  if (side) draw();
  else gpuScope(draw);
  phases.set(obj, key);
}
function paint(
  view: LabView,
  a: LabAsset,
  obj: Container,
  phase: number,
  service: T18Service,
  cached: boolean,
) {
  const { side, angle } = pose(a),
    chassis = a.kind.endsWith(':chassis');
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = placedT18(angle, chassis, phase, service).filter(
    (q) => a.kind !== 't18:cab' || q.id !== 't18:roof',
  );
  const fixed = parts.filter((q) => !moving(q.id));
  if (!cached && !side) obj.addChild(coachLayer(fixed, palette, false));
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(
    side ? parts : parts.filter((q) => moving(q.id)),
    palette,
    side,
  );
  layer.label = 'motion';
  obj.addChildAt(layer, side ? 1 : 2);
  if (!cached && !chassis)
    addLocoPlates(obj, t18Plates, number, { angle, side });
}
function serviceOf(a: LabAsset, state: LabState) {
  const { water, coal, sand, door, timing } = hatchMotion(a, state);
  return { water, coal, sand, door, cleaning: timing?.elapsed ?? 0 };
}

export function t18Key() {
  if (t18CabSetup()) return 'ironjunction.assetLab.t18.stand.v1';
  if (t18HatchSetup()) return 'ironjunction.assetLab.t18.klappen.v1';
  return t18Setup() ? 'ironjunction.assetLab.t18.v1' : null;
}
