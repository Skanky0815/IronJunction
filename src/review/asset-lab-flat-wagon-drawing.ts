import { flatWagonLoad } from '../rendering/flat-wagon-vehicle';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { updateFlatWagonMotion } from '../rendering/flat-wagon-motion';
import { flatWagonPreviewMotion } from './asset-lab-flat-wagon-preview';
import { Container } from '../rendering/scene';
import { createFlatWagon } from '../rendering/flat-wagon-drawing';
import type {
  FlatWagonLoad,
  FlatWagonVariant,
} from '../rendering/flat-wagon-spec';
import { flatWagonSpec } from '../rendering/flat-wagon-spec';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
const hasLabVehicle =
  /^(mffe|eloqr|elgm|bay|seg|sax15-rm|sax316|sax322|sax416|sax349|sax447|sax484)/;
export function flatWagonView(a: LabAsset) {
  const entry = definition(a.kind);
  const [v, mode] = entry.object!.variant.split(':');
  const vehicle = hasLabVehicle.test(v) ? entry.vehicle?.() : undefined;
  return {
    variant: v as FlatWagonVariant,
    mode,
    side: ['side', 'opposite', 'front', 'rear'].includes(mode),
    angle: a.angle,
    number: vehicle?.number,
    load: vehicle
      ? flatWagonLoad(vehicle)
      : (([
          'rails',
          'profiles',
          'vehicles',
          'machines',
          'boards',
          'boards-low',
          'steel',
          'logs',
          'logs-low',
        ].includes(mode)
          ? mode
          : 'empty') as FlatWagonLoad),
  };
}
export function drawLabFlatWagon(view: LabView, a: LabAsset, state: LabState) {
  const p = flatWagonView(a);
  const draw = () => {
    if (!restoreNature(view, a)) buildFlatWagon(view, a);
    updateFlatWagonMotion(
      view.hits.get(a.id)!.children[1] as Container,
      flatWagonPreviewMotion(a, state),
    );
  };
  if (
    p.side ||
    (!/^(mffe|eloqr|elgm|bay|sax316|sax322|sax416|sax349)/.test(p.variant) &&
      flatWagonSpec(p.variant).variant !== 'sax15')
  )
    return draw();
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  gpuScope(draw);
}
function buildFlatWagon(view: LabView, a: LabAsset) {
  const p = flatWagonView(a),
    car = new Container({ label: 'vehicle:flat:' + p.variant });
  car.position.set(a.x, a.y);
  car.addChild(
    comparisonTrack(
      p.angle,
      p.side,
      ['front', 'rear'].includes(p.mode)
        ? 1.7
        : flatWagonSpec(p.variant).length / 2 + 0.5,
    ),
    createFlatWagon(
      p.variant,
      p.load,
      { ...view.coalMaterials, ...view.platformMaterials },
      p.angle,
      p.side,
      labRailway(p.variant),
      p.number,
      /^(mffe|bay258|bay301|sax|eloqr|elgm)/.test(p.variant) &&
        p.variant.endsWith('-cab')
        ? 1
        : undefined,
    ),
  );
  view.cars.addChild(car);
  view.hits.set(a.id, car);
  retainNature(view, a, car);
}

function labRailway(v: FlatWagonVariant) {
  if (v.startsWith('mffe')) return 'mecklenburg';
  if (v.startsWith('elgm') || v.startsWith('eloqr')) return 'elsass';
  return v.startsWith('bay')
    ? 'bayern'
    : v.startsWith('sax')
      ? 'sachsen'
      : v.startsWith('seg')
        ? 'baden'
        : 'preussen';
}
