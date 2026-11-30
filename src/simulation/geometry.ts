import type { Cubic, Point, TrackGeometry } from '../shared/types';
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function bezier(points: Cubic, t: number): Point {
  const u = 1 - t;
  return {
    x:
      u * u * u * points[0].x +
      3 * u * u * t * points[1].x +
      3 * u * t * t * points[2].x +
      t * t * t * points[3].x,
    y:
      u * u * u * points[0].y +
      3 * u * u * t * points[1].y +
      3 * u * t * t * points[2].y +
      t * t * t * points[3].y,
  };
}
export function derivative(p: Cubic, t: number): Point {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (p[1].x - p[0].x) +
      6 * u * t * (p[2].x - p[1].x) +
      3 * t * t * (p[3].x - p[2].x),
    y:
      3 * u * u * (p[1].y - p[0].y) +
      6 * u * t * (p[2].y - p[1].y) +
      3 * t * t * (p[3].y - p[2].y),
  };
}
export function curvature(p: Cubic, t: number) {
  const d = derivative(p, t),
    u = 1 - t;
  const dd = {
    x:
      6 * u * (p[2].x - 2 * p[1].x + p[0].x) +
      6 * t * (p[3].x - 2 * p[2].x + p[1].x),
    y:
      6 * u * (p[2].y - 2 * p[1].y + p[0].y) +
      6 * t * (p[3].y - 2 * p[2].y + p[1].y),
  };
  return Math.abs(d.x * dd.y - d.y * dd.x) / Math.pow(Math.hypot(d.x, d.y), 3);
}
export function composite(segments: Cubic[]): TrackGeometry {
  if (!segments.length) throw Error('Leere Gleisgeometrie.');
  const samples: TrackGeometry['samples'] = [{ segment: 0, t: 0, distance: 0 }];
  let length = 0,
    maxCurvature = 0;
  segments.forEach((p, segment) => {
    if (
      p.some((v) => !Number.isFinite(v.x) || !Number.isFinite(v.y)) ||
      distance(p[0], p[3]) < 1e-8
    )
      throw Error('Ungültiges Kurvensegment.');
    if (segment && distance(segments[segment - 1][3], p[0]) > 1e-7)
      throw Error('Unterbrochene Gleisgeometrie.');
    const flatten = (a: number, b: number, depth: number) => {
      const first = bezier(p, a),
        last = bezier(p, b),
        q1 = bezier(p, a + (b - a) / 4),
        mid = bezier(p, (a + b) / 2),
        q3 = bezier(p, a + (3 * (b - a)) / 4);
      const chord = distance(first, last),
        polygon =
          distance(first, q1) +
          distance(q1, mid) +
          distance(mid, q3) +
          distance(q3, last);
      if (depth < 20 && (chord > 2 || polygon - chord > 0.00002)) {
        flatten(a, (a + b) / 2, depth + 1);
        flatten((a + b) / 2, b, depth + 1);
        return;
      }
      length += chord;
      samples.push({ segment, t: b, distance: length });
      for (const t of [a, (a + b) / 2, b])
        maxCurvature = Math.max(maxCurvature, curvature(p, t));
    };
    flatten(0, 1, 0);
  });
  return {
    segments,
    samples,
    length,
    minRadius: maxCurvature > 1e-10 ? 1 / maxCurvature : null,
  };
}
export function geometry(points: Cubic) {
  return composite([points]);
}
export function line(a: Point, b: Point): Cubic {
  return [
    a,
    { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 },
    { x: a.x + (2 * (b.x - a.x)) / 3, y: a.y + (2 * (b.y - a.y)) / 3 },
    b,
  ];
}
export function circularArc(
  center: Point,
  radius: number,
  start: number,
  sweep: number,
): Cubic[] {
  if (
    radius <= 0 ||
    !Number.isFinite(radius) ||
    !Number.isFinite(sweep) ||
    Math.abs(sweep) < 1e-9
  )
    throw Error('Ungültiger Kreisbogen.');
  const result: Cubic[] = [];
  const count = Math.ceil(Math.abs(sweep) / (Math.PI / 4)),
    delta = sweep / count;
  for (let i = 0; i < count; i++) {
    const a = start + i * delta,
      b = a + delta,
      k = (4 / 3) * Math.tan(delta / 4);
    const p = {
        x: center.x + radius * Math.cos(a),
        y: center.y + radius * Math.sin(a),
      },
      q = {
        x: center.x + radius * Math.cos(b),
        y: center.y + radius * Math.sin(b),
      };
    result.push([
      p,
      { x: p.x - k * radius * Math.sin(a), y: p.y + k * radius * Math.cos(a) },
      { x: q.x + k * radius * Math.sin(b), y: q.y - k * radius * Math.cos(b) },
      q,
    ]);
  }
  return result;
}
// Two equal, opposite circular arcs join parallel tangents. Rotation is supported
// so the same construction can later serve non-horizontal yards.
export function parallelOffset(
  start: Point,
  heading: number,
  run: number,
  offset: number,
): Cubic[] {
  if (Math.abs(offset) < 1e-9)
    return [
      line(start, {
        x: start.x + run * Math.cos(heading),
        y: start.y + run * Math.sin(heading),
      }),
    ];
  if (run <= 0) throw Error('Bogenlänge muss positiv sein.');
  const sign = Math.sign(offset),
    radius = (run * run + offset * offset) / (4 * Math.abs(offset)),
    theta = 2 * Math.atan(Math.abs(offset) / run);
  const center = {
    x: start.x - Math.sin(heading) * sign * radius,
    y: start.y + Math.cos(heading) * sign * radius,
  };
  const first = circularArc(
    center,
    radius,
    heading - (sign * Math.PI) / 2,
    sign * theta,
  );
  first[0][0] = { ...start };
  const joint = first.at(-1)![3],
    tangent = heading + sign * theta;
  const secondCenter = {
    x: joint.x + Math.sin(tangent) * sign * radius,
    y: joint.y - Math.cos(tangent) * sign * radius,
  };
  const second = circularArc(
    secondCenter,
    radius,
    tangent + (sign * Math.PI) / 2,
    -sign * theta,
  );
  second[0][0] = joint;
  second.at(-1)![3] = {
    x: start.x + run * Math.cos(heading) - offset * Math.sin(heading),
    y: start.y + run * Math.sin(heading) + offset * Math.cos(heading),
  };
  return [...first, ...second];
}
export function sample(
  g: TrackGeometry,
  distance: number,
): Point & { angle: number } {
  const d = Math.max(0, Math.min(g.length, distance));
  let lo = 0,
    hi = g.samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (g.samples[mid].distance < d) lo = mid;
    else hi = mid;
  }
  const a = g.samples[lo],
    b = g.samples[hi],
    t0 = a.segment === b.segment ? a.t : 0;
  const t =
      t0 + ((b.t - t0) * (d - a.distance)) / (b.distance - a.distance || 1),
    p = g.segments[b.segment],
    q = bezier(p, t),
    v = derivative(p, t);
  return { ...q, angle: Math.atan2(v.y, v.x) };
}
export function offsetSample(g: TrackGeometry, d: number, offset: number) {
  const p = sample(g, d);
  return {
    ...p,
    x: p.x - Math.sin(p.angle) * offset,
    y: p.y + Math.cos(p.angle) * offset,
  };
}
export function nearest(
  g: TrackGeometry,
  p: Point,
): { distance: number; separation: number } {
  let best = Infinity,
    at = 0;
  for (let i = 1; i < g.samples.length; i++) {
    const a = g.samples[i - 1],
      b = g.samples[i],
      q = bezier(g.segments[a.segment], a.t),
      r = bezier(g.segments[b.segment], b.t),
      dx = r.x - q.x,
      dy = r.y - q.y;
    const t = Math.max(
        0,
        Math.min(
          1,
          ((p.x - q.x) * dx + (p.y - q.y) * dy) / (dx * dx + dy * dy || 1),
        ),
      ),
      separation = Math.hypot(p.x - q.x - t * dx, p.y - q.y - t * dy);
    if (separation < best) {
      best = separation;
      at = a.distance + t * (b.distance - a.distance);
    }
  }
  let low = Math.max(0, at - 2),
    high = Math.min(g.length, at + 2);
  for (let i = 0; i < 24; i++) {
    const a = low + (high - low) / 3,
      b = high - (high - low) / 3;
    if (distance(p, sample(g, a)) < distance(p, sample(g, b))) high = b;
    else low = a;
  }
  at = (low + high) / 2;
  return { distance: at, separation: distance(p, sample(g, at)) };
}
