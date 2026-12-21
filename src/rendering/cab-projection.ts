import { CAB_FAR } from './three/cab-detail';
import type { CabLook } from './world-view-types';
import { RAIL_LEVEL } from './track-style';
import type { CabLayout } from './cab-layout';
type Seat = CabLook['seat'];
function eye(
  layout: CabLayout,
  { side, seat }: Pick<CabLook, 'side' | 'seat'>,
) {
  return layout.eyes[side ? 'side' : (seat ?? 'panel')];
}

const focalLength = ({ side, seat, fov }: CabLook) =>
  1 / Math.tan(fov ? fov / 2 : !side && !seat ? 0.585 : 0.52);
export function cabHorizon(look: CabLook) {
  return (1 - focalLength(look) * Math.tan(look.pitch)) * 50;
}
type Pose = { x: number; y: number; angle: number };
function projectionRow(layout: CabLayout, p: Pose, look: CabLook) {
  const a = p.angle;
  const { offset, y: across, z: height } = eye(layout, look);
  const lateral = look.side ? across * look.side : across;
  const x = p.x + offset * Math.cos(a) - lateral * Math.sin(a);
  const y = p.y + offset * Math.sin(a) + lateral * Math.cos(a);
  const z = RAIL_LEVEL + height;
  return (i: number, j: number, h: number, b = 0) => [
    i,
    j,
    h,
    b - i * x - j * y - h * z,
  ];
}
export function cabProjection(
  layout: CabLayout,
  p: Pose,
  look: CabLook,
  aspect: number,
) {
  const yaw = p.angle + look.yaw,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  const row = projectionRow(layout, p, look);
  const pitch = look.pitch;
  const f = focalLength(look),
    k = f / aspect;
  const d = Math.sin(pitch),
    u = Math.cos(pitch);
  const near = 0.08,
    far = CAB_FAR,
    depth = (far + near) / (far - near);
  return [
    ...row(-s * k, c * k, 0),
    ...row(c * d * f, s * d * f, u * f),
    ...row(
      c * u * depth,
      s * u * depth,
      -d * depth,
      (-2 * near * far) / (far - near),
    ),
    ...row(c * u, s * u, -d),
  ];
}

export function cabPosition(
  layout: CabLayout,
  side: CabLook['side'],
  seat?: Seat,
): CabLook {
  const { yaw, pitch, fov } = eye(layout, { side, seat });
  const look: CabLook = { side, yaw, pitch };
  if (seat && !side) look.seat = seat;
  if (fov) look.fov = fov;
  return look;
}
export function cabProjector(
  layout: CabLayout,
  look: CabLook,
  { width, height }: { width: number; height: number },
) {
  const m = cabProjection(
    layout,
    { x: 0, y: 0, angle: 0 },
    look,
    width / height,
  );
  return (x: number, y: number, z: number) => {
    const row = (i: number) =>
      m[i] * (x + layout.center) +
      m[i + 1] * y +
      m[i + 2] * (z + RAIL_LEVEL) +
      m[i + 3];
    const w = row(12);
    return w < 0.08
      ? { x: NaN, y: NaN }
      : {
          x: ((1 + row(0) / w) * width) / 2,
          y: ((1 - row(4) / w) * height) / 2,
        };
  };
}
