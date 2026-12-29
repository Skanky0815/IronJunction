import { DII } from '../shared/dii-geometry';
import { placedDii, diiSigns } from '../rendering/dii-model';
import {
  shunterComparison,
  describeItv,
  lidStates,
  describeDii,
  describeR33,
  r33Catalogue,
  itvCatalogue,
} from './asset-lab-local-engines';
import {
  gt44Setup,
  gt44Model,
  gt44Defaults,
  describeGt44,
} from './asset-lab-gt44';
import { gt44Signs } from '../rendering/gt44-model';
import { GT44 } from '../shared/gt44-geometry';
import { altonaSigns, placedAltona } from '../rendering/ptl-prussian';
import {
  bavarianDefaults,
  glassSetup,
  glassDefaults,
  describeGlass,
  localViews,
} from './asset-lab-glaskasten';
import { ITV } from '../shared/itv-geometry';
import type { ItvService } from '../rendering/itv-service';
import { placedItv, itvSigns } from '../rendering/itv-model';
import { half as itvHalf, radius as itvRadius } from '../rendering/itv-gear';
import { placedR33, r33Signs, r33DefaultNumber } from '../rendering/r33-model';
import { radius as r33Radius, half as r33Half } from '../rendering/r33-gear';
import { dxiSetup, describeDxi, dxiDefaults } from './asset-lab-dxi';
import { placedDxi } from '../rendering/dxi-model';
import { radius as dxiRadius, half } from '../rendering/dxi-gear';
import { hatchMotion } from './asset-lab-t161';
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
const itvSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'itv';
const diiSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'dii';
const r33Setup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'r33';
function itvNumber() {
  const n = itvSetup()
    ? new URLSearchParams(location.search).get('nummer')
    : null;
  return n && /^\d{1,5}$/.test(n) ? n : ITV.serial;
}
function r33Number() {
  const value = r33Setup()
    ? new URLSearchParams(location.search).get('nummer')
    : null;
  return value && /^\d{1,5}$/.test(value) ? value : r33DefaultNumber;
}
export const ptlSetup = () =>
  typeof location !== 'undefined' &&
  (gt44Setup() ||
    glassSetup() ||
    itvSetup() ||
    diiSetup() ||
    r33Setup() ||
    dxiSetup() ||
    new URLSearchParams(location.search).get('setup') === 'ptl');
const train = () =>
  ptlSetup() && new URLSearchParams(location.search).has('zug');
const front = () =>
  ptlSetup() && !train() && new URLSearchParams(location.search).has('front');
const shunters = () =>
  diiSetup() && new URLSearchParams(location.search).has('vergleich');
const compare = () =>
  ptlSetup() && new URLSearchParams(location.search).has('lack');
export const ptlKey = () =>
  shunters()
    ? 'ironjunction.assetLab.dii.vergleich.v1'
    : gt44Setup()
      ? 'ironjunction.assetLab.gt44.v2'
      : glassSetup()
        ? 'ironjunction.assetLab.ptl-vergleich.v1'
        : ptlSetup()
          ? (diiSetup()
              ? 'ironjunction.assetLab.dii.v1.'
              : itvSetup()
                ? 'ironjunction.assetLab.itv.v1.'
                : r33Setup()
                  ? 'ironjunction.assetLab.r33.v1.'
                  : dxiSetup()
                    ? 'ironjunction.assetLab.dxi.v1.'
                    : 'ironjunction.assetLab.ptl.v1.') +
            (compare() ? 'lack' : front() ? 'front' : Number(train()))
          : null;
