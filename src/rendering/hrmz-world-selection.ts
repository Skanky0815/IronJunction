import { Graphics, type Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { smlBounds } from './sml-vehicle';
import { hrmzTrackPose } from './hrmz-track-pair';
import { hrmzCenterOffset } from './hrmz-vehicle';
import { viewAngle, viewElevation } from './modular/assembly';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
const keys = new WeakMap<Container, string>();
export function selectHrmz(
  object: Container,
  v: Vehicle,
  s: GameState,
  selected: boolean,
) {
  const p = hrmzTrackPose(s, v),
    offset = -hrmzCenterOffset(v);
  const key = `${p.angle}/${viewAngle()}/${viewElevation()}`;
  let marker = object.getChildByLabel('hrmz-selection') as Graphics | null;
  if (!marker) {
    marker = new Graphics({ label: 'hrmz-selection' });
    object.addChild(marker);
  }
  if (keys.get(object) !== key) {
    const b = smlBounds(v.length, v.brakeCab, p.angle);
    marker
      .clear()
      .roundRect(b.left, b.top, b.right - b.left, b.bottom - b.top, 0.15)
      .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
    keys.set(object, key);
  }
  marker.position.set(
    p.x - object.x + Math.cos(p.angle) * offset,
    p.y - object.y + Math.sin(p.angle) * offset,
  );
  marker.visible = selected;
}
