import {
  wagonStepAnchor,
  WAGON_PLATFORM_STEP_INSET,
} from './goods-wagon-steps';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { g10BodyX } from './g10-body-layout';
import { wagonFrameEnd } from './goods-wagon-frame';
import { box, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export const G10_ATTACHMENT_LABELS = {
  tailFrontLeft: 'Schluss vorn links',
  tailFrontRight: 'Schluss vorn rechts',
  tailRearLeft: 'Schluss hinten links',
  tailRearRight: 'Schluss hinten rechts',
  shunterFrontLeft: 'Rangierer vorn links · Bühne',
  shunterFrontRight: 'Rangierer vorn rechts',
  shunterRearRight: 'Rangierer hinten rechts',
};
type G10AttachmentAnchors = Record<
  Exclude<keyof typeof G10_ATTACHMENT_LABELS, 'shunterFrontLeft'>,
  Vec3
> & { shunterFrontLeft?: Vec3 };
export function g10AttachmentAnchors(cab: boolean): G10AttachmentAnchors {
  const front = cab ? g10BodyX(4.03) : 4.03;
  return {
    tailFrontLeft: point(front + 0.07, -1.46, 3.46),
    tailFrontRight: point(front + 0.07, 1.46, 3.46),
    tailRearLeft: point(-4.1, -1.46, 3.46),
    tailRearRight: point(-4.1, 1.46, 3.46),
    shunterFrontRight: wagonStepAnchor(
      1,
      wagonFrameEnd(1, cab),
      1,
      cab ? WAGON_PLATFORM_STEP_INSET : undefined,
    ),
    shunterRearRight: wagonStepAnchor(-1, wagonFrameEnd(-1, cab), -1),
    ...(cab
      ? {
          shunterFrontLeft: wagonStepAnchor(
            1,
            wagonFrameEnd(1, cab),
            -1,
            WAGON_PLATFORM_STEP_INSET,
          ),
        }
      : {}),
  };
}
export function g10LampSockets(cab: boolean) {
  const anchors = g10AttachmentAnchors(cab);
  return Object.entries(anchors)
    .filter(([id]) => id.startsWith('tail'))
    .map(([id, p]) =>
      wagonPart(`socket:${id}`, [
        box(p.x - 0.05, p.y - 0.055, p.z - 0.28, 0.1, 0.11, 0.14, 0x414a3b),
        tube(point(p.x, p.y, p.z - 0.18), p, 0.032, 0x5d6655),
        box(p.x - 0.035, p.y - 0.045, p.z - 0.025, 0.07, 0.09, 0.025, 0x333e32),
      ]),
    );
}
