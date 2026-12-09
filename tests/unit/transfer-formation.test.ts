import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { standardVariant } from '../../src/simulation/vehicle-variants';
import {
  transferFormation,
  availableBrakemen,
  approveTransferFormation,
} from '../../src/simulation/transfer-formation';
import { tailViolation } from '../../src/simulation/transfer-formation-rules';
import { tailAxleAllowance } from '../../src/simulation/transfer-tail-rule';
import { reverseConsist } from '../../src/simulation/engine-coupling';

function formation(keys: string[]) {
  const s = createWorld();
  const c = s.consists.find((c) => c.id === 'c1')!;
  keys.forEach((key, index) => {
    const id = `test-${index}`;
    s.vehicles[id] = wagonVehicle(
      wagonClasses.find((v) => v.key === key)!,
      { id, number: id, owner: 'Test' },
      { ...standardVariant, brakeCab: key !== 'pwg' },
    );
    c.vehicleIds.push(id);
  });
  return { s, c };
}

const codes = (report: ReturnType<typeof transferFormation>) =>
  report.violations.map((v) => v.code);

describe('Zugbildung eigener Übergaben', () => {
  it('verlangt Pwg direkt hinter der Lok und nimmt den tatsächlichen Verband', () => {
    const { s, c } = formation(['g', 'pwg']);
    expect(codes(transferFormation(s, c, 'lindenau'))).toContain('pwg');
    c.vehicleIds = [c.vehicleIds[0], c.vehicleIds[2], c.vehicleIds[1]];
    expect(codes(transferFormation(s, c, 'lindenau'))).not.toContain('pwg');
    const key = transferFormation(s, c, 'lindenau').key;
    reverseConsist(s, c);
    expect(transferFormation(s, c, 'lindenau').key).toBe(key);
  });

  it('rechnet nur besetzte Handbremsen an und bewertet Ladungsgewicht', () => {
    const { s, c } = formation(['pwg', 'g', 'g']);
    const full = transferFormation(s, c, 'lindenau', availableBrakemen(s, c));
    const emptyCrew = transferFormation(s, c, 'lindenau', []);
    expect(full.brakes.brakeWeight - emptyCrew.brakes.brakeWeight).toBeCloseTo(
      30,
    );
    expect(emptyCrew.brakemen).toEqual([]);
    expect(emptyCrew.crewCost).toBe(0);
    expect(full.crewCost).toBe(15);
    s.vehicles['test-1'].load = 15;
    expect(
      transferFormation(s, c, 'lindenau', availableBrakemen(s, c)).brakes
        .requiredWeight,
    ).toBeCloseTo(full.brakes.requiredWeight + 4.5);
  });

  it('verlangt ausdrückliche Zustimmung und lehnt veraltete oder fremde Besetzungen ab', () => {
    const { s, c } = formation(['g']);
    const report = transferFormation(s, c, 'lindenau');
    const approval = {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: true,
    };
    expect(() => approveTransferFormation(s, c, 'lindenau')).toThrow(
      /ausdrücklich/,
    );
    expect(
      approveTransferFormation(s, c, 'lindenau', approval).acceptViolations,
    ).toBe(true);
    expect(() =>
      approveTransferFormation(s, c, 'lindenau', {
        ...approval,
        brakemen: ['unbekannt'],
      }),
    ).toThrow(/geändert/);
    s.vehicles['test-0'].load++;
    expect(() => approveTransferFormation(s, c, 'lindenau', approval)).toThrow(
      /geändert/,
    );
  });

  it('lässt Lz frei und unterscheidet Bremsverteilung von Gesamtgewicht', () => {
    const light = formation([]);
    expect(transferFormation(light.s, light.c, 'lindenau').violations).toEqual(
      [],
    );
    const { s, c } = formation(['pwg', 'g', 'g', 'g', 'g', 'g']);
    const report = transferFormation(s, c, 'lindenau', ['test-0']);
    expect(codes(report)).toContain('distribution');
    expect(codes(report)).not.toContain('pwg');
  });

  it('wendet Schlussbremsregeln nach Zielgefälle und Geschwindigkeit an', () => {
    const { s, c } = formation(['pwg', 'g']);
    const wagons = c.vehicleIds.map((id) => s.vehicles[id]);
    expect(tailViolation(wagons, ['test-0'], 6, 30)).toMatchObject([
      { code: 'tail' },
    ]);
    expect(tailViolation(wagons, ['test-1'], 6, 30)).toEqual([]);
    expect(tailAxleAllowance(2, 0, 30)).toBe(16);
    expect(tailAxleAllowance(2, 5, 60)).toBe(6);
    const base = transferFormation(s, c, 'lindenau').brakes.requiredWeight;
    s.network.lines.forEach((line) => {
      line.freightBraking = { speedKmh: 40, gradientPermille: 6 };
    });
    expect(
      transferFormation(s, c, 'lindenau', availableBrakemen(s, c)).brakes
        .requiredWeight,
    ).toBeGreaterThan(base);
  });
});
