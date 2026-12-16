import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';

it('stellt die leeren Nachbarwagen auf ihren Startgleisen ab und erhält den Bestand beim Laden', () => {
  const state = createWorld();
  const wagons = state.transfers.parkedWagons.map(
    ({ neighbourId, track, vehicleId }) => ({
      neighbourId,
      track,
      number: state.vehicles[vehicleId].number,
    }),
  );
  expect(wagons).toEqual([
    { neighbourId: 'westhafen', track: 'F1', number: 'Nm 60201' },
    { neighbourId: 'westhafen', track: 'G4', number: 'SSml 60202' },
    { neighbourId: 'westhafen', track: 'G4', number: 'Omk 60203' },
    { neighbourId: 'lindenau', track: 'L5', number: 'Omk 60301' },
    { neighbourId: 'lindenau', track: 'L4', number: 'Sml (Ru) 60302' },
    { neighbourId: 'lindenau', track: 'L4', number: 'G 60303' },
  ]);
  expect(
    state.consists.filter((c) => !c.offstage).flatMap((c) => c.vehicleIds),
  ).toHaveLength(7);
  expect(validateSave(state)).toEqual(state);
});
