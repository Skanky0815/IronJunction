import { localParcels } from './bay-post-fittings';
import { postAnchors } from './local-post-anchors';
import * as mixed from './bay-mixed';
import { placedNwl } from './bay-nwl';
import { isGci } from '../shared/el-gci';
import { summerCar } from '../shared/saxon-summer';
import { centerPanel, summerWall, summerPaint } from './saxon-summer';
import { wagonEndStep } from './goods-wagon-steps';
import { postParts, postMarks } from './old-post';
import { oldBody, oldCabHalfWidth } from './oldenburg-coaches';
import { pwiRoof, pwiSupport, pwiRear, pwiBody } from './pr-pwi';
import { packPostBody } from './pr-packpost';
import { compartmentBody, compartmentAnchors } from './pr-compartment';
import { isPrLocal, enclosedEnd, prCompartment } from '../shared/pr-local';
import { entryGate, platform } from './local-platform';
import { axleBrakeParts, brakeLinkage } from './local-brake-gear';
import { cap, roofStrips, roofZ, roofPaint } from './local-roof-cap';
import { endDoorway, hingedEndDoor } from './hinged-end-door';
import {
  pocketCar,
  pocketCenter,
  pocketEndDoor,
  pocketOpening,
} from './pocket-end-door';
import * as baggage from './swabian-baggage';
import * as gear from './swabian-bogies';
import { serviceDoor } from './local-service-door';
import { localDeck } from '../shared/shunter-platforms';
import {
  placeAssembly,
  point as p,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { coachSpokeColor } from './express-coach-bogies';
import { wagonRunningGear } from './goods-wagon-running-gear';
import {
  screwCouplingPart,
  COUPLING_PIN_Z,
  COUPLING_PIVOT_INSET,
} from './screw-coupling-model';
import {
  BRAKEMAN_STAND,
  BRAKEMAN_EYE,
  BRAKEMAN_CONTROL,
} from './brake-cab-interior';
import { localLining, paneHalf, windowSill } from './bay-local-lining';
import { bayGreen as green } from './bay-express';
import {
  endWallWithOpening,
  sideWallWithOpening,
  glazed,
  WAGON_GLASS,
} from './wagon-glass';
import { localInterior, localSeats } from './bay-local-interior';
import { swabianWall, swabianPaint } from './swabian-local';
import {
  localModels as localCars,
  american,
  hingedLocal,
  localBase,
  platformBody,
  type LocalKey,
} from '../shared/bay-local-spec';
export { localCars, type LocalKey };

const ends = [-1, 1],
  black = 0x202322,
  iron = 0x393e3b,
  gold = 0xe5bd66,
  wood = 0x855634;
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  shapes,
  origin,
});
function chassis(beam: number, base: number, four: boolean, rail = black) {
  return part('frame', [
    box(-beam, -1.32, 1.13, beam * 2, 2.64, 0.075, black),
    ...ends.map((s) =>
      box(-beam, s * 0.99 - 0.075, 0.92, beam * 2, 0.15, 0.23, rail),
    ),
    ...[-base / 2, 0, base / 2].map((x) =>
      box(x - 0.07, -1.29, 0.94, 0.14, 2.58, 0.18, iron),
    ),
    ...brakeLinkage(base, four),
    tube(p(-0.69, -0.45, 0.75), p(0.55, -0.45, 0.75), 0.18, black),
    box(-0.57, 0.51, 0.56, 1.14, 0.42, 0.36, black),
    ...ends.map((s) =>
      box(s * 0.46 - 0.018, 0.49, 0.55, 0.036, 0.46, 0.39, iron),
    ),
  ]);
}
function localGear(base: number, phase: number) {
  const running = wagonRunningGear(base, false, phase).map((q) => {
    const id = q.id.slice(4);
    const shapes = id.startsWith('wheel-spokes:')
      ? q.shapes.map((shape) => ({ ...shape, color: coachSpokeColor }))
      : gear.dark(q.shapes);
    return part(id, shapes, q.origin);
  });
  return running.concat(axleBrakeParts(base));
}
function frame(beam: number, phase: number, base = 5, v?: LocalKey) {
  const four = v !== undefined && american(v);
  return [
    chassis(beam, base, four, v === 'badCid87' ? green : black),
    ...(four ? gear.americanGear(v) : localGear(base, phase)),
    ...ends.flatMap((e) => [
      part('beam:' + e, gear.dark(endFittings(e, false, false)), p(e * beam)),
      {
        ...part(
          'hook:' + e,
          screwCouplingPart('hang').shapes,
          p(e * (beam + 0.65 - COUPLING_PIVOT_INSET)),
        ),
        yaw: e === 1 ? 0 : Math.PI,
      },
    ]),
  ];
}
function platformBrake(beam: number): Part {
  const x = beam - 0.23,
    y = -0.88;
  const grip = p(x - 0.18, y, 2.52);
  return {
    ...part('hand-brake', [
      box(x - 0.091, y - 0.09, 1.205, 0.182, 0.18, 0.072, iron),
      tube(p(x, y, 1.24), p(x, y, 2.43), 0.031, black),
      tube(p(x, y, 1.28), p(x, y, 1.54), 0.057, iron),
      box(x - 0.053, y - 0.048, 1.99, 0.25, 0.096, 0.06, iron),
      tube(p(x, y, 2.33), p(x, y, 2.445), 0.057, iron),
      tube(p(x - 0.18, y, 2.43), p(x + 0.113, y, 2.43), 0.024, black),
      tube(p(x - 0.18, y, 2.43), p(x - 0.18, y, 2.6), 0.028, wood),
    ]),
    anchors: {
      [BRAKEMAN_STAND]: p(x - 0.34, y, 1.205),
      [BRAKEMAN_EYE]: p(x - 0.29, y, 2.825),
      [BRAKEMAN_CONTROL]: grip,
    },
  };
}
function boards(v: LocalKey, s: number) {
  const { half: h, centers } = localCars[v];
  return sideWallWithOpening(
    {
      at: s * 1.51 - 0.04,
      depth: 0.08,
      from: -h,
      to: h,
      bottom: 1.13,
      top: 3.155,
      color: green,
      material: 'coachPaint',
    },
    centers.map((x, i) => ({
      from: x - paneHalf(s, i),
      to: x + paneHalf(s, i),
      bottom: windowSill,
      top: 3.007,
    })),
  );
}
function wall(v: LocalKey, s: number) {
  if (v === 'bayCig' || v === 'bayNmi')
    return part(v + ':wall:' + s, mixed.mixedWall(v === 'bayCig', s));
  if (isGci(v) || summerCar(v)) return part(v + ':wall:' + s, summerWall(v, s));
  if (v === 'wueGep') return part('hold:wall:' + s, baggage.luggageWall(s));
  if (platformBody(v)) return part(v + ':wall:' + s, swabianWall(v, s));
  return part(v + ':wall:' + s, [...boards(v, s), ...localLining(v, s)]);
}
function endOpening(v: LocalKey, e: number) {
  if (pocketCar(v)) return pocketOpening(v, e);
  const half = hingedLocal(v) ? endDoorway(v).half : 0.56;
  return { from: -half, to: half, bottom: 1.19, top: 3.08 };
}
function endLeaf(v: LocalKey, e: number, h: number) {
  if (pocketCar(v)) return pocketEndDoor(v, e, h);
  return hingedLocal(v) ? hingedEndDoor(e, h, endDoorway(v)) : [door(e, h)];
}
function end(v: LocalKey, e: number, h: number) {
  if (v === 'bayNmi') return mixed.mixedEnd(e, h);
  const x = e * (h - 0.043);
  const parts = endWallWithOpening(
    {
      at: x - 0.04,
      depth: 0.08,
      from: -1.47,
      to: 1.47,
      bottom: 1.18,
      top: 3.14,
      color: green,
      material: 'coachPaint',
    },
    endOpening(v, e),
  );
  return [endPanel(e, h, x, parts), ...endLeaf(v, e, h)];
}
function endPanel(e: number, h: number, x: number, parts: Part['shapes']) {
  const handrail = (s: number) =>
    tube(
      p(e * (h + 0.062), s * 1.29, 1.18),
      p(e * (h + 0.062), s * 1.29, 2.39),
      0.023,
      iron,
    );
  return part('end:' + e, [
    ...parts,
    box(x - 0.065, -1.32, 3.072, 0.13, 2.64, 0.064, black),
    ...ends.map(handrail),
  ]);
}
function door(e: number, h: number) {
  const panel = (y: number, z: number, w: number, t: number, c: number) =>
    box(-0.028, y, z, 0.056, w, t, c);
  return part(
    'door:' + e,
    [
      panel(-0.572, 1.19, 1.144, 0.99, green),
      panel(-0.572, 2.92, 1.144, 0.16, green),
      ...ends.map((s) => panel(s * 0.503 - 0.069, 2.18, 0.138, 0.74, green)),
      glazed(box(-0.008, -0.434, 2.18, 0.016, 0.868, 0.74, WAGON_GLASS)),
      ...[2.18, 2.44, 2.68, 2.91].map((z) => panel(-0.45, z, 0.9, 0.025, wood)),
      tube(p(e * 0.062, 0.449, 1.82), p(e * 0.062, 0.449, 2.055), 0.02, gold),
    ],
    p(e * (h + 0.035)),
  );
}

