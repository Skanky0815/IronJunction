import {
  moveWagonToTrack,
  YARD_MOVE_TIME,
} from '../../simulation/neighbour-yard-work';
import { returnState } from './e2e-rueckfahrt';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'nachbarbetrieb-vorschau',
  title: { name: 'Falkenried', kind: 'Rangieren und Rückfahrt beim Nachbarn' },
  build: () => {
    const state = returnState();
    const trip = state.transfers.trips[0];
    trip.draft = {
      locomotiveId: trip.locomotiveId,
      neighbourId: trip.neighbourId,
      departure: state.time,
      returnDeparture: state.time + 600,
    };
    trip.arrivedAt = state.time - YARD_MOVE_TIME;
    trip.orderedAt = trip.departedAt = trip.arrivedAt;
    state.interlockingMode = 'manual';
    const nm = state.transfers.parkedWagons.find(
      (w) => w.vehicleId === 'reserve-westhafen-60201',
    )!;
    nm.track = 'G3';
    moveWagonToTrack(state, nm, 'F1');
    return state;
  },
};
