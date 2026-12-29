import { BAY243 as B } from '../shared/bay243';
import { createWorldBay243 } from './world-view-bay243';
import { createWorldLocal } from './bay-local-drawing';
import { createWorldS36 } from './world-view-s36';
import { createWorldPtl } from './world-view-ptl';
import { createWorldT18 } from './world-view-t18';
import { createWorldBeer } from './world-view-beer';
import { createWorldT161 } from './world-view-t161';
import { createWorldShort } from './world-view-short-wagon';
import { createWorldNm } from './world-view-nm';
import { createWorldKessel } from './world-view-kessel';
import { withDetail } from './modular/shape-detail';
import { createWorldGml } from './world-view-gml';
import { createWorldIic13 } from './world-view-iic13';
import { createWorldA8 } from './world-view-a8';
import { createWorldOt } from './world-view-ot';
import { createWorldFischwagen } from './world-view-fischwagen';
import { createWorldPfw } from './world-view-pfw';
import { createWorldSsml } from './world-view-ssml';
import { createWorldFlatWagon } from './world-view-flat-wagon';
import { cargoDoorStates } from '../simulation/cargo-doors';
import type { CargoDoors } from '../simulation/cargo-doors';
import { createWorldHrmz } from './world-view-hrmz';
import { createWorldPw4 } from './world-view-pw4';
import { createWorldOmmk } from './world-view-ommk';
import { createWorldExpress } from './world-view-express';
import { createWorldPwPost } from './world-view-pwpost';
import { createWorldCc } from './world-view-cc';
import { createWorldPw } from './world-view-pw';
import { createWorldSml } from './world-view-sml';
import { createWorldP8 } from './world-view-p8';
import { createWorldS9 } from './world-view-s9';
import { createWorldG3 } from './world-view-g3';
import { createWorldG81 } from './world-view-g81';
import type { GameState, Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import type { Container } from './scene';
import type { DisplayPool } from './display-pool';
import { createWorldT11 } from './world-view-t11';
import { createWorldT3 } from './world-view-t3';
import { createWorldPw3 } from './world-view-pw3';
import { createWorldCompartmentCoaches } from './world-view-compartment-coach';
import { createWorldG10 } from './world-view-g10';
import { createWorldOmk } from './world-view-omk';
import type { MaterialPalette } from './coal-materials';
import { vehicleKind } from './vehicle-kinds';
import type { VehicleKind } from './vehicle-kinds';
import { createWheelPhases } from './wheel-motion';
import type { WheelPhases } from './wheel-motion';

type Place = (
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: VehiclePose,
  s?: GameState,
) => void;
type Scene = {
  place: Place;
  update: (
    s: GameState,
    seconds: number,
    doors?: Map<string, CargoDoors>,
  ) => boolean;
};

function stateScene(scene: {
  place: (
    pool: DisplayPool<Container>,
    v: Vehicle,
    selected: boolean,
    s: GameState,
  ) => void;
  update: (
    s: GameState,
    seconds: number,
    doors?: Map<string, CargoDoors>,
  ) => boolean;
}): Scene {
  return {
    place: (pool, v, selected, _pose, s) =>
      s && scene.place(pool, v, selected, s),
    update: (s, seconds, doors) => scene.update(s, seconds, doors),
  };
}

type WheeledScene = (materials: MaterialPalette, wheels: WheelPhases) => Scene;
type PlainScene = (materials: MaterialPalette) => Scene;

export const WHEELED_SCENES = {
  pw: (m, w) => {
    const pw = createWorldPw(m),
      pg = stateScene(createWorldBay243(m, w));
    return {
      place: (pool, v, selected, pose, s) =>
        v.model === B.model
          ? pg.place(pool, v, selected, pose, s)
          : pw.place(pool, v, selected, pose),
      update: pg.update,
    };
  },
  nm: (m, w) => stateScene(createWorldNm(m, w)),
  gml: (m, w) => stateScene(createWorldGml(m, w)),
  iic13: (m, w) => stateScene(createWorldIic13(m, w)),
  pfw: (m, w) => stateScene(createWorldPfw(m, w)),
  shortWagon: (m, w) => stateScene(createWorldShort(m, w)),
  kessel: (m, w) => stateScene(createWorldKessel(m, w)),
  v: (m, w) => stateScene(createWorldA8(m, w)),
  ot: (m, w) => stateScene(createWorldOt(m, w)),
  bierwagen: (m, w) => stateScene(createWorldBeer(m, w)),
  fischwagen: (m, w) => stateScene(createWorldFischwagen(m, w)),
  ssml: (m, w) => stateScene(createWorldSsml(m, w)),
  'flat-wagon': (m, w) => stateScene(createWorldFlatWagon(m, w)),
  hrmz: (m, w) => stateScene(createWorldHrmz(m, w)),
  pw4: (m, w) => stateScene(createWorldPw4(m, w)),
  express: (m, w) => stateScene(createWorldExpress(m, w)),
  local: createWorldLocal,
  pwpostl: createWorldLocal,
  gwl: createWorldLocal,
  cc: (m, w) => stateScene(createWorldCc(m, w)),
  pw3: createWorldPw3,
  'compartment-coach': createWorldCompartmentCoaches,
  omk: createWorldOmk,
  ommk: createWorldOmmk,
  sml: createWorldSml,
  post: createWorldPwPost,
  pwpost: createWorldPwPost,
  g10: createWorldG10,
} satisfies Partial<Record<VehicleKind, WheeledScene>>;

export const PLAIN_SCENES = {
  g81: (m) => stateScene(createWorldG81(m)),
  p8: (m) => stateScene(createWorldP8(m)),
  bay55: (m) => stateScene(createWorldS36(m)),
  g34h: (m) => stateScene(createWorldS36(m)),
  p35n: (m) => stateScene(createWorldS36(m)),
  s36: (m) => stateScene(createWorldS36(m)),
  s9: (m) => stateScene(createWorldS9(m)),
  p31: (m) => stateScene(createWorldG3(m)),
  p2: (m) => stateScene(createWorldG3(m)),
  p32: (m) => stateScene(createWorldG3(m)),
  s1: (m) => stateScene(createWorldG3(m)),
  s3: (m) => stateScene(createWorldG3(m)),
  s4: (m) => stateScene(createWorldG3(m)),
  s6: (m) => stateScene(createWorldG3(m)),
  s10: (m) => stateScene(createWorldG3(m)),
  s101: (m) => stateScene(createWorldG3(m)),
  p42: (m) => stateScene(createWorldG3(m)),
  viiiv1: (m) => stateScene(createWorldG3(m)),
  xiih2: (m) => stateScene(createWorldG3(m)),
  p41: (m) => stateScene(createWorldG3(m)),
  s52: (m) => stateScene(createWorldG3(m)),
  s51: (m) => stateScene(createWorldG3(m)),
  g10l: (m) => stateScene(createWorldG3(m)),
  g12: (m) => stateScene(createWorldG3(m)),
  g3: (m) => stateScene(createWorldG3(m)),
  gt44: createWorldPtl,
  itv: createWorldPtl,
  dii: createWorldPtl,
  r33: createWorldPtl,
  dxi: createWorldPtl,
  ptl: createWorldPtl,
  vib: createWorldPtl,
  wt5: createWorldPtl,
  vic: createWorldPtl,
  t18: createWorldT18,
  t161: createWorldT161,
  t11: createWorldT11,
  t3: createWorldT3,
} satisfies Partial<Record<VehicleKind, PlainScene>>;

function worldScenes(
  materials: MaterialPalette,
  wheels: WheelPhases,
  locomotive: MaterialPalette,
): Record<VehicleKind, Scene> {
  const wheeled = Object.entries(WHEELED_SCENES).map(([kind, make]) => [
    kind,
    (make as WheeledScene)(materials, wheels),
  ]);
  const plain = Object.entries(PLAIN_SCENES).map(([kind, make]) => [
    kind,
    (make as PlainScene)(locomotive),
  ]);
  return Object.fromEntries([...wheeled, ...plain]) as Record<
    VehicleKind,
    Scene
  >;
}

function openDoorsLabel(doors: Map<string, CargoDoors>) {
  return [...doors]
    .filter(([, d]) => d.door > 0.99)
    .map(([id, d]) => `${id}:${d.doorSide}`)
    .sort()
    .join(' ');
}

export function createWorldWagons(
  materials: MaterialPalette,
  locomotive = materials,
) {
  const wheels = createWheelPhases();
  const scenes = withDetail('vehicle', () =>
    worldScenes(materials, wheels, locomotive),
  );
  const all = [...new Set(Object.values(scenes))];
  let lastDoors = new Map<string, CargoDoors>();
  return {
    doorsLabel: () => openDoorsLabel(lastDoors),
    place(...args: Parameters<Place>) {
      const kind = vehicleKind(args[1]);
      const scene = kind ? scenes[kind] : scenes.g10;
      withDetail('vehicle', () => scene.place(...args));
    },
    update: (s: GameState, seconds: number) => {
      wheels.advance(s);
      const doors = cargoDoorStates(s);
      lastDoors = doors;
      return withDetail('vehicle', () =>
        all.map((scene) => scene.update(s, seconds, doors)).some(Boolean),
      );
    },
  };
}

export type WorldVehicleScene = ReturnType<typeof createWorldWagons>;
