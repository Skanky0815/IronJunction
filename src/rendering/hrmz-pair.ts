import { point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedBay339 } from './bay339';
import { placedHrmz } from './hrmz-model';
import { hrmzLongLogs, logInset } from './hrmz-cargo';
import { HRMZ as H } from './hrmz-spec';
import type { HrmzPose } from './hrmz-spec';
export function hrmzPairPoses(
  bend = 0,
  cab = false,
  length = H.length,
): HrmzPose[] {
  const spacing = length * Math.cos(bend);
  return [-1, 1].map((e) => ({
    x: (e * spacing) / 2,
    y: 0,
    angle: e * bend + (cab && e < 0 ? Math.PI : 0),
    cab: cab && e < 0,
  }));
}
export function placedHrmzPair(
  poses: HrmzPose[],
  loaded = true,
  angle = 0,
  bay = false,
): PlacedPart[] {
  const [a, b] = poses,
    yaw = Math.atan2(b.y - a.y, b.x - a.x);
  const wagons = wagonParts(poses, yaw, loaded, bay);
  const inset = logInset(
    poses.some((p) => !!p.cab),
    bay,
  );
  const cargo = loaded
    ? hrmzLongLogs(inset, 1, bay).map((p) => ({
        ...p,
        position: point((a.x + b.x) / 2, (a.y + b.y) / 2),
        angle: yaw,
      }))
    : [];
  return [...wagons, ...cargo].map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function wagonParts(
  poses: HrmzPose[],
  yaw: number,
  loaded: boolean,
  bay: boolean,
) {
  return poses.flatMap((p, i) =>
    (bay
      ? placedBay339(loaded, yaw - p.angle, p.angle, p.cab)
      : placedHrmz(p.angle, yaw - p.angle, loaded, p.cab)
    ).map((part) => ({
      ...part,
      id: `pair:${i}:${part.id}`,
      base: part.id,
      parent: part.parent && `pair:${i}:${part.parent}`,
      position: point(
        part.position.x + p.x,
        part.position.y + p.y,
        part.position.z,
      ),
    })),
  );
}
