import { isMixed, mixedGoods, mixedFill } from '../shared/bay-mixed';
import { mixedSigns } from './bay-mixed';
import { isGci } from '../shared/el-gci';
import { gciSigns } from './el-gci';
import { summerCar } from '../shared/saxon-summer';
import { summerSigns } from './saxon-summer-signs';
import {
  prCompartment,
  prVan,
  isPrLocal,
  prClass,
  numberX,
} from '../shared/pr-local';
import { localConnections } from './local-gangway';
import { pairedAB, badenCar, middleClassSigns } from '../shared/baden-local';
import { earlyCar } from '../shared/wue-early';
import { baggageLegends } from './swabian-baggage';
import { createGwl } from './bay-gwl';

import {
  gwl,
  isLocalVan,
  bayPost,
  oldPost,
  localKey,
  platformBody,
  platformBodies,
} from '../shared/bay-local-spec';
import { createPost, updatePost } from './bay-post-drawing';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import { white } from './bay-express-lining';
import { point } from './modular/assembly';
import { wagonLegends } from './goods-wagon-lettering';
import { postLettering, postMotion } from './old-post';
import { oldLegends } from './oldenburg-coaches';
import { wallSpec } from './lettering/lettering';
import { localCars, type LocalKey, placedLocal } from './bay-local';

import { Container } from './scene';
import { coachMarker } from './world-view-compartment-coach';
import { coachPalette } from './compartment-coach-drawing';
import { mountLocal, updateLocal } from './bay-local-motion';
import { coachPlatformDoors } from './compartment-coach-platform';
import type { WheelPhases } from './wheel-motion';
import type { GameState } from '../shared/types';
import { localPassengers } from './bay-local-interior';
import { personnelDrawing } from './personnel-drawing';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { g10Direction } from './g10-vehicle-layout';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';

const bayPlate = {
  mark: 'bayern' as const,
  x: 0,
  y: 1.58,
  z: 2.77,
  height: 0.39,
};
const wuePlate = {
  mark: 'wuerttemberg' as const,
  x: 0,
  y: 1.571,
  z: 1.76,
  height: 0.43,
};
export function localLegends(
  car: Container,
  v: LocalKey,
  angle: number,
  flat: boolean,
  number = localCars[v].number,
) {
  if (v === 'oldPost') return postLettering(car, angle, flat, number);
  if (v === 'oldC') return oldLegends(car, angle, flat, number);
  if (isMixed(v)) return mixedSigns(car, angle, flat, v, number);
  if (isGci(v)) return gciSigns(car, angle, flat, v, number);
  if (summerCar(v))
    return summerSigns(car, angle, flat, v === 'saxFourth', number);
  if (v === 'badCid87') return cidSigns(car, angle, flat, number);
  if (v === 'prPwi99') return pwiSigns(car, angle, flat, number);
  if (v === 'prPPost86') return postSigns(car, angle, flat, number);
  if (v === 'wueGep') return baggageLegends(car, angle, flat, number);
  if (platformBody(v)) {
    if (earlyCar(v) && /^\d+$/.test(number))
      number = platformBodies[v].family + ' ' + number;
    const serial = number.replace(/^(BC|C4)\s+/, '');
    return platformSigns(car, v, angle, flat, serial);
  }
  bayLegends(car, v, angle, flat, number);
}
function bayLegends(
  car: Container,
  v: LocalKey,
  angle: number,
  flat: boolean,
  number: string,
) {
  const { half } = localCars[v];
  const labels = wagonLegends(car, angle, flat, bayPlate);
  for (const side of [-1, 1]) {
    const lines: [string, number, number, number][] = [
      [number, 0, 2.414, 0.145],
      ['3', -half * 0.75, 1.51, 0.205],
      [v === 'bcl05' ? '2' : '3', half * 0.75, 1.51, 0.205],
    ];
    for (const [text, x, z, h] of lines)
      labels.add(
        { text, fill: x === 0 ? 0xf2d790 : white, anchor: [0.5, 0.5] },
        wallSpec(point(x, side * 1.583, z), angle, side, h / 32),
      );
  }
  labels.mount();
}

const localGoods = (key: LocalKey) =>
  key === 'oldPost' ||
  key === 'elMan' ||
  key === 'wueGep' ||
  prVan(key) ||
  mixedGoods(key);
