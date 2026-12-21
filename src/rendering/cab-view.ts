import { activeProfile } from '../shared/cab-profile';
import { cabLayouts } from './cab-layout';
import { setCabCards } from './gpu/card-levels';
import type { GameState } from '../shared/types';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';
import { renderVehiclePoses } from './render-vehicle-poses';
import { cabProjection } from './cab-projection';
export { cabProjection, cabHorizon } from './cab-projection';

function driverPose(state: GameState, id: string) {
  return renderVehiclePoses(state).find((p) => p.id === id);
}
export function updateCabView(
  ctx: WorldContext,
  camera: Camera,
  state: GameState,
) {
  const look = ctx.props.current.cabLook;
  if (!look && !camera.cab) return false;
  const cab = look && state.consists.find((c) => c.cab)?.cab;
  const pose = cab && driverPose(state, cab.locomotiveId);
  const previous = camera.cab;
  const next =
    pose && look && cab
      ? cabProjection(
          cabLayouts[activeProfile(state, cab).id],
          pose,
          look,
          ctx.element.clientWidth / ctx.element.clientHeight,
        )
      : undefined;
  camera.cabOrigin = pose || undefined;
  if (
    previous === next ||
    (previous && next?.every((v, i) => previous[i] === v))
  )
    return false;
  camera.cab = next;
  ctx.app.renderer.setCabProjection(next);
  if (!!previous !== !!next) setCabCards(!!next, camera.view.elevation);
  return true;
}
