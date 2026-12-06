import { createWorldExpress } from './world-view-express';
import { createWorldPwPost } from './world-view-pwpost';
import { createWorldCc } from './world-view-cc';
import { createWorldPw } from './world-view-pw';
import { createWorldSml } from './world-view-sml';
import { createWorldG81 } from './world-view-g81';
import type { GameState, Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import type { Container } from 'pixi.js';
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

type Place = (
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: VehiclePose,
  s?: GameState,
) => void;
type Scene = {
  place: Place;
  update: (s: GameState, seconds: number) => boolean;
};

function stateScene(scene: {
  place: (
    pool: DisplayPool<Container>,
    v: Vehicle,
    selected: boolean,
    s: GameState,
  ) => void;
  update: (s: GameState, seconds: number) => boolean;
}): Scene {
  return {
    place: (pool, v, selected, _pose, s) =>
      s && scene.place(pool, v, selected, s),
    update: (s, seconds) => scene.update(s, seconds),
  };
}

function worldScenes(materials: MaterialPalette): Record<VehicleKind, Scene> {
  const g10 = createWorldG10(materials);
  return {
    express: stateScene(createWorldExpress(materials)),
    cc: stateScene(createWorldCc(materials)),
    g81: stateScene(createWorldG81(materials)),
    t11: createWorldT11(materials),
    t3: createWorldT3(materials),
    pw3: createWorldPw3(materials),
    'compartment-coach': createWorldCompartmentCoaches(materials),
    omk: createWorldOmk(materials),
    sml: createWorldSml(materials),
    pw: createWorldPw(materials),
    pwpost: createWorldPwPost(materials),
    g10,
  };
}

export function createWorldWagons(materials: MaterialPalette) {
  const scenes = worldScenes(materials);
  const all = [...new Set(Object.values(scenes))];
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
      s?: GameState,
    ) {
      const kind = vehicleKind(v);
      (kind ? scenes[kind] : scenes.g10).place(pool, v, selected, pose, s);
    },
    update: (s: GameState, seconds: number) =>
      all.map((scene) => scene.update(s, seconds)).some(Boolean),
  };
}

export type WorldVehicleScene = ReturnType<typeof createWorldWagons>;
