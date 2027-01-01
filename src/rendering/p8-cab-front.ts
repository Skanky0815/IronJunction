import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { P8 } from './p8-spec';
import { CAB_INSIDE, paintedInside } from './cab-interior';

export const CAB_GLASS_ALPHA = 0.18;

export type CabFrontStyle = {
  boilerRadius: number;
  bottom: number;
  green: number;
  greenLight: number;
  glass: number;
};

export function p8CabFront() {
  return archedCabFront({ ...P8, bottom: 1.23 });
}

export function archedCabFront(style: CabFrontStyle) {
  const f = frame(style),
    { green, bottom } = style;
  return [
    ...paintedInside(
      [
        box(-0.25, -1.3, bottom, 0.07, 2.6, 2.5 - bottom, green),
        box(-0.25, -1.3, 3.27, 0.07, 2.6, 0.25, green),
        box(-0.25, -f.inner, 2.5, 0.07, f.inner * 2, 0.77, green),
        ...[-1, 1].map((s) =>
          box(-0.25, s > 0 ? 1.12 : -1.3, 2.5, 0.07, 0.18, 0.77, green),
        ),
      ],
      'xMin',
    ),
    ...[-1, 1].flatMap((s) => window(f, style, s * f.center)),
  ];
}

type Frame = ReturnType<typeof frame>;
function frame({ boilerRadius }: CabFrontStyle) {
  const inner = boilerRadius + 0.025,
    outer = 1.12,
    halfWidth = (outer - inner) / 2;
  return {
    inner,
    center: (inner + outer) / 2,
    halfWidth,
    corner: halfWidth - 0.1,
  };
}

function arc(f: Frame, y: number, from: number, x = -0.175) {
  return Array.from({ length: 9 }, (_, i) => {
    const a = from + (i * Math.PI) / 16;
    const s = from === 0 ? 1 : -1;
    return point(
      x,
      y + s * f.corner + 0.1 * Math.cos(a),
      3.11 + 0.16 * Math.sin(a),
    );
  });
}

function profile(f: Frame, y: number) {
  return [
    point(-0.175, y - f.halfWidth, 2.5),
    point(-0.175, y + f.halfWidth, 2.5),
    ...arc(f, y, 0),
    ...arc(f, y, Math.PI / 2),
  ];
}

function window(f: Frame, style: CabFrontStyle, y: number) {
  const points = profile(f, y);
  return [
    { ...surface(points, style.glass), alpha: CAB_GLASS_ALPHA },
    ...points.map((p, i) =>
      tube(p, points[(i + 1) % points.length], 0.019, style.greenLight),
    ),
    ...corners(f, y, style.green),
    ...sunshade(f, y, style.green),
  ];
}

function corners(f: Frame, y: number, green: number) {
  return [
    [-0.18, green],
    [-0.245, CAB_INSIDE],
  ].flatMap(([x, color]) =>
    [-1, 1].flatMap((s) =>
      Array.from({ length: 8 }, (_, i) => {
        const edge = (angle: number) =>
          point(
            x,
            y + s * (f.corner + 0.1 * Math.cos(angle)),
            3.11 + 0.16 * Math.sin(angle),
          );
        const p = edge((i * Math.PI) / 16),
          q = edge(((i + 1) * Math.PI) / 16);
        const face = [p, q];
        if (i < 7) face.push(point(q.x, q.y, 3.27));
        face.push(point(p.x, p.y, 3.27));
        return surface((x === -0.18) === s > 0 ? face.reverse() : face, color);
      }),
    ),
  );
}

function sunshade(f: Frame, y: number, green: number) {
  const rim = [
    point(-0.17, y + f.halfWidth + 0.02, 2.85),
    ...profile(f, y)
      .slice(2)
      .map((p) => point(-0.17, p.y, p.z + 0.025)),
    point(-0.17, y - f.halfWidth - 0.02, 2.85),
  ];
  const lip = rim.map((p) =>
    point(
      p.x + 0.035 + 0.28 * Math.max(0, (p.z - 2.85) / 0.445),
      p.y,
      p.z - 0.035,
    ),
  );
  return rim
    .slice(1)
    .flatMap((p, i) => [
      surface([rim[i], p, lip[i + 1], lip[i]], green),
      tube(lip[i], lip[i + 1], 0.014, green),
    ]);
}
