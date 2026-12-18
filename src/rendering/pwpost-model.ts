import { baggageStep } from '../shared/baggage-steps';
import { wagonStepAnchor } from './goods-wagon-steps';
import { parcel } from './cargo-parcel';
import { point, transform, placeAssembly } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { withAnchorOverrides } from './asset-params';
import { addedParts } from './added-parts';
import { pwpostVariant } from './pwpost-params';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { CRATE_SIZES, luggageCrate } from './luggage-crate';
import { pwpostChassis } from './pwpost-chassis';
import { pwpostBody } from './pwpost-body';
import { pwpostDoors } from './pwpost-doors';
import { pwpostRoof } from './pwpost-roof';
import { postCabDoors, pwpostCab } from './pwpost-cab';
import { pwpostFittings, postTailAnchor } from './pwpost-fittings';
import { PWPOST as P, PWPOST_DOORS } from './pwpost-spec';
export function pwpostParts(
  open = 0,
  cabOpen = 0,
  doorSide = 0,
  params = pwpostVariant(),
): Part[] {
  return [
    {
      id: 'pwpost',
      origin: point(),
      shapes: [],
      anchors: pwpostAnchors(params),
    },
    ...pwpostChassis(),
    ...pwpostBody(),
    ...pwpostDoors(open, doorSide),
    ...pwpostRoof(),
    ...pwpostCab(cabOpen, doorSide, params),
    ...pwpostFittings(),
    ...addedParts('pwpost', params.added),
  ];
}
const cache = new Map<string, Part[]>();
export function placedPwPostParts(
  angle = 0,
  open = 0,
  loaded = false,
  cabOpen = 0,
  doorSide = 0,
) {
  const key = `${open}/${cabOpen}/${doorSide}`;
  let parts = cache.get(key);
  if (!parts) {
    parts = wagonDepthLayout(
      pwpostParts(open, cabOpen, doorSide),
      WAGON_ART_DEPTH,
    );
    if (cache.size >= 4) cache.delete(cache.keys().next().value!);
    cache.set(key, parts);
  }
  const placed = placeAssembly({ id: 'pwpost', parts }, {});
  return [...placed, ...(loaded ? packages() : [])].map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
const postStand = (end: number) =>
  baggageStep('pwpost', end) ?? wagonStepAnchor(end, end * P.end);
export function pwpostAnchors(params = pwpostVariant()) {
  return withAnchorOverrides(baseAnchors(), params.anchors);
}
function baseAnchors(): Record<string, Vec3> {
  return Object.fromEntries([
    ...[-1, 1].flatMap((end) => [
      [`coupling:${end}`, point((end * P.length) / 2, 0, 1.04)],
      [`couplingTrigger:${end}`, point((end * P.length) / 2, 0, 1.04)],
      [`shunter:${end}`, postStand(end)],
      ...[-1, 1].flatMap((side) => [
        [
          `buffer:${end}:${side}`,
          point((end * P.length) / 2, side * 0.875, 1.04),
        ],
        [`tail:${end}:${side}`, postTailAnchor(end, side)],
        [
          `wheel:${end}:${side}`,
          point((end * P.axleBase) / 2, side * 0.7175, 0),
        ],
      ]),
    ]),
    ...PWPOST_DOORS.flatMap((x, i) =>
      [-1, 1].map((side) => [
        `loading:${i}:${side}`,
        point(x, side * 1.4, P.floor),
      ]),
    ),
    ['cab:threshold:-1', point(-4.9, -0.64, P.cabFloor)],
    ['cab:threshold:1', point(-4.9, 0.64, P.cabFloor)],
    ['cargo:post', point(2.15, 0, P.floor)],
    ['cargo:luggage', point(-2.05, 0, P.floor)],
  ]);
}
let packageCache: ReturnType<typeof buildPackages> | undefined;
export function packages() {
  return (packageCache ??= buildPackages());
}
function buildPackages() {
  const positions = PWPOST_DOORS.flatMap((x, bay) =>
    [-0.95, 0.35].flatMap((y, row) => {
      const id = 'post-parcel:' + bay + ':' + row;
      const origin = point(x - 0.42, y, P.floor);
      return [
        { id: id + ':0:crate', origin, shapes: luggageCrate('medium') },
        {
          id: id + ':1:parcel',
          origin: point(origin.x, y, P.floor + CRATE_SIZES.medium.height),
          shapes: parcel(0.08, 0.04, 0),
        },
      ];
    }),
  );
  return placeAssembly({ id: 'pwpost:packages', parts: positions }, {});
}

export function placedPwPostDoors(
  angle: number,
  open: number,
  doorSide = 0,
  post = false,
) {
  const parts = wagonDepthLayout(
    [
      { id: 'pwpost', origin: point(), shapes: [] },
      ...(post ? postCabDoors(open, doorSide) : []),
      ...pwpostDoors(open, doorSide),
    ],
    WAGON_ART_DEPTH,
  );
  return placeAssembly({ id: 'pwpost', parts }, {})
    .slice(1)
    .map((p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }));
}
