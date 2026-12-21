import { S36 } from '../shared/s36-geometry';
import { hatchMotion, hatchStates } from './asset-lab-t161';
import type { S36Finish } from '../rendering/s36-paint';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { placedS36, signs } from '../rendering/s36-model';
import { half } from '../rendering/s36-gear';
import { Container } from '../rendering/scene';
import { coachLayer } from '../rendering/compartment-coach-paint';
import { workshopMaterials } from '../rendering/workshop-materials';
import { initialFleet } from '../simulation/world-fleet';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawEngineAnchors } from './asset-lab-t161-anchors';
import { labT11View } from './asset-lab-t11';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
const params = () =>
  new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const s36Setup = () => params().get('setup') === 's36';
const colors = () => params().has('lack');
const detail = () => colors() || params().has('detail');
const layout = () => (colors() ? 'paint2' : detail() ? 'details' : 'overview');
function finishOf(kind: string): S36Finish {
  if (kind.endsWith(':green')) return 'green';
  if (kind.endsWith(':brown')) return 'brown';
  return kind.endsWith(':draft') ? 'draft' : 'green';
}
export const s36Key = () =>
  s36Setup() ? 'ironjunction.assetLab.s36.' + layout() + '.v1' : null;
export function s36Zoom() {
  const v = document.querySelector('#viewport')!;
  return Math.min(
    (v.clientWidth - 34) / (detail() ? 23 : 47),
    (v.clientHeight - 42) / (detail() ? 23 : 26),
  );
}
export function s36Catalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(s36Variants()).map(([variant, label]) => [
      's36:' + variant,
      {
        label: 'Bayerische S 3/6 · 3673 · ' + label,
        prefix: 'S36-',
        category: 'vehicle',
        object: { type: 's36', variant },
        vehicle: () => ({
          ...initialFleet()['lok-01'],
          model: 'Bayerische S 3/6',
          number: 'S 3/6 · 3673',
          length: half * 2,
        }),
      },
    ]),
  );
}
export function s36Defaults(): LabAsset[] {
  if (colors())
    return [
      { id: 'A', kind: 's36:side:green', x: 0, y: -5.15, angle: 0 },
      { id: 'B', kind: 's36:side:brown', x: 0, y: 2.2, angle: 0 },
      { id: 'C', kind: 's36:side:draft', x: 0, y: 9.55, angle: 0 },
    ];
  if (detail())
    return [
      { id: 'L01', kind: 's36:side', x: 0, y: -5.15, angle: 0 },
      { id: 'L02', kind: 's36:model', x: 0, y: 1.55, angle: 0.235 },
      { id: 'L03', kind: 's36:side', x: 0, y: 10.1, angle: Math.PI },
    ];
  return [
    { id: 'A01', kind: 's36:model', x: -11.6, y: -4.8, angle: 0.32 },
    { id: 'A02', kind: 's36:model', x: 11.6, y: -4.8, angle: Math.PI + 0.32 },
    { id: 'B01', kind: 's36:side', x: -11.6, y: 6.5, angle: 0 },
    { id: 'B02', kind: 's36:side', x: 11.6, y: 6.5, angle: Math.PI },
    { id: 'S01', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}
export function describeS36() {
  if (!s36Setup()) return;
  if (colors()) {
    document.querySelector('.toolbar > span')!.textContent =
      'S 3/6 · 3673 · Lackvergleich um 1918';
    document.querySelector('footer')!.textContent =
      'A · Grüne Radsterne   /   B · Rotbraune Radsterne   /   C · Bisheriger Entwurf mit Goldlinien';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische S 3/6 · 3673 · 2′C1′ h4v · 21,396 m';
  document.querySelector('footer')!.textContent = detail()
    ? '3673 · Lok und Tender 2′2′ T 26,2 · Fahrwerk vorwärts und rückwärts'
    : 'A01/A02 · Schrägansichten · B01/B02 · Beide Seiten · S01 · Stellwerk zum Maßvergleich';
}
export function s36Preview(): PreviewSpec {
  return {
    kind: 'vehicle',
    title: 'S 3/6 · Fahrwerk und Versorgung',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      { value: 'routeA', label: 'Linksbogen' },
      { value: 'routeB', label: 'Rechtsbogen' },
      ...hatchStates().filter(
        (q) => !['doorOpen', 'doorClosed', 'on', 'off'].includes(q.value),
      ),
      { value: 'doorOpen', label: 'Kohle laden' },
      { value: 'doorClosed', label: 'Kohlevorrat senken' },
      { value: 'on', label: 'Wasserluken öffnen' },
      { value: 'off', label: 'Wasserluken schließen' },
      { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
      { value: 'hatchClosed', label: 'Sanddeckel schließen' },
    ],
  };
}
function pose(a: LabAsset, state: LabState) {
  const { side, angle } = labT11View(
    a.kind === 's36:rear' && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
  );
  const { value, elapsed } = objectPreview(state, a);
  const direction =
    value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0;
  const phase = (direction * (elapsed ?? 0) * 6) / 3.6 / S36.radius;
  return {
    motion: serviceMotion(a, state),
    side,
    angle,
    phase,
    finish: finishOf(a.kind),
    chassis: a.kind.endsWith(':chassis'),
  };
}
function serviceMotion(a: LabAsset, state: LabState) {
  const { value } = objectPreview(state, a);
  const { water, sand, door, timing, coal } = hatchMotion(a, state);
  const yaw = value === 'routeA' ? -0.07 : value === 'routeB' ? 0.07 : 0;
  const bogies = Object.fromEntries(
    [S36.leading, S36.trailing, S36.rear, S36.front].map((x) => [
      x,
      { x, y: 0, yaw: x === S36.leading || x === S36.front ? yaw : -yaw },
    ]),
  );
  return {
    water,
    sand,
    door,
    cleaning: timing?.elapsed,
    fill: value === 'doorOpen' || value === 'doorClosed' ? coal : 1,
    bogies,
  };
}
export function drawS36Anchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { side, angle, phase, chassis, finish, motion } = pose(a, state);
  drawEngineAnchors(
    view,
    a,
    state,
    placedS36(angle, chassis, phase, finish, motion),
    side,
  );
}
const phases = new WeakMap<Container, string>();
export function drawLabS36(view: LabView, a: LabAsset, state: LabState) {
  const current = pose(a, state);
  const { side, angle } = current;
  const key = JSON.stringify(current);
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  if (phases.get(obj) === key) return;
  if (!cached) {
    obj.position.set(a.x, a.y);
    obj.addChild(
      comparisonTrack(angle, side, /:(front|rear)$/.test(a.kind) ? 2 : 11.3),
    );
    view.cars.addChild(obj);
    view.hits.set(a.id, obj);
    retainNature(view, a, obj);
  }
  const draw = () => paint(view, obj, current, cached);
  if (side) draw();
  else gpuScope(draw);
  phases.set(obj, key);
}

function paint(
  view: LabView,
  obj: Container,
  { side, angle, phase, chassis, finish, motion }: ReturnType<typeof pose>,
  cached: boolean,
) {
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = placedS36(angle, chassis, phase, finish, motion);
  obj.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = coachLayer(parts, palette, side);
  layer.label = 'motion';
  obj.addChildAt(layer, 1);
  if (!cached && !chassis) signs(obj, angle, side);
}

function s36Variants() {
  return {
    model: 'Schrägansicht',
    side: 'Seitenansicht',
    'side:draft': 'Entwurf mit Goldlinien',
    'side:green': 'Grüne Radsterne',
    'side:brown': 'Rotbraune Radsterne',
    'model:green': 'Grüne Radsterne · schräg',
    'model:brown': 'Rotbraune Radsterne · schräg',
    chassis: 'Fahrwerk',
    front: 'Front',
    rear: 'Heck',
  };
}
