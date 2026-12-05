import { slipSwitchIds } from '../../src/rendering/tracks/slip/slip-map-frame';
import { createWorld } from '../../src/simulation/world';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import {
  turnoutDriveSide,
  turnoutEquipmentAnchors,
} from '../../src/rendering/tracks/turnout-anchors';
import { point } from '../../src/rendering/modular/assembly';
import { describe, expect, it } from 'vitest';
import { mechanicalDriveModel } from '../../src/rendering/tracks/mechanical-drive-model';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';
import { stretcherModel } from '../../src/rendering/tracks/stretcher-model';
import { tongueBranchTravel } from '../../src/rendering/tracks/tongue-motion';
import { transform } from '../../src/rendering/modular/assembly';

describe('mechanischer Antrieb an der vorhandenen Stellstange', () => {
  it('hält Kartenlaternen neben dem Antrieb frei und Handweichen am bisherigen Stellbock', () => {
    const n = createWorld().network,
      slips = slipSwitchIds(n);
    for (const sw of n.switches.filter((x) => !slips.has(x.id))) {
      const ground = switchLanternPlacement(n, sw).ground;
      if (sw.hand) {
        expect(turnoutEquipmentAnchors(n, sw).lantern).toMatchObject(ground);
        continue;
      }
      const model = mechanicalDriveModel(n, sw, turnoutDriveSide(n, sw), null);
      const local = transform(
        point(ground.x - model.origin.x, ground.y - model.origin.y),
        point(),
        -model.yaw,
      );
      expect(
        local.x < -0.4 || local.x > 0.4 || local.y < -0.1 || local.y > 0.75,
        sw.id,
      ).toBe(true);
    }
  });

  it('hält den Zahnstangenanschluss auch während des Zungennachlaufs am wirklichen Stangenende', () => {
    for (const branch of [false, true])
      for (const turnout of [-1, 1] as const)
        for (const side of ['left', 'right'] as const)
          for (const elapsed of [0, 0.18, 0.45, 0.9, 1.2]) {
            const n = turnoutStudyNetwork(turnout, branch),
              sw = n.switches[0];
            const model = mechanicalDriveModel(n, sw, side, elapsed);
            const actual = transform(model.connection, model.origin, model.yaw);
            const rod = stretcherModel(
              n,
              sw,
              [
                tongueBranchTravel(sw, elapsed, 0),
                tongueBranchTravel(sw, elapsed, 1),
              ],
              side,
            );
            expect(actual.x).toBeCloseTo(rod.driveAnchor.x, 9);
            expect(actual.y).toBeCloseTo(rod.driveAnchor.y, 9);
            expect(actual.z).toBeCloseTo(rod.driveAnchor.z, 9);
          }
  });

  it('hält Gehäuse und Drahtzuganschlüsse beim Umstellen fest und bewegt die offene Mechanik', () => {
    for (const side of ['left', 'right'] as const) {
      const a = turnoutStudyNetwork(-1, false),
        b = turnoutStudyNetwork(-1, true);
      const straight = mechanicalDriveModel(a, a.switches[0], side, null);
      const branch = mechanicalDriveModel(b, b.switches[0], side, null);
      expect(branch.origin).toEqual(straight.origin);
      expect(branch.yaw).toBe(straight.yaw);
      expect(branch.anchors.wireIn).toEqual(straight.anchors.wireIn);
      expect(branch.anchors.wireOut).toEqual(straight.anchors.wireOut);
      const find = (model: typeof straight, id: string) =>
        model.parts.find((part) => part.id === id)!;
      expect(find(branch, 'drive-protective-hood')).toEqual(
        find(straight, 'drive-protective-hood'),
      );
      expect(find(branch, 'drive-rack').origin).not.toEqual(
        find(straight, 'drive-rack').origin,
      );
      expect(find(branch, 'drive-drum').yaw).not.toBe(
        find(straight, 'drive-drum').yaw,
      );
    }
  });
});
