import type { CabLayout, Project } from './cab-layout';
import type { Vec3 } from './modular/assembly';
import { regulatorAngle, drainAngle, lever } from './cab-levers';
export type TankControls = {
  wheel: Vec3 & { r: number };
  travel: number;
  wheelAngle: (v: number) => number;
  valveAngle: (v: number) => number;
  regulator: Vec3;
  drains: Vec3;
  trainValve: Vec3;
  locoValve: Vec3;
  brakePath: Vec3[];
  regulatorPath: Vec3[];
  drainPath: Vec3[];
};
function steering(
  project: Project,
  value: number,
  { wheel, travel, wheelAngle }: TankControls,
) {
  const { x, y, z, r } = wheel,
    a = wheelAngle(value),
    hub = project(x, y, z),
    edge = project(x, y + r, z);
  const handle = (d: number) =>
    project(x - d, y + r * Math.cos(a), z + r * Math.sin(a));
  return {
    hub,
    radius: Math.hypot(edge.x - hub.x, edge.y - hub.y),
    handle: [handle(0), handle(0.143)] as const,
    travel,
  };
}
export function controlsFor(parts: TankControls): CabLayout['controls'] {
  const { regulator, regulatorPath, trainValve, locoValve } = parts;
  const { brakePath, drains, drainPath, valveAngle } = parts;
  return (project, v) => ({
    wheel: steering(project, v.direction, parts),
    targets: [
      lever(
        project,
        'throttle',
        regulator,
        regulatorPath,
        regulatorAngle(v.throttle),
      ),
      lever(project, 'brake', trainValve, brakePath, valveAngle(v.brake)),
      lever(
        project,
        'locoBrake',
        locoValve,
        brakePath,
        valveAngle(v.locoBrake),
      ),
      lever(project, 'drains', drains, drainPath, drainAngle(v.drainsOpen)),
    ],
  });
}
