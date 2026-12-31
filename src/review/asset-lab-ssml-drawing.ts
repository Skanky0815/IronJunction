import { saxSsmlStyle } from '../shared/ssml-geometry';
import { Container } from '../rendering/scene';
import { createSsml, updateSsmlDrawing } from '../rendering/ssml-drawing';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { ssmlPreviewMotion } from './asset-lab-ssml-preview';
import type { SsmlLoad } from '../rendering/ssml-spec';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function ssmlView(a: LabAsset) {
  const entry = definition(a.kind),
    mode = entry.object!.variant;
  const vehicle = entry.vehicle?.();
  return {
    mode,
    saxonNumber: vehicle ? saxSsmlStyle(vehicle.model) : undefined,
    detail: mode.startsWith('bogie'),
    side: ['side', 'opposite', 'front', 'rear', 'bogieSide'].includes(mode),
    load: ([
      'rails',
      'profiles',
      'machines',
      'vehicles',
      'boards',
      'boards-low',
    ].includes(mode)
      ? mode
      : 'empty') as SsmlLoad,
  };
}
export function drawLabSsml(view: LabView, a: LabAsset, state: LabState) {
  const motion = ssmlPreviewMotion(a, state);
  if (!restoreNature(view, a)) {
    const p = ssmlView(a),
      car = new Container();
    car.position.set(a.x, a.y);
    car.addChild(
      comparisonTrack(
        a.angle,
        p.side,
        p.detail ? 1.8 : ['front', 'rear'].includes(p.mode) ? 1.9 : 9.3,
      ),
      createSsml(
        p.load,
        { ...view.coalMaterials, ...view.platformMaterials },
        a.angle,
        p.side,
        motion,
        p.detail,
        false,
        p.saxonNumber ? 'sachsen' : 'preussen',
        p.saxonNumber,
      ),
    );
    view.cars.addChild(car);
    view.hits.set(a.id, car);
    retainNature(view, a, car);
  }
  updateSsmlDrawing(view.hits.get(a.id)!.children[1] as Container, motion);
}
