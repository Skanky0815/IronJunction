import { describe, expect, it } from 'vitest';
import { ccCells } from '../../src/rendering/cc-spec';
import type { CcVariant } from '../../src/rendering/cc-spec';
import { ccSeatSlots } from '../../src/rendering/cc-interior';
import { placedCcParts } from '../../src/rendering/cc-model';
import { ccPassengerParts } from '../../src/rendering/cc-passengers';
import { ccDoorDrives, ccWheelParts } from '../../src/rendering/cc-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

describe.each<CcVariant>(['cc', 'abcc'])(
  'Abteilwagen %s mit Reisenden',
  (variant) => {
    it('hält Sitze im zugehörigen Fahrgastabteil und lässt Aborte frei', () => {
      const slots = ccSeatSlots(variant),
        cells = ccCells(variant),
        parts = placedCcParts(variant);
      for (const slot of slots) {
        const cell = cells[slot.compartment];
        expect(cell.abort).toBe(false);
        expect(slot.klass).toBe(cell.class);
        expect(slot.position.x - 0.21).toBeGreaterThan(cell.start);
        expect(slot.position.x + 0.21).toBeLessThan(cell.start + cell.width);
        expect(
          assemblyAnchor(parts, 'cc:interior:' + cell.index, slot.id),
        ).toEqual(slot.position);
        for (const other of slots.filter((s) => s.id !== slot.id))
          expect(
            Math.hypot(
              slot.position.x - other.position.x,
              slot.position.y - other.position.y,
            ),
          ).toBeGreaterThan(0.45);
      }
    });
    it('erzeugt reproduzierbare Figuren mit eindeutigen Bauteilkennungen', () => {
      const first = ccPassengerParts(variant, 9, 'personenzug');
      expect(first).toEqual(ccPassengerParts(variant, 9, 'personenzug'));
      expect(new Set(first.map((p) => p.id)).size).toBe(first.length);
      expect(ccPassengerParts(variant, 0, 'personenzug')).toEqual([]);
    });
    it('öffnet nur reale Türen auf der gewählten Seite und lässt den Wagenkasten stehen', () => {
      const motion = { door: 1, doorSide: -1, wheelAngle: 0 };
      const drives = ccDoorDrives(variant, motion),
        base = placedCcParts(variant);
      const open = placedCcParts(variant, 0, drives);
      for (const cell of ccCells(variant)) {
        expect(drives['ccDoor:1:' + cell.index] ?? 0).toBe(0);
        expect(drives['ccDoor:-1:' + cell.index] ?? 0).toBe(
          cell.abort ? 0 : -Math.PI * 0.48,
        );
      }
      expect(open.find((p) => p.id === 'cc:frame')).toEqual(
        base.find((p) => p.id === 'cc:frame'),
      );
      const wheels = ccWheelParts(base, 0.3);
      expect(wheels).toHaveLength(2);
      expect(
        wheels.every(
          (p) =>
            p.shapes.length === 64 &&
            p.shapes.every((s) => s.kind === 'surface'),
        ),
      ).toBe(true);
    });
  },
);
