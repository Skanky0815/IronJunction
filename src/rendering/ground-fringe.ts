import { Graphics } from 'pixi.js';
export type GroundRect = { x: number; y: number; w: number; h: number };
type GroundKind = 'building' | 'coal' | 'water';
const random = (i: number) =>
  ((Math.imul(i + 17, 374761393) ^ Math.imul(i + 43, 1274126177)) >>> 0) /
  4294967296;

function boundary(r: GroundRect, margin: number) {
  const points: number[] = [];
  const corners = [
    [r.x, r.y],
    [r.x + r.w, r.y],
    [r.x + r.w, r.y + r.h],
    [r.x, r.y + r.h],
  ];
  for (let side = 0; side < 4; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(3, Math.ceil(length / 0.55));
    for (let i = 0; i < count; i++) {
      const t = i / count,
        jitter = margin * (0.6 + random(i + side * 97) * 0.4);
      points.push(
        a[0] +
          (b[0] - a[0]) * t +
          (side === 1 ? jitter : side === 3 ? -jitter : 0),
        a[1] +
          (b[1] - a[1]) * t +
          (side === 0 ? -jitter : side === 2 ? jitter : 0),
      );
    }
  }
  return points;
}

export function drawGroundFringe(g: Graphics, r: GroundRect, kind: GroundKind) {
  const sand = kind === 'coal' ? 0xaaa18b : 0xbdb394;
  g.poly(boundary(r, 0.8)).fill({ color: sand, alpha: 0.12 });
  g.poly(boundary(r, 0.45)).fill({ color: sand, alpha: 0.2 });
  const count = Math.ceil((r.w + r.h) * 8);
  for (let i = 0; i < count; i++) {
    const horizontal = i % 2 === 0,
      near = i % 4 < 2;
    const x = horizontal
      ? r.x + random(i) * r.w
      : r.x + (near ? -0.25 : r.w + 0.25);
    const y = horizontal
      ? r.y + (near ? -0.25 : r.h + 0.25)
      : r.y + random(i + 9) * r.h;
    const size = 0.025 + random(i + 3) * 0.07;
    g.ellipse(x, y, size * 1.6, size).fill({
      color: i % 3 ? sand : 0x727666,
      alpha: 0.22 + random(i + 5) * 0.2,
    });
    if (i % 13 === 0 && kind !== 'coal')
      g.moveTo(x - 0.07, y)
        .lineTo(x, y - 0.17)
        .lineTo(x + 0.04, y)
        .stroke({ color: 0x788466, width: 0.025, alpha: 0.6 });
  }
}

export function coalGround(angle: number) {
  const g = new Graphics();
  for (const r of [
    { x: -8.3, y: -6.8, w: 7.6, h: 6.2 },
    { x: -0.9, y: -5.1, w: 3.8, h: 1.8 },
    { x: -0.7, y: -0.7, w: 1.4, h: 1.4 },
  ])
    drawGroundFringe(g, r, 'coal');
  g.rotation = angle;
  return g;
}

export function waterGround() {
  const g = new Graphics();
  drawGroundFringe(g, { x: -0.7, y: -0.7, w: 1.4, h: 1.4 }, 'water');
  return g;
}
