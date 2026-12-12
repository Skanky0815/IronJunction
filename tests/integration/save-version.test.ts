import { expect, it } from 'vitest';
import { SAVE_VERSION, validateSave } from '../../src/persistence/save';
import { nearest } from '../../src/simulation/geometry';
import { createGame } from '../../src/simulation/fixed-timetable';

it('weist ältere Spielstände statt einer Migration ihrer Güterwagenlisten ab', () => {
  const old = { ...createGame(), version: SAVE_VERSION - 1 };
  expect(() => validateSave(old)).toThrow(/wird nicht unterstützt/);
});

it('weist einen Spielstand mit den alten Bahnsteigpositionen über die Version ab', () => {
  const current = createGame();
  const old = { ...structuredClone(current), version: 96 };
  for (const { position, platform } of old.network.stopMarkers) {
    if (!platform) continue;
    const edge = old.network.edges[position.edgeId];
    position.distance = nearest(edge.geometry, {
      x: position.direction === 1 ? 660 : 560,
      y: position.edgeId === 'g0' ? 358 : 350,
    }).distance;
  }

  expect(() => validateSave(old)).toThrow(
    /Spielstand v96 wird nicht unterstützt/,
  );
  expect(validateSave(current)).toEqual(current);
});
