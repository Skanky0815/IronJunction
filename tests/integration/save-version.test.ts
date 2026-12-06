import { expect, it } from 'vitest';
import { SAVE_VERSION, validateSave } from '../../src/persistence/save';
import { createGame } from '../../src/simulation/fixed-timetable';

it('weist ältere Spielstände statt einer Migration ihrer Güterwagenlisten ab', () => {
  const old = { ...createGame(), version: SAVE_VERSION - 1 };
  expect(() => validateSave(old)).toThrow(/wird nicht unterstützt/);
});