export function ptlZoom() {
  const v = document.querySelector('#viewport')!;
  if (shunters())
    return Math.min((v.clientWidth - 48) / 11.2, (v.clientHeight - 42) / 10.8);
  if (gt44Setup())
    return Math.min((v.clientWidth - 24) / 21, (v.clientHeight - 32) / 26);
  if (itvSetup() && !train())
    return Math.min((v.clientWidth - 24) / 26, (v.clientHeight - 32) / 22);
  if ((diiSetup() || r33Setup() || dxiSetup()) && !train())
    return Math.min((v.clientWidth - 24) / 22, (v.clientHeight - 32) / 22);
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
  if (gt44Setup()) return describeGt44();
  if (glassSetup()) return describeGlass();
  if (itvSetup()) return describeItv(itvNumber());
  if (diiSetup()) return describeDii(shunters());
  if (r33Setup()) return describeR33(r33Number(), r33DefaultNumber);
  if (dxiSetup()) return describeDxi(train());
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
export function ptlCatalogue(
  dxi: boolean | 'dii' | 'r33' | 'itv' = false,
): Record<string, Definition> {
  if (dxi === 'itv') return itvCatalogue(itvNumber);
  if (dxi === 'r33' || dxi === 'dii')
    return r33Catalogue(r33Number, dxi === 'dii');
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      (dxi ? 'dxi:' : 'ptl:') + variant,
      {
        label: (dxi ? 'D XI · 2021 · ' : 'PtL 2/2 · 4529 · ') + label,
        prefix: dxi ? 'DXI-' : 'PTL-',
        category: 'vehicle',
        object: { type: dxi ? 'dxi' : 'ptl', variant },
        vehicle: () => {
          const spec = locomotiveClass(
            dxi ? 'Bayerische D XI' : 'Bayerische PtL 2/2',
          )!;
          return locomotiveVehicle(
            spec,
            dxi ? 'dxi-2021' : 'ptl-4529',
            spec.number,
          );
        },
      },
    ]),
  );
}
export function ptlDefaults(): LabAsset[] {
  if (shunters()) return shunterComparison();
  if (gt44Setup()) return gt44Defaults();
  if (glassSetup()) return glassDefaults();
  if (itvSetup() || r33Setup() || diiSetup()) return localDefaults(itvSetup());
  if (dxiSetup()) return dxiDefaults(train());
  return bavarianDefaults(compare(), train(), front());
}
export function ptlPreview(variant: string, dxi = false): PreviewSpec {
  return {
    kind: 'vehicle',
    title: dxi
      ? 'D XI · Fahrwerk und Klappen'
      : variant === 'chassis'
        ? 'PtL 2/2 · Blindwellenantrieb'
        : 'PtL 2/2 · Fahrwerk und Klappen',
    duration: 11,
    states: [
      { value: 'halt', label: 'Stillstand' },
      { value: 'rolling', label: 'Vorwärts · 6 km/h' },
      { value: 'reverseRolling', label: 'Rückwärts · 6 km/h' },
      ...lidStates(variant, dxi),
    ],
  };
}
function rollingPhase(
  elapsed: number | null | undefined,
  value: string | undefined,
  r: number,
) {
  const direction =
    value === 'rolling' ? -1 : value === 'reverseRolling' ? 1 : 0;
  return ((elapsed ?? 0) * direction * 6) / 3.6 / r;
}
function pose(a: LabAsset, state: LabState) {
  const { elapsed, value } = objectPreview(state, a);
  const { water, coal, sand, door, entry, timing } = hatchMotion(a, state);
  const view = localView(a);
  const { gt44, itv, r33, dxi } = view;
  const wheel = view.dii
    ? DII.radius
    : gt44
      ? GT44.radius
      : itv
        ? itvRadius
        : r33
          ? r33Radius
          : dxi
            ? dxiRadius
            : radius;
  return {
    ...view,
    phase: rollingPhase(elapsed, value, wheel),
    service: { entry, water, coal, sand, door, cleaning: timing?.elapsed ?? 0 },
  };
}
function localView(a: LabAsset) {
  const gt44 = a.kind.startsWith('gt44:') || a.kind === 'loco:gt44';
  const altona =
    a.kind.startsWith('ptl-preussen:') || a.kind === 'loco:ptl-preussen';
  const itv = a.kind.startsWith('itv:') || a.kind === 'loco:itv';
  const dii = a.kind.startsWith('dii:') || a.kind === 'loco:dii';
  const r33 = a.kind.startsWith('r33:') || a.kind === 'loco:r33';
  const dxi = a.kind.startsWith('dxi:') || a.kind === 'loco:dxi';
  return {
    ...labT11View(
      a.kind.endsWith(':rear') && !a.angle ? { ...a, angle: -Math.PI / 2 } : a,
    ),
    gt44,
    dii,
    dxi,
    r33,
    itv,
    altona,
    ...(dii
      ? { lengthHalf: DII.length / 2, model: placedDii }
      : gt44
        ? gt44Model
        : altona
          ? { lengthHalf: 3.502, model: placedAltona }
          : localModel(itv, r33, dxi)),

    variant: a.kind.startsWith('loco:') ? 'model' : a.kind.split(':')[1],
  };
}
export function drawPtlAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected && state.selected !== a.id) return;
  const { side, angle, phase, variant, service, model } = pose(a, state);
  drawEngineAnchors(
    view,
    a,
    state,
    model(angle, phase, variant, service),
    side,
  );
}
const phases = new WeakMap<Container, string>();
export function drawLabPtl(view: LabView, a: LabAsset, state: LabState) {
  const current = pose(a, state);
  const { angle, side, phase, variant, service } = current;
  const cached = restoreNature(view, a);
  const obj = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:' + a.kind });
  const key = JSON.stringify([phase, service]);
  if (phases.get(obj) === key) return;
  if (!cached) {
    obj.position.set(a.x, a.y);
    obj.addChild(
      comparisonTrack(
        angle,
        side,
        /front|rear/.test(variant) ? 1.8 : current.lengthHalf,
      ),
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
function movingParts({ dii, gt44, itv, r33, dxi }: ReturnType<typeof pose>) {
  const prefix = dii
    ? 'dii:'
    : gt44
      ? 'gt44:'
      : itv
        ? 'itv:'
        : r33
          ? 'r33:'
          : dxi
            ? 'dxi:'
            : 'ptl:';
  return (q: { id: string }) =>
    !q.id.startsWith(prefix) ||
    /:(rods:|entry-door:|coal-lid:|hatch:|smokebox-door|spokes$|counterweight$)/.test(
      q.id,
    );
}
function paint(
  view: LabView,
  obj: Container,
  state: ReturnType<typeof pose>,
  cached: boolean,
) {
  const { side, angle, phase, variant, service, model } = state;
  const palette = workshopMaterials({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  const parts = model(angle, phase, variant, service);
  const moving = movingParts(state);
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
  if (!cached) signs(obj, state);
}
function signs(obj: Container, state: ReturnType<typeof pose>) {
  const { variant, angle, side, dxi, r33 } = state;
  if (variant !== 'chassis') {
    if (state.gt44) gt44Signs(obj, angle, side);
    else if (state.itv) itvSigns(obj, angle, side, itvNumber());
    else if (state.dii) diiSigns(obj, angle, side);
    else if (r33) r33Signs(obj, angle, side, r33Number());
    else if (state.altona) altonaSigns(obj, angle, side);
    else ptlSigns(obj, angle, side, undefined, dxi);
  }
}

export function r33Preview(variant: string, dii = false) {
  const spec = ptlPreview(variant, true);
  return {
    ...spec,
    title: (dii ? 'D II' : 'R 3/3') + ' · Fahrwerk und Klappen',
  };
}

function localDefaults(itv: boolean) {
  return dxiDefaults(
    train(),
    diiSetup() ? DII.length / 2 : itv ? itvHalf : r33Half,
  ).map((a) => ({
    ...a,
    kind: a.kind.replace('dxi:', diiSetup() ? 'dii:' : itv ? 'itv:' : 'r33:'),
    x: itv && !train() ? a.x * 1.17 : a.x,
  }));
}

function localModel(itv: boolean, r33: boolean, dxi: boolean) {
  if (itv)
    return {
      lengthHalf: itvHalf,
      model: (
        angle: number,
        phase: number,
        variant: string,
        service: ItvService,
      ) => placedItv(angle, phase, variant, 0, service),
    };
  if (r33) return { lengthHalf: r33Half, model: placedR33 };
  return dxi
    ? { lengthHalf: half, model: placedDxi }
    : { lengthHalf: 3.502, model: placedPtl };
}

export function itvPreview(variant: string) {
  const spec = ptlPreview(variant);
  return {
    ...spec,
    title: 'I TV · Meyer-Triebwerke',
  };
}
