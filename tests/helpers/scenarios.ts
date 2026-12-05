import { expressGameSetup } from '../../src/review/express-game-setup';
import { pwPostGameSetup } from '../../src/review/pwpost-game-setup';
import { personnelGameSetup } from '../../src/review/personnel-game-setup';
import { g81GameSetup } from '../../src/review/g81-game-setup';
import { smlGameSetup } from '../../src/review/sml-game-setup';
import { t3GameSetup } from '../../src/review/t3-game-setup';
import {
  compartmentCoachGameSetup,
  passengerPeopleGameSetup,
} from '../../src/review/compartment-coach-game-setup';
import { omkGameSetup } from '../../src/review/omk-game-setup';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { finishOrders } from './cargo';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import { coalSupplySetup } from './coal-supply';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import type { GameState } from '../../src/shared/types';
import { runCommands, runUntil, scenario } from './scenario';

function arrive(s: GameState, edgeId: string, distance: number) {
  runCommands(s, [{ type: 'driveTo', consistId: 'c1', edgeId, distance }]);
  runUntil(
    s,
    (s) =>
      !s.consists[0].journey &&
      s.consists[0].target === null &&
      s.consists[0].speed === 0,
  );
}

function toShed(s: GameState) {
  runCommands(s, [
    { type: 'interlockingMode', mode: 'automatic' },
    { type: 'reverse', consistId: 'c1' },
  ]);
  arrive(s, 'shed', s.network.edges.shed.geometry.length - 20);
}

function gravelSetup() {
  const s = quarryGameSetup();
  s.paused = false;
  return s;
}

export const scenarios = {
  expressOnTrack: expressGameSetup,
  expressInCurve: () => expressGameSetup(true),
  pwPostOnTrack: pwPostGameSetup,
  passengerPeople: passengerPeopleGameSetup,
  personnelPushed: personnelGameSetup,
  personnelPulled: () => personnelGameSetup(false, 'g10', 'gezogen'),
  personnelStopped: () => personnelGameSetup(false, 'g10', 'halt'),
  personnelTrain: () => personnelGameSetup(false, 'g10', 'zug'),
  personnelCoach: () => personnelGameSetup(true, 'c3'),
  personnelPw3: () => personnelGameSetup(true, 'pw3'),
  g81OnTrack: g81GameSetup,
  g81InCurve: () => g81GameSetup(true),
  smlOnTrack: smlGameSetup,
  pw3OnTrack: () => compartmentCoachGameSetup(),
  pw3InCurve: () => compartmentCoachGameSetup(true),
  compartmentCoaches: () => compartmentCoachGameSetup(),
  compartmentCoachesCurve: () => compartmentCoachGameSetup(true),
  g10OnTrack: g10GameSetup,
  t3OnTrack: t3GameSetup,
  omkOnTrack: omkGameSetup,
  t3AtQuarrySilo: quarryGameSetup,
  coalWagonAtBunker: () => validateSave(coalSupplySetup().s),
  coalWagonNearlyUnloaded: () => {
    const { s, wagon, order } = coalSupplySetup();
    applyCommand(s, { type: 'cargo', consistId: wagon.id });
    while (order.remaining > 0.55) tick(s);
    return validateSave(s);
  },
  t3BeforeBwWaterCrane: () =>
    scenario((s) => {
      const site = waterCraneSites(s.network).find(
        (site) => site.id === 'depot',
      )!;
      const c = s.consists[0],
        v = s.vehicles['lok-01'];
      s.interlockingMode = 'automatic';
      c.path = [{ edgeId: site.edgeId, direction: 1 }];
      c.head = site.distance - 8 + v.length / 2;
      v.water = 1500;
    }),

  t3AtBwWaterCrane: () =>
    scenario((s) => {
      runCommands(s, [{ type: 'interlockingMode', mode: 'automatic' }]);
      runCommands(s, [{ type: 'signal', signalId: 'SpDw', enabled: true }]);
      runCommands(s, [
        { type: 'driveToWaterCrane', vehicleId: 'lok-01', craneId: 'depot' },
      ]);
      runUntil(
        s,
        (s) => !s.consists[0].journey && s.consists[0].target === null,
      );
      delete s.consists[0].service;
      s.vehicles['lok-01'].water = 1500;
    }),
  t3AtCoaling: () =>
    scenario((s) => {
      const c = s.consists[0];
      c.path = [{ edgeId: 'shed', direction: 1 }];
      c.head = 100;
      s.vehicles['lok-01'].fuel = 1700;
      c.head = coalCraneGoal(s, 'lok-01', 'bw')!.distance;
    }),
  t3InEngineShed: () =>
    scenario((s) => {
      toShed(s);
      s.vehicles['lok-01'].fuel = 400;
    }),
  g81WaitingAtSignalN: () =>
    scenario((s) => {
      runCommands(s, [
        { type: 'interlockingMode', mode: 'automatic' },
        { type: 'signal', signalId: 'N', enabled: false },
        { type: 'requestFreight' },
      ]);
      runUntil(
        s,
        (s) =>
          s.freight?.phase === 'atSignal' &&
          !!s.freight.waitReason?.includes('Signal N'),
      );
    }),
  t3WithOpenWagonsAtGravelWorks: gravelSetup,
  t3BeforeWagonsOnGl2: () =>
    scenario((s) => {
      runCommands(s, [{ type: 'interlockingMode', mode: 'automatic' }]);
      arrive(s, 'g2', 300);
    }),
  t3WithLoadedWagonsAtGravelWorks: () => {
    const s = gravelSetup();
    finishOrders(s, ['wagen-01', 'wagen-02', 'wagen-03']);
    return validateSave(s);
  },
} satisfies Record<string, () => GameState>;

export type ScenarioName = keyof typeof scenarios;
