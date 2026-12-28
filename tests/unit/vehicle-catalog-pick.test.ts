import { afterEach, describe, expect, it } from 'vitest';
import { project, setViewAngle } from '../../src/rendering/modular/assembly';
import { VEHICLE_CATALOG } from '../../src/rendering/vehicle-catalog';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { pickSelection } from '../../src/rendering/world-view-pick';
import { levels } from '../../src/test-levels/levels/e2e-fahrzeugkatalog';
import { hitPoints, vehicleTargets } from '../helpers/vehicle-targets';

const LAB_ONLY_KINDS = ['r33', 'dxi', 'local', 'gwl', 'pwpostl'];
const VIEWS = [Math.PI / 4, (-3 * Math.PI) / 4];
const SCALES = [2.88, 16];

afterEach(() => setViewAngle(0));

describe('vehicle catalog on the map', () => {
  it.each(levels())('$id: every vehicle variant is hit', ({ build }) => {
    const s = build();
    const targets = vehicleTargets(s);
    expect(targets.length).toBeGreaterThan(0);
    for (const view of VIEWS) {
      setViewAngle(view);
      for (const pose of targets)
        for (const at of hitPoints(s, pose))
          for (const scale of SCALES)
            expect(
              pickSelection(s, project(at), scale),
              `${s.vehicles[pose.id].model} ${view} ${scale}`,
            ).toEqual({ kind: 'vehicle', id: pose.id });
    }
  });

  it('covers every vehicle kind that is not lab-only', () => {
    const kinds = new Set<string>(
      levels().flatMap(({ build }) => {
        const s = build();
        return vehicleTargets(s).map((p) => vehicleKind(s.vehicles[p.id])!);
      }),
    );
    const missing = Object.keys(VEHICLE_CATALOG).filter(
      (kind) => !kinds.has(kind) && !LAB_ONLY_KINDS.includes(kind),
    );
    expect(missing).toEqual([]);
  });
});
