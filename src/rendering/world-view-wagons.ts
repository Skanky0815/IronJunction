import { createWorldExpress } from './world-view-express';
import { isExpressVehicle } from './express-coach-vehicle';
import { createWorldPwPost } from './world-view-pwpost';
import { isPwPostVehicle } from './pwpost-vehicle';
import { createWorldCc } from './world-view-cc';
import { isCcVehicle } from './cc-vehicle';
import { createWorldPw } from './world-view-pw';
import { isPwVehicle } from './pw-vehicle';
import { createWorldSml } from './world-view-sml';
import { isSmlVehicle } from './sml-vehicle';
import { createWorldG81 } from './world-view-g81';
import { isG81Vehicle } from './g81-vehicle';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import type { Container } from 'pixi.js';
import type { DisplayPool } from './display-pool';
import type { GameState } from '../shared/types';
import { createWorldT11 } from './world-view-t11';
import { isT11Vehicle } from './t11-vehicle';
import { createWorldT3 } from './world-view-t3';
import { isT3Vehicle } from './t3-vehicle';
import { createWorldPw3 } from './world-view-pw3';
import { isPw3Vehicle } from './pw3-vehicle';
import { createWorldCompartmentCoaches } from './world-view-compartment-coach';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import { createWorldG10 } from './world-view-g10';
import { createWorldOmk } from './world-view-omk';
import { isOmkVehicle } from './omk-vehicle-layout';
import type { MaterialPalette } from './coal-materials';

export function createWorldWagons(materials: MaterialPalette) {
  const { g10, g81, cc, express, models, all } = worldModels(materials);
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
      s?: GameState,
    ) {
      if (isExpressVehicle(v) && s) return express.place(pool, v, selected, s);
      if (isCcVehicle(v) && s) return cc.place(pool, v, selected, s);
      if (isG81Vehicle(v) && s) return g81.place(pool, v, selected, s);
      const model = models.find(([matches]) => matches(v))?.[1] ?? g10;
      model.place(pool, v, selected, pose);
    },
    update: ((s, seconds) =>
      updateModels(all, s, seconds)) as typeof g10.update,
  };
}

function worldModels(materials: MaterialPalette) {
  const express = createWorldExpress(materials),
    cc = createWorldCc(materials),
    g10 = createWorldG10(materials),
    omk = createWorldOmk(materials),
    sml = createWorldSml(materials),
    coach = createWorldCompartmentCoaches(materials),
    pw3 = createWorldPw3(materials),
    pw = createWorldPw(materials),
    pwpost = createWorldPwPost(materials),
    t3 = createWorldT3(materials),
    t11 = createWorldT11(materials),
    g81 = createWorldG81(materials);
  const models = wagonModels(t11, t3, pw3, coach, omk, sml, pw, pwpost);
  const all = [g10, g81, cc, express, ...models.map(([, model]) => model)];
  return { g10, g81, cc, express, models, all };
}

function wagonModels(
  t11: ReturnType<typeof createWorldT11>,
  t3: ReturnType<typeof createWorldT3>,
  pw3: ReturnType<typeof createWorldPw3>,
  coach: ReturnType<typeof createWorldCompartmentCoaches>,
  omk: ReturnType<typeof createWorldOmk>,
  sml: ReturnType<typeof createWorldSml>,
  pw: ReturnType<typeof createWorldPw>,
  pwpost: ReturnType<typeof createWorldPwPost>,
) {
  return [
    [isPwVehicle, pw],
    [isPwPostVehicle, pwpost],
    [isT11Vehicle, t11],
    [isT3Vehicle, t3],
    [isPw3Vehicle, pw3],
    [isCompartmentCoach, coach],
    [isOmkVehicle, omk],
    [isSmlVehicle, sml],
  ] as const;
}

function updateModels(
  models: { update: (s: GameState, seconds: number) => boolean }[],
  s: GameState,
  seconds: number,
) {
  return models.map((model) => model.update(s, seconds)).some(Boolean);
}

export type WorldVehicleScene = ReturnType<typeof createWorldWagons>;
