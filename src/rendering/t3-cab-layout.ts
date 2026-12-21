import type { CabLayout, Project, Target } from './cab-layout';
import { T3, T3_CAB } from './t3-spec';
import { lever } from './cab-levers';
import {
  regulatorMount,
  drainMount,
  trainValve,
  locoValve,
  wheel,
} from './t3-cab-fittings';
import {
  drainPath,
  regulatorPath,
  drainAngle,
  regulatorAngle,
  valveAngle,
  wheelAngle,
  wheelTravel,
} from './t3-cab-levers';

function valve(
  project: Project,
  kind: 'brake' | 'locoBrake',
  value: number,
): Target {
  const { x, y, z } = kind === 'brake' ? trainValve : locoValve;
  const a = valveAngle(value);
  const at = (d: number, h: number) =>
    project(x - d * Math.cos(a), y - d * Math.sin(a), z + h);
  return {
    kind,
    path: [at(0, 0.01), at(0.105, 0.01), at(0.128, 0.045), at(0.255, 0.045)],
    radius: 13,
  };
}
function wheelTarget(project: Project, value: number) {
  const { x, y, z, r } = wheel,
    hub = project(x, y, z),
    a = wheelAngle(value) + 0.24;
  const handle = (d: number) =>
    project(x - d, y + r * Math.cos(a), z + r * Math.sin(a));
  const edge = project(x, y + r, z);
  const radius = Math.hypot(edge.x - hub.x, edge.y - hub.y);
  return {
    hub,
    radius,
    handle: [handle(0), handle(0.172)] as const,
    travel: wheelTravel,
  };
}
const front = T3_CAB.front + T3.center;
export const t3Layout: CabLayout = {
  center: T3.center,
  eyes: {
    panel: { offset: front - 1.84, y: 0.62, z: 2.79, yaw: -0.32, pitch: 0.34 },
    side: {
      offset: (T3_CAB.doorRear + T3_CAB.doorFront) / 2,
      y: 1.63,
      z: 2.91,
      yaw: 0,
      pitch: 0.21,
    },
    window: { offset: front - 0.57, y: 0.79, z: 2.91, yaw: 0, pitch: 0.1 },
    rear: {
      offset: front - 0.57,
      y: 0.3,
      z: 2.72,
      yaw: Math.PI + 0.19,
      pitch: 0.09,
    },
    firebox: {
      offset: front - 1.61,
      y: -0.81,
      z: 1.86,
      yaw: 0.51,
      pitch: -0.164,
    },
  },
  controls(project, cab) {
    return {
      wheel: wheelTarget(project, cab.direction),
      targets: [
        valve(project, 'brake', cab.brake),
        valve(project, 'locoBrake', cab.locoBrake),
        lever(
          project,
          'throttle',
          regulatorMount,
          regulatorPath,
          regulatorAngle(cab.throttle),
        ),
        lever(
          project,
          'drains',
          drainMount,
          drainPath,
          drainAngle(cab.drainsOpen),
        ),
      ],
    };
  },
};
