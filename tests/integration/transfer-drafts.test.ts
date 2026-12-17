import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import {
  forecastReturnDeparture,
  returnYardTime,
} from '../../src/simulation/transfer-time-forecast';
import { lineOfPortal } from '../../src/simulation/virtual-line-dispatch';

const locomotiveId = 'lok-01';

function setup() {
  const state = loadingWorld();
  const consist = state.consists.find((c) =>
    c.vehicleIds.includes(locomotiveId),
  )!;
  consist.path = [{ edgeId: 'g4', direction: 1 }];
  consist.head = 180;
  const draft = {
    locomotiveId,
    neighbourId: 'westhafen',
    departure: 10 * 3600,
    returnDeparture: 11 * 3600,
  };
  applyCommand(state, { type: 'saveTransferDraft', draft });
  return { state, consist, draft };
}

it('hält den Sonderfahrtentwurf über Speichern und Sollzeit ohne Nebenwirkungen offen', () => {
  const { state, draft } = setup();
  const reopened = validateSave(structuredClone(state));
  reopened.time = draft.departure + 0.1;
  tick(reopened);
  expect(reopened.transfers.drafts).toEqual([draft]);
  expect(reopened.transfers.trips).toHaveLength(0);
  expect(reopened.reservations).toHaveLength(0);
  expect(lineOfPortal(reopened, 'west').accepted).toHaveLength(0);
});

it('übernimmt die Sollzeit bei der Anmeldung und sichert das Gleis erst auf Anfrage', () => {
  const { state, consist, draft } = setup();
  const line = lineOfPortal(state, 'west');
  applyCommand(state, {
    type: 'departTransfer',
    consistId: consist.id,
    neighbourId: draft.neighbourId,
  });
  const trip = state.transfers.trips[0];
  expect(trip?.draft).toEqual(draft);
  expect(state.transfers.drafts).toHaveLength(0);
  expect(line.accepted).toHaveLength(0);
  expect(
    state.timetable.entries.find((r) => r.number === trip.train.number)
      ?.plannedDeparture,
  ).toBe(draft.departure);
  applyCommand(state, { type: 'offerTransfer', tripId: trip.id });
  expect(trip.tracks).toEqual({ receiving: 'G1', setOut: null });
  expect(line.accepted).toEqual([consist.id]);
  expect(line.direction).toBe('neutral');
  expect(
    validateSave(structuredClone(state)).transfers.trips[0].tracks,
  ).toEqual(trip.tracks);
  applyCommand(state, { type: 'cancelTransfer', locomotiveId });
  expect(line.accepted).toHaveLength(0);
  expect(state.transfers.trips).toHaveLength(0);
});

it('rechnet ab tatsächlicher Ankunft mit der Rangierzeit und lässt die Sollzeit stehen', () => {
  const { state, consist, draft } = setup();
  applyCommand(state, {
    type: 'departTransfer',
    consistId: consist.id,
    neighbourId: draft.neighbourId,
  });
  const trip = state.transfers.trips[0];
  state.time = draft.returnDeparture! + 180;
  trip.phase = 'arrived';
  trip.arrivedAt = state.time;
  expect(forecastReturnDeparture(state, trip)).toBe(
    trip.arrivedAt + returnYardTime(trip),
  );
  expect(trip.draft?.returnDeparture).toBe(draft.returnDeparture);
});