function roof(v: LocalKey, beam: number) {
  if (v === 'prPwi99') return pwiRoof();
  const { lamps, vents, half } = localCars[v];
  const l = beam + 0.105;
  const span = v === 'oldC' ? l + half : 2 * l;
  return part(v + ':roof', [
    ...roofStrips(
      l,
      half,
      v === 'prPPost86' ? beam - 0.08 : half,
      v === 'oldC' ? oldCabHalfWidth : 0,
    ),
    ...(american(v) ? gear.americanBraces(half) : []),
    ...ends.map((s) =>
      box(-l, s * 1.584 - 0.025, 3.085, span, 0.05, 0.078, roofPaint),
    ),
    ...(american(v) || isPrLocal(v) ? [] : lamps.flatMap((x) => cap(x, true))),
    ...vents.flatMap((x) => cap(x, false)),
  ]);
}
function anchors(v: LocalKey) {
  const { length, half: h } = localCars[v];
  const a: Record<string, Vec3> = {};
  gear.localAxles(v, a);
  for (const e of ends) {
    const pivot = length / 2 - COUPLING_PIVOT_INSET;
    a['coupling:' + e] = p(e * pivot, 0, COUPLING_PIN_Z);
    a['couplingTrigger:' + e] = p((e * length) / 2, 0, COUPLING_PIN_Z);
    a['tailDisc:' + e] = p((e * length) / 2, e * 0.875, 1.04);
    if (prCompartment(v)) {
      compartmentAnchors(v, a, e);
      continue;
    }
    a['gangway:' + e] = p(e * (length / 2 - 0.2), 0, 1.26);

    a['door:' + e] = p(e * h, pocketCar(v) ? pocketCenter(v, e) : 0, 1.21);
    a['shunter:' + e] = localDeck(v, e);
    for (const s of ends) {
      a['boarding:' + e + ':' + s] = p(e * (h + 0.4), s * 1.295, 1.205);
      a['step:' + e + ':' + s] = p(e * (h + 0.4), s * 1.57, 0.564);
      a['gate:' + e + ':' + s] = p(e * (length / 2 - 0.685), s * 1.295, 2.13);
      a['buffer:' + e + ':' + s] = p((e * length) / 2, s * 0.875, 1.04);
      a['tail:' + e + ':' + s] = p(e * (length / 2 - 0.65), s * 1.29, 2.1);
    }
  }
  if (v === 'prPPost86' || v === 'prPwi99') postAnchors(a, v);
  if (v === 'oldPost') return postMarks(a);
  bodyAnchors(v, a, h);
  return a;
}
function bodyAnchors(v: LocalKey, a: Record<string, Vec3>, h: number) {
  if (v === 'bayNmi') mixed.mixedMarks(a);
  if (v === 'elMan') {
    a['cargo:goods'] = p(0, 0, 1.22);
    for (const d of ends) a['loading:0:' + d] = p(0, 1.635 * d, 1.22);
  }
  localCars[v].lamps.forEach((x, i) => {
    a['lamp:' + i] = p(x, 0, v === 'prPwi99' ? 3.6 : isPrLocal(v) ? 3.9 : 3.39);
  });
  if (v === 'cl06b') a.serviceDoor = p(-h + 1.135, 0.46, 1.205);
  if (v === 'wueGep') baggage.baggageMarks(a);
  else for (const seat of localSeats(v)) a[seat.id] = seat.position;
}
function insideParts(v: LocalKey, half: number, loaded: boolean) {
  if (v === 'wueGep') return baggage.luggageSpace(loaded);
  return [
    part(v + ':inside', localInterior(v, half)),
    ...(v === 'bayNmi' ? mixed.mixedFreight(loaded) : []),
    ...(v === 'cl06b' ? [serviceDoor(half)] : []),
  ];
}
function roofLamps(v: LocalKey) {
  return american(v)
    ? localCars[v].lamps.map((x, i) => part('lamp:' + i, cap(0, true), p(x)))
    : [];
}
function coachBody(v: LocalKey, half: number, beam: number, loaded: boolean) {
  return v === 'prPPost86' || v === 'prPwi99'
    ? vanBody(v, half, beam, loaded)
    : [
        ...ends.flatMap((s) => [
          wall(v, s),
          ...end(v, s, half),
          ...platform(s, half, beam, enclosedEnd(v, s)),
          ...ends.map((side) =>
            entryGate(s, side, half, beam, enclosedEnd(v, s)),
          ),
        ]),
        ...(v === 'elMan'
          ? ends.map((s) =>
              part('load:' + s + ':gci', centerPanel(s), p(0, s * 0.06)),
            )
          : []),
        ...(v === 'elMan' && loaded ? localParcels() : []),
        ...insideParts(v, half, loaded),
      ];
}
function localRoot(v: LocalKey, yaw: number) {
  return {
    id: 'local',
    origin: p(),
    yaw,
    shapes: [],
    anchors: anchors(v),
  };
}
export function placedLocal(
  v: LocalKey,
  yaw = 0,
  open = false,
  phase = 0,
  loaded = false,
) {
  if (v === 'bayNwl') return placedNwl(yaw, open, phase, loaded);
  const { half, length } = localCars[v],
    beam = length / 2 - 0.65;
  const root = localRoot(v, yaw);
  const base = [root, ...frame(beam, phase, localBase(v), v)];
  if (v === 'oldPost')
    return placeAssembly(
      { id: 'local', parts: [...base, ...postParts(open, loaded)] },
      {},
    );
  const parts: Part[] = [
    ...base,
    ...(prCompartment(v)
      ? compartmentBody(v)
      : [platformBrake(beam), ...coachBody(v, half, beam, loaded)]),
    ...(open ? [] : [roof(v, beam), ...roofLamps(v)]),
  ];
  return placeAssembly({ id: 'local', parts: paintLocal(v, parts) }, {});
}
function paintLocal(v: LocalKey, parts: Part[]) {
  if (v === 'oldC') return oldBody(parts);
  if (v === 'bayNmi' || v === 'bayCig')
    return mixed.mixedRoof(parts, v === 'bayCig');
  if (isGci(v) || summerCar(v)) return summerPaint(parts, v);
  return platformBody(v) ? swabianPaint(parts, v) : parts;
}
export const localParts = {
  frame,
  part,
  entryGate,
  platform,
  platformBrake,
  cap,
  roofPaint,
  roofZ,
};

function vanBody(v: LocalKey, half: number, beam: number, loaded: boolean) {
  return [
    ...(v === 'prPwi99'
      ? [...pwiBody(loaded), ...end(v, -1, pwiRear)]
      : packPostBody(loaded)),
    part(
      'shunting-step',
      wagonEndStep(-1, -1, { x: -0.08, y: 1.254 }, iron, black),
      p(-beam),
    ),
    ...end(v, 1, half),
    ...platform(1, half, beam, false, v === 'prPwi99' ? pwiSupport : undefined),
    ...ends.map((s) => entryGate(1, s, half, beam)),
  ];
}
