import { hatchMotion, hatchStates } from './asset-lab-t161';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { placedPtl, ptlSigns } from '../rendering/ptl-model';
import { radius } from '../rendering/ptl-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
export const ptlSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'ptl';
const train = () =>
  ptlSetup() && new URLSearchParams(location.search).has('zug');
const front = () =>
  ptlSetup() && !train() && new URLSearchParams(location.search).has('front');
const compare = () =>
  ptlSetup() && new URLSearchParams(location.search).has('lack');
export const ptlKey = () =>
  ptlSetup()
    ? 'ironjunction.assetLab.ptl.v1.' +
      (compare() ? 'lack' : front() ? 'front' : Number(train()))
    : null;
export function ptlZoom() {
  const v = document.querySelector('#viewport')!;
  if (compare())
    return Math.min((v.clientWidth - 24) / 23, (v.clientHeight - 32) / 13);
  if (front())
    return Math.min((v.clientWidth - 24) / 11.6, (v.clientHeight - 32) / 8.6);
  return Math.min(
    (v.clientWidth - 24) / (train() ? 32 : 17.5),
    (v.clientHeight - 32) / (train() ? 14 : 20),
  );
}
export function describePtl() {
  if (!ptlSetup()) return;
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische PtL 2/2 · 4529 · Glaskasten · 7,004 m';
  document.querySelector('footer')!.textContent = compare()
    ? 'Bayerischer Lokanstrich · S 3/6 und PtL 2/2 im gleichen Maßstab'
    : front()
      ? 'PtL 2/2 · Stirnansicht und vorderer Umlauf'
      : train()
        ? 'Lokalbahnprobe mit zwei C3 als Vergleichswagen · Gegenrichtung unten'
        : 'A · Front und Heck, B · beide Seiten, C · Führerstand und Blindwellenantrieb. Fahrwerk über den Animationstest bewegen.';
}
export function ptlCatalogue(): Record<string, Definition> {
  const views = {
    model: 'Schrägansicht',
    side: 'Seitenansicht',
    front: 'Front',
    rear: 'Heck',
    cab: 'Führerstand',
    chassis: 'Fahrwerk',
  };
  return Object.fromEntries(
    Object.entries(views).map(([variant, label]) => [
      'ptl:' + variant,
      {
        label: 'PtL 2/2 · 4529 · ' + label,
        prefix: 'PTL-',
        category: 'vehicle',
        object: { type: 'ptl', variant },
        vehicle: () => {
          const spec = locomotiveClass('Bayerische PtL 2/2')!;
          return locomotiveVehicle(spec, 'ptl-4529', spec.number);
        },
      },
    ]),
  );
}
export function ptlDefaults(): LabAsset[] {
  if (compare())
    return [
      { id: 'S36', kind: 's36:side:green', x: 0, y: -1.1, angle: 0 },
      { id: 'PTL', kind: 'ptl:side', x: 0, y: 5.25, angle: 0 },
    ];
  if (train()) return ptlTrain();

  if (front())
    return [
      { id: 'F01', kind: 'ptl:front', x: -3.86, y: 2.1, angle: Math.PI / 2 },
      { id: 'F02', kind: 'ptl:model', x: 1.75, y: 1.8, angle: 0.87 },
    ];
  return [
    { id: 'A01', kind: 'ptl:model', x: -4.24, y: -5.5, angle: 0.46 },
    { id: 'A02', kind: 'ptl:model', x: 4.24, y: -5.5, angle: Math.PI + 0.46 },
    { id: 'B01', kind: 'ptl:side', x: -4.24, y: 2.6, angle: 0 },
    { id: 'B02', kind: 'ptl:side', x: 4.24, y: 2.6, angle: Math.PI },
    { id: 'C01', kind: 'ptl:cab', x: -4.24, y: 7.85, angle: -0.45 },
    { id: 'C02', kind: 'ptl:chassis', x: 4.24, y: 7.85, angle: 0 },
    { id: 'REF', kind: 'interlocking', x: 15, y: 1, angle: 0 },
  ];
}
export function ptlPreview(variant: string): PreviewSpec {
  return {
    kind: 'vehicle',
    title:
      variant === 'chassis'
        ? 'PtL 2/2 · Blindwellenantrieb'
        : 'PtL 2/2 · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...lidStates(variant),
    ],
  };
}
function pose(a: LabAsset, state: LabState) {
  const { elapsed, value } = objectPreview(state, a);
  const { water, coal, sand, door, timing } = hatchMotion(a, state);
  const phase =
    ((elapsed ?? 0) *
      (value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0) *
      6) /
    3.6 /
    radius;
  return {
    ...labT11View(
      a.kind === 'ptl:rear' && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
    ),
    phase,
    service: { water, coal, sand, door, cleaning: timing?.elapsed ?? 0 },
    variant: a.kind === 'loco:ptl' ? 'model' : a.kind.split(':')[1],
  };
}
export function drawPtlAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { side, angle, phase, variant, service } = pose(a, state);
  drawEngineAnchors(
    view,
    a,
    state,
    placedPtl(angle, phase, variant, service),
    side,
  );
}
const phases = new WeakMap<Container, string>();
export function drawLabPtl(view: LabView, a: LabAsset, state: LabState) {
  const { angle, side, phase, variant, service } = pose(a, state);
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const key = JSON.stringify([phase, service]);
  if (phases.get(obj) === key) return;
  if (!cached) {
    obj.position.set(a.x, a.y);
    obj.addChild(
      comparisonTrack(angle, side, /front|rear/.test(variant) ? 1.8 : 3.502),
    );
    view.cars.addChild(obj);
    view.hits.set(a.id, obj);
    retainNature(view, a, obj);
  }
  const draw = () => paint(view, obj, pose(a, state), cached);
  if (side) draw();
  else gpuScope(draw);
  phases.set(obj, key);
}
function paint(
  view: LabView,
  obj: Container,
  { side, angle, phase, variant, service }: ReturnType<typeof pose>,
  cached: boolean,
) {
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = placedPtl(angle, phase, variant, service);
  const moving = (q: { id: string }) =>
    !q.id.startsWith('ptl:') ||
    /:(rods:|hatch:|smokebox-door|spokes$)/.test(q.id);
  if (!cached && !side)
    obj.addChild(
      coachLayer(
        parts.filter((q) => !moving(q)),
        palette,
        false,
      ),
    );
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(side ? parts : parts.filter(moving), palette, side);
  layer.label = 'motion';
  obj.addChildAt(layer, side ? 1 : 2);
  if (!cached && variant !== 'chassis') ptlSigns(obj, angle, side);
}

function ptlTrain(): LabAsset[] {
  return [1, -1].flatMap((s) => {
    const angle = s > 0 ? 0 : Math.PI,
      y = s > 0 ? -1.35 : 5.25;
    return [
      { id: 'L' + s, kind: 'ptl:side', x: s * 11.3, y, angle },
      ...[-9.152, 2.148].map((x, i) => ({
        id: 'C' + s + i,
        kind: 'coach-side:c3',
        x: s * x,
        y,
        angle,
      })),
    ];
  });
}

function lidStates(variant: string): PreviewSpec['states'] {
  if (variant === 'chassis') return [];
  if (variant === 'cab') return hatchStates();
  return [
    ...hatchStates(),
    { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
    { value: 'hatchClosed', label: 'Sanddeckel schließen' },
  ];
}
