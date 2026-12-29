import { ruralHouse } from './village-farm';
import { pastureObject } from './village-livestock';
import { barnParts } from './village-barn';
import { workerEstateParts } from './worker-estate-model';
import { villageShopParts } from './village-shop';
import { villageInnParts } from './village-inn';
import { firehouseParts, pondParts, smithyParts } from './village-trades';
import { telegraphParts } from './telegraph-line';
import {
  flagPolePart,
  horizontalBarPart,
  villageSchoolParts,
} from './village-school';
import { abortParts, milkStandParts } from './village-outbuildings';
import { goodsShedParts } from './village-goods-shed';
import { villageBakeryParts } from './village-bakery';
import { villageChurchParts } from './village-church';
import { churchyardParts } from './village-churchyard';
import { benchPart } from './platform-furniture';
import { placeAssembly, point, transform } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import {
  WORKER_HOUSE as H,
  houseUnitCenters,
  houseWidth,
} from './worker-house-layout';
import type { WorkerHouseVariant } from './worker-house-layout';
import { workerHouseShell } from './worker-house-shell';
import { workerHouseRoof } from './worker-house-roof';
import { workerGarden } from './worker-garden-model';
import { workerFence, workerGate } from './worker-garden-fence';
import { workerVegetableBed } from './worker-garden-plants';
import { workerShed, workerLaundry } from './worker-garden-furnishings';
import { advertColumnPart, memorialPart, pumpPart } from './village-furniture';

function villageBuilding(variant: WorkerHouseVariant): Part[] | null {
  if (variant === 'estate' || variant === 'estate-house')
    return workerEstateParts(variant === 'estate');
  if (variant === 'farm' || variant === 'croft') return ruralHouse(variant);
  if (variant === 'bakery') return villageBakeryParts();
  if (variant === 'grocer' || variant === 'post')
    return villageShopParts(variant);
  if (variant === 'inn') return villageInnParts();
  if (
    variant === 'pasture-sheep' ||
    variant === 'pasture-cow' ||
    variant === 'pasture-horse' ||
    variant === 'haystack'
  )
    return [pastureObject(variant)];
  if (variant === 'barn') return barnParts();
  if (variant === 'smithy') return smithyParts();
  if (variant === 'firehouse') return firehouseParts();
  if (variant === 'pond') return pondParts();
  if (variant === 'school') return villageSchoolParts();
  if (variant === 'abort') return abortParts();
  if (variant === 'milk') return milkStandParts();
  if (variant === 'goods-shed') return goodsShedParts();
  if (variant === 'church') return villageChurchParts();
  if (variant === 'churchyard') return churchyardParts();
  return villageFixture(variant);
}

const ROOT: Part = { id: 'house', origin: point(), shapes: [] };
function villageFixture(variant: WorkerHouseVariant): Part[] | null {
  if (variant === 'flag-reich' || variant === 'flag-prussia')
    return [
      ROOT,
      flagPolePart('house', variant === 'flag-reich' ? 'reich' : 'prussia'),
    ];
  if (variant === 'bar') return [ROOT, horizontalBarPart('house')];
  if (variant === 'telegraph')
    return [
      ROOT,
      ...telegraphParts([{ x: 0, y: 0, angle: 0 }]).map((p) => ({
        ...p,
        parent: 'house',
      })),
    ];
  return null;
}

export function workerHouseParts(variant: WorkerHouseVariant): Part[] {
  const building = villageBuilding(variant);
  if (building) return building;
  const units = ['single', 'single-rear', 'cottage'].includes(variant) ? 1 : 2;
  const root: Part = {
    id: 'house',
    origin: point(),
    shapes: [],
    anchors: {
      west: point(-houseWidth(units) / 2),
      east: point(houseWidth(units) / 2),
      ridge: point(0, 0, H.eave + H.rise),
    },
  };
  const module = individualModule(variant);
  if (module) return [root, ...module];
  return [
    root,
    ...workerHouseShell(units),
    ...workerHouseRoof(units),
    ...houseSteps(units),
    ...houseGardens(variant, units),
  ];
}
function houseSteps(units: number): Part[] {
  return houseUnitCenters(units).map((x, i) => ({
    id: `house:entrance:${i}`,
    parent: 'house',
    origin: point(x, H.depth / 2),
    anchors: { entrance: point(0, 0.55, 0.12) },
    shapes: [
      box(-0.65, 0, 0, 1.3, 0.55, 0.12, 0xb5a180, 'platformStone'),
      box(-0.56, 0, 0.12, 1.12, 0.26, 0.12, 0xb5a180, 'platformStone'),
    ],
  }));
}
function houseGardens(variant: WorkerHouseVariant, units: number) {
  if (variant === 'single-rear' || variant === 'double-rear')
    return rearGardens(units);
  return variant === 'single' || variant === 'double'
    ? houseUnitCenters(units).flatMap((x, i) =>
        workerGarden(`garden:${i}`, x, H.depth / 2).filter(
          (p) => i === 0 || !p.id.endsWith(':fence:west'),
        ),
      )
    : [];
}
function rearGardens(units: number) {
  return houseUnitCenters(units).flatMap((x, i) =>
    workerGarden(`garden:${i}`, x, -H.depth / 2)
      .filter((p) => i === 0 || !p.id.endsWith(':fence:east'))
      .map((p) => (p.id === `garden:${i}` ? { ...p, yaw: Math.PI } : p)),
  );
}
function individualModule(variant: WorkerHouseVariant): Part[] | null {
  if (variant === 'garden') return workerGarden();
  if (variant === 'bench') return [{ ...benchPart(), parent: 'house' }];
  if (variant === 'shed') return workerShed('shed', 'house');
  if (variant === 'fence') return [workerFence('fence', 'house', -1, 0, 2)];
  if (variant === 'gate') return [workerGate('gate', 'house')];
  if (variant === 'bed') return [workerVegetableBed('bed', 'house')];
  if (variant === 'laundry') return [workerLaundry('laundry', 'house')];
  if (variant === 'pump') return [pumpPart('house')];
  if (variant === 'advert') return [advertColumnPart('house')];
  if (variant === 'memorial') return [memorialPart('house')];
  return null;
}
export function placedWorkerHouseParts(
  variant: WorkerHouseVariant,
  angle = 0,
  origin: Vec3 = point(),
) {
  return placeAssembly(
    { id: `worker-house:${variant}`, parts: workerHouseParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, origin, angle),
    angle: p.angle + angle,
  }));
}
