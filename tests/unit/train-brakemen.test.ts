import { describe, expect, it } from 'vitest';
import { trainBrakemenState } from '../../src/test-levels/kit-brakemen';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import {
  trainBrakeRule,
  trainBrakemen,
} from '../../src/simulation/train-brakemen';
import { manBrakes } from '../../src/simulation/brake-manning';
import { formationVehicles } from '../../src/simulation/transfer-formation-rules';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import {
  brakeCabMount,
  openBrakemanMount,
} from '../../src/rendering/brake-cab-interior';

function ownTrain() {
  const s = trainBrakemenState();
  delete s.freight;
  s.consists[0].id = 'eigener-zug';
  return s;
}

describe('Bremser im tatsächlichen Fahrzeugverband', () => {
  it('besetzt im eigenen Zug nach derselben Regel wie Übergabe und Güterzug', () => {
    const s = ownTrain(),
      c = s.consists[0];
    const crew = trainBrakemen(s, c);
    const rule = manBrakes(
      formationVehicles(c.vehicleIds.map((id) => s.vehicles[id])),
      trainBrakeRule(s),
    )!;
    expect(crew.map((mark) => mark.vehicleId)).toEqual(
      c.vehicleIds.filter((id) => rule.includes(id)),
    );
    expect(crew.length).toBeLessThan(
      c.vehicleIds.filter((id) => brakeEquipment(s.vehicles[id]).handWeight > 0)
        .length,
    );
    for (const mark of crew)
      expect(mark.toward).toBe(s.vehicles[mark.vehicleId].facing);
  });

  it.each(['shunt', 'offstage', 'ohne-lok'] as const)(
    'zeigt bei %s keine Bremser',
    (reason) => {
      const s = ownTrain(),
        c = s.consists[0];
      if (reason === 'shunt') c.movementMode = 'shunt';
      if (reason === 'offstage') c.offstage = 'Lindenau';
      if (reason === 'ohne-lok') c.vehicleIds.shift();
      expect(trainBrakemen(s, c)).toEqual([]);
    },
  );

  it('behält nach echtem Richtungswechsel Positionen und lokalen Blick zur Lok', () => {
    const s = ownTrain(),
      c = s.consists[0];
    const crew = trainBrakemen(s, c);
    const locomotiveId = c.vehicleIds[0];
    const before = new Map(vehiclePoses(s).map((pose) => [pose.id, pose]));
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.vehicleIds.at(-1)).toBe(locomotiveId);
    expect(trainBrakemen(s, c).toReversed()).toEqual(crew);
    for (const pose of vehiclePoses(s)) {
      expect(pose.x).toBeCloseTo(before.get(pose.id)!.x);
      expect(pose.y).toBeCloseTo(before.get(pose.id)!.y);
      expect(Math.cos(pose.angle)).toBeCloseTo(
        Math.cos(before.get(pose.id)!.angle),
      );
    }
  });

  it('setzt alle modellierten Bedienstände auf gemeinsame Anker und teilt feste Geometrie', () => {
    const s = ownTrain(),
      c = s.consists[0];
    const capable = c.vehicleIds.filter(
      (id) => brakeEquipment(s.vehicles[id]).handWeight > 0,
    );
    for (const [vehicleId, toward] of capable.flatMap((id) =>
      ([1, -1] as const).map((t) => [id, t] as const),
    )) {
      const v = s.vehicles[vehicleId];
      const crew = vehicleBrakemanParts(v, toward);
      const model = vehicleEntry(v)!.parts!(v);
      const mount = brakeCabMount(model) ?? openBrakemanMount(model)!;
      expect(crew).toBe(
        vehicleBrakemanParts({ ...v, id: 'anderer-wagen' }, toward),
      );
      const head = assemblyAnchor(crew, 'personnel:brakeman', 'head')!;
      for (const axis of ['x', 'y', 'z'] as const)
        expect(head[axis]).toBeCloseTo(mount.eye[axis]);
      const yaw = crew.find((part) => part.id.endsWith(':head'))!.angle;
      expect(Math.cos(yaw) * toward).toBeGreaterThan(0.9);
      expect(crew.some((part) => part.id.includes(':boot:'))).toBe(
        !brakeCabMount(model),
      );
    }
  });
});
