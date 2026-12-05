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
import { CC } from './cc-spec';
import type { CcVariant } from './cc-spec';

const cached = new Map<CcVariant, Part[]>();
export function ccParts(variant: CcVariant) {
  let parts = cached.get(variant);
  if (!parts) {
    parts = [
      { id: 'cc', origin: point(), shapes: [], anchors: anchors() },
      ...ccChassis(variant),
      ...ccBody(variant),
      ...ccInterior(variant),
      ...ccTailHolders(),
      ...ends(),
      ccRearAccess(),
      ...ccRoofs(variant),
      ...ccBogie('rear', -CC.pivot),
      ...ccBogie('front', CC.pivot),
    ];
    cached.set(variant, parts);
  }
  return parts;
}
function ends() {
  return [
    ...coachEnds('c3').filter((p) => p.id !== 'coach:rear-access'),
    ...coachRoofs('c3').filter((p) => p.id === 'coach:brake-cab-roof'),
  ].map((p) => {
    const rear = p.id.includes('rear');
    return {
      ...p,
      id: p.id.replace('coach:', 'cc:'),
      parent: 'cc',
      origin: point(
        p.origin.x + (rear ? -CC.cabShift : CC.cabShift),
        p.origin.y,
        p.origin.z,
      ),
    };
  });
}
function anchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => [
      ['coupling:' + end, point(end * (CC.length / 2 - 0.2), 0, 1.03)],
      ['couplingTrigger:' + end, point((end * CC.length) / 2, 0, 1.03)],
      ...[-1, 1].flatMap((side) => [
        [
          'buffer:' + end + ':' + side,
          point((end * CC.length) / 2, side * 0.875, 1.04),
        ],
        ['tail:' + end + ':' + side, ccTailMount(end, side)],
        ['shunter:' + end + ':' + side, point(end * 7.9, side * 1.55, 0.945)],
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
