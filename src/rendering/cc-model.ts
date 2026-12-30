import { saxFixedAxle, saxTwoEnds } from './sax-two-axle';
import { saxTwo, saxonCc, shortBogieCc } from './cc-spec';
import { saxonFinish } from './sax-c4';
import { coachLadderStand } from './compartment-coach-access';
import { wagonStepAnchor } from './goods-wagon-steps';
import { ccRearAccess } from './cc-rear-access';
import { ccTailMount, ccTailHolders } from './cc-attachments';
import { ccInterior } from './cc-interior';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { coachEnds } from './compartment-coach-ends';
import { coachRoofs } from './compartment-coach-roof';
import { ccBody } from './cc-body';
import { ccRoofs } from './cc-roof';
import { ccChassis } from './cc-chassis';
import { ccBogie } from './cc-bogie';
import { ccColor, ccDimensions, CC_VARIANTS } from './cc-spec';
import type { CcVariant } from './cc-spec';

const cached = new Map<CcVariant, Part[]>();
export function ccParts(variant: CcVariant) {
  const spec = ccDimensions(variant);
  let parts = cached.get(variant);
  if (!parts) {
    parts = [
      { id: 'cc', origin: point(), shapes: [], anchors: anchors(variant) },
      ...ccChassis(variant),
      ...ccBody(variant),
      ...ccInterior(variant),
      ...ccTailHolders(variant),
      ...ends(variant),
      ccRearAccess(variant),
      ...ccRoofs(variant),
      ...['rear', 'front'].flatMap((name, i) => {
        const x = i ? spec.pivot : -spec.pivot;
        return saxTwo(variant)
          ? saxFixedAxle(name, x)
          : ccBogie(name, x, 'cc', spec.axleBase, shortBogieCc(variant));
      }),
    ];
    if (saxonCc(variant)) parts = saxonFinish(parts, saxTwo(variant));
    cached.set(variant, parts);
  }
  return parts;
}
function ends(variant: CcVariant) {
  const spec = ccDimensions(variant);
  if (saxTwo(variant)) return saxTwoEnds(spec.halfBody);
  return [
    ...coachEnds(
      variant === 'ab4' ? 'b3' : 'c3',
      saxonCc(variant)
        ? undefined
        : ccColor(CC_VARIANTS[variant].classes.at(-1)!),
    ).filter((p) => p.id !== 'coach:rear-access'),
    ...coachRoofs('c3').filter((p) => p.id === 'coach:brake-cab-roof'),
  ].map((p) => {
    const rear = p.id.includes('rear');
    return {
      ...p,
      id: p.id.replace('coach:', 'cc:'),
      parent: 'cc',
      origin: point(
        p.origin.x + (rear ? -spec.cabShift : spec.cabShift),
        p.origin.y,
        p.origin.z,
      ),
    };
  });
}
function anchors(variant: CcVariant) {
  const spec = ccDimensions(variant);
  const stand = (end: number, side = end) =>
    end > 0 && !saxTwo(variant)
      ? coachLadderStand(spec.cabShift, side)
      : wagonStepAnchor(end, end * (spec.length / 2 - 0.65), side);
  return Object.fromEntries(
    [-1, 1].flatMap((end) => [
      ['coupling:' + end, point(end * (spec.length / 2 - 0.2), 0, 1.03)],
      ['couplingTrigger:' + end, point((end * spec.length) / 2, 0, 1.03)],
      [`shunter:${end}`, stand(end)],
      ...[-1, 1].flatMap((side) => [
        [
          'buffer:' + end + ':' + side,
          point((end * spec.length) / 2, side * 0.875, 1.04),
        ],
        ['tail:' + end + ':' + side, ccTailMount(end, side, variant)],
        ['shunter:' + end + ':' + side, stand(end, side)],
      ]),
    ]),
  );
}
export function placedCcParts(
  variant: CcVariant,
  angle = 0,
  drives: Record<string, number> = {},
) {
  return placeAssembly({ id: 'cc', parts: ccParts(variant) }, drives).map(
    (p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }),
  );
}