export function createLocal(
  key: LocalKey,
  materials: MaterialPalette,
  angle = 0,
  flat = false,
  inside = false,
  number?: string,
) {
  const object = new Container({ label: 'local:' + key });
  mountLocal(
    object,
    placedLocal(key, angle, inside, 0, localGoods(key)).filter(
      (p) => number === undefined || !p.id.startsWith('local:hook:'),
    ),
    coachPalette(materials),
    flat,
  );
  localLegends(object, key, angle, flat, number);
  if (inside && !localGoods(key))
    object.addChild(
      personnelDrawing(localPassengers(key, 9, key), angle, 'guests:' + key),
    );
  return object;
}
function vanLoaded(s: GameState, v: Vehicle, working: boolean) {
  if (!working) return v.load > 0;
  const order = s.orders.find(
    (o) => o.vehicleId === v.id && o.phase === 'working',
  );
  if (!order || order.remaining > order.duration / 2) return v.load > 0;
  return order.operation === 'load' || v.load > order.amount;
}
type Entry = { car: Container; pose: VehiclePose };
function animate(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
  doors: Map<string, CargoDoors>,
) {
  const links = entries.size ? localConnections(s) : undefined;
  let changed = false;
  for (const [id, { car, pose }] of entries) {
    if (car.destroyed || !s.vehicles[id]) {
      entries.delete(id);
      continue;
    }
    const v = s.vehicles[id];
    const motion = {
      ...coachPlatformDoors(s, pose),
      bridges: links?.get(id),
      wheelAngle: wheels.phase(id),
    };
    const cargo = doors.get(id) ?? CLOSED_CARGO_DOORS;
    const loaded = vanLoaded(s, v, doors.has(id));
    const next = { ...motion, ...freightMotion(v, loaded, cargo) };
    const updated =
      v.model === bayPost.name
        ? updatePost(car, motion, loaded, cargo)
        : updateLocal(car, next);
    changed = updated || changed;
  }
  return changed;
}
export function createWorldLocal(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  const empty = new Map<string, CargoDoors>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const angle = gpuActive() ? 0 : g10Direction(pose.angle);
      const marker = coachMarker(v.length);
      const car = pool.take(
        v.id,
        ['local', v.model, angle, v.number].join(':'),
        () => buildCar(v, materials, angle),
      );
      entries.set(v.id, { car, pose });
      car.position.set(pose.x, pose.y);
      if (gpuActive()) turnObject(car, pose.angle, marker);
      car.getChildByLabel(marker.label)!.visible = selected;
    },
    update: (s: GameState, _seconds: number, doors = empty) =>
      animate(entries, s, wheels, doors),
  };
}

function buildCar(v: Vehicle, materials: MaterialPalette, angle: number) {
  const number = v.number.replace(v.model, '').trim();
  const object =
    v.model === gwl.name
      ? createGwl(materials, angle, false, false, number)
      : v.model === bayPost.name
        ? createPost(materials, angle, false, false, number)
        : createLocal(
            localKey(v.model)!,
            materials,
            angle,
            false,
            false,
            number,
          );
  object.addChild(coachMarker(v.length).draw(angle));
  return object;
}

