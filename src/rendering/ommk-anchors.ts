import { a10StepInset } from '../shared/saxon-a10';
import { point, type Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import { wagonStepAnchor } from './goods-wagon-steps';
import { OMMK, ommkPart, ommkSpec, type OmmkVariant } from './ommk-spec';
export function ommkAnchors(v: OmmkVariant): Record<string, Vec3> {
  const spec = ommkSpec(v);
  return Object.fromEntries(
    [-1, 1].flatMap((e) => {
      const x = e < 0 ? spec.start : spec.end,
        name = e < 0 ? 'rear' : 'front';
      return [
        [`coupling:${name}`, point(x + e * 0.45, 0, 1.04)],
        [`couplingTrigger:${name}`, point(x + e * 0.65, 0, 1.04)],
        [`tail:round:${name}`, point(x + e * 0.53, -e * 0.875, 1.1)],
        [
          `shunter:${name}:right`,
          spec.cab && e > 0
            ? point(
                spec.end - a10StepInset,
                1.3,
                OMMK.cabStep + OMMK.cabStepThickness,
              )
            : wagonStepAnchor(e, x, e),
        ],
        ...[-1, 1].flatMap((s) => [
          [`buffer:${name}:${s}`, point(x + e * 0.65, s * 0.875, 1.04)],
          [`tail:upper:${name}:${s}`, upperAnchor(spec, e, s)],
          [`wheel:${e}:${s}`, point(e * 2.25, s * 0.7175, 0)],
        ]),
      ];
    }),
  );
}
export function ommkLampSockets(v: OmmkVariant) {
  const anchors = ommkAnchors(v);
  return ommkPart(
    'lamp-sockets',
    Object.entries(anchors)
      .filter(([id]) => id.startsWith('tail:upper:'))
      .flatMap(([, p]) => [
        box(p.x - 0.035, p.y - 0.035, p.z - 0.14, 0.07, 0.07, 0.14, 0x45473c),
        box(p.x - 0.07, p.y - 0.06, p.z - 0.025, 0.14, 0.12, 0.025, 0x55574a),
      ]),
  );
}

function upperAnchor(spec: ReturnType<typeof ommkSpec>, e: number, s: number) {
  return point(e < 0 ? spec.start : spec.bodyEnd, s * 1.23, spec.top + 0.075);
}