function classLabel(v: keyof typeof platformBodies, x: number) {
  if (isPrLocal(v)) return prClass(v, x);
  if (v === 'badABCCi02') return x < -5.3 ? 'I' : x < 0 ? 'II' : 'III';
  if (pairedAB(v) || v === 'badABBi03') return x < 0 ? 'I' : 'II';
  if (v === 'badBCi11' || v === 'badBCi95') return x < 0 ? 'II' : 'III';
  if (v === 'badDi11') return 'IV';
  if (badenCar(v)) return v === 'badBi12' || v === 'badBi98' ? 'II' : 'III';
  if (v === 'wueA') return x > 0 ? 'I' : 'II';
  if (v === 'wueB' || v === 'wueBOlive') return 'II';
  if (v === 'wueCIV') return 'IV';
  if (v === 'wueC') return 'III';
  if (v === 'wueBC39') return x > 0 ? '2' : '3';
  return v === 'ci05' || v === 'wueE' ? '3' : '4';
}
function signPaint(v: keyof typeof platformBodies, x: number) {
  if (isPrLocal(v) && x !== 0) return white;
  return (v === 'wueB' && x === 0) || v === 'di08' || v === 'wueC72'
    ? 0x171816
    : 0xf1d28d;
}
function pwiSigns(
  car: Container,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, {
    mark: 'preussenCoach',
    x: -0.34,
    y: 1.58,
    z: 2.87,
    height: 0.31,
  });
  const rows: [string, number, number, number][] = [
    ['Erfurt ' + number, -0.34, 2.52, 0.135],
    ['Gepäck', -0.34, 2.3, 0.105],
    ['Zugführer', 3.65, 2.89, 0.105],
    ['10 t', -3.35, 1.46, 0.095],
  ];
  for (const s of [-1, 1])
    for (const [text, x, z, h] of rows)
      labels.add(
        { text, fill: 0xffe6aa, anchor: [0.5, 0.5] },
        wallSpec(point(x, s * 1.59, z), angle, s, h / 32),
      );
  labels.mount();
}
function postSigns(
  car: Container,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, {
    mark: 'preussenCoach',
    x: 0.46,
    y: 1.58,
    z: 2.79,
    height: 0.35,
  });
  const rows: [string, number, number, number][] = [
    ['POST', 0.46, 2.4, 0.135],
    [number, 0.46, 2.19, 0.14],
    ['Erfurt', 0.46, 1.98, 0.105],
    ['Gepäck', -3.98, 1.73, 0.11],
    ['Weimar', -1.59, 1.78, 0.1],
  ];
  for (const s of [-1, 1])
    for (const [text, x, z, h] of rows)
      labels.add(
        { text, fill: x === -1.59 ? 0x252326 : 0xffe6aa, anchor: [0.5, 0.5] },
        wallSpec(point(x, s * 1.591, z), angle, s, h / 32),
      );
  labels.mount();
}
function platformPlate(v: keyof typeof platformBodies) {
  if (isPrLocal(v))
    return {
      ...wuePlate,
      mark: 'preussenCoach' as const,
      x: numberX(v),
      z: 1.64,
      height: 0.4,
    };
  return badenCar(v) ? { ...wuePlate, mark: 'baden' as const } : wuePlate;
}
function platformTextPoint(
  v: keyof typeof platformBodies,
  x: number,
  side: number,
  y: number,
) {
  return x === 0 && isPrLocal(v)
    ? point(numberX(v), side * 1.605, 2.855)
    : point(
        prCompartment(v) ? x + Math.sign(x) * 0.55 : x,
        side * y,
        x === 0 ? 1.43 : 1.65,
      );
}
function platformSigns(
  car: Container,
  v: keyof typeof platformBodies,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, platformPlate(v));
  const y = earlyCar(v) || badenCar(v) || isPrLocal(v) ? 1.59 : 1.578;
  for (const side of [-1, 1]) {
    const xs = platformBodies[v].centers;
    for (const x of [xs[0], ...middleClassSigns(v), 0, xs[xs.length - 1]]) {
      const text = x === 0 ? number : classLabel(v, x);
      labels.add(
        {
          text,
          fill: signPaint(v, x),
          anchor: [0.5, 0.5],
        },
        wallSpec(
          platformTextPoint(v, x, side, y),
          angle,
          side,
          (x === 0 ? 0.12 : 0.23) / 32,
        ),
      );
    }
  }
  labels.mount();
}

function cidSigns(
  car: Container,
  angle: number,
  flat: boolean,
  number: string,
) {
  const labels = wagonLegends(car, angle, flat, []);
  const rows: [string, number, number, number][] = [
    ['III', -1.44, 1.85, 0.215],
    ['III', 1.44, 1.85, 0.215],
    [number, 0, 1.79, 0.14],
  ];
  for (const side of [-1, 1])
    for (const [text, x, z, h] of rows)
      labels.add(
        { text, fill: 0xf2d49a, anchor: [0.5, 0.5] },
        wallSpec(point(x, side * 1.598, z), angle, side, h / 32),
      );
  labels.mount();
}

function freightMotion(v: Vehicle, loaded: boolean, cargo: CargoDoors) {
  if (!isLocalVan(v.model)) return {};
  if (v.model === oldPost.name) return postMotion(v, loaded, cargo);
  const parcels = mixedFill(v.model, v.load, v.capacity);
  return {
    loaded: parcels === undefined ? loaded : parcels > 0,
    parcels,
    cargo,
  };
}
