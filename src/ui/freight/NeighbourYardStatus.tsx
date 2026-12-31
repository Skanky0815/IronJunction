import type { GameState, TransferTrip } from '../../shared/types';
import {
  neighbourYard,
  type YardTrack,
} from '../../simulation/neighbour-yard-layout';
import {
  freightYardTrack,
  setOutLength,
  usesReceivingTrack,
} from '../../simulation/neighbour-yard';
import { consistLength } from '../../simulation/track';
import { SubHeading } from '../common/DetailHeading';
import { trainLabel } from '../../simulation/train-numbers';

type Props = { state: GameState; neighbourId: string };
type Load = {
  kind: 'wagon' | 'train' | 'booked';
  text: string;
  length: number;
};

function lengthOf(state: GameState, consistId: string) {
  const consist = state.consists.find((c) => c.id === consistId);
  return consist ? consistLength(state, consist) : 0;
}

function tripLoads(
  state: GameState,
  trip: TransferTrip,
  track: string,
): Load[] {
  const label = trainLabel(trip.train) ?? '';
  const coming = trip.phase === 'ordered' || trip.phase === 'departed';
  if (trip.tracks?.receiving === track)
    return [
      {
        kind: coming ? 'booked' : 'train',
        text: coming ? `frei für ${label}` : label,
        length: lengthOf(state, trip.consistId),
      },
    ];
  return trip.tracks?.setOut === track && coming
    ? [
        {
          kind: 'booked',
          text: `Absetzen für ${label}`,
          length: setOutLength(state, trip),
        },
      ]
    : [];
}

function parkedLoads({ state, neighbourId }: Props, track: string): Load[] {
  return state.transfers.parkedWagons
    .filter((w) => w.neighbourId === neighbourId)
    .flatMap(({ vehicleId, move, ...w }): Load[] => {
      const { number, length } = state.vehicles[vehicleId];
      if (
        w.track === track &&
        state.linked?.freightRun?.relay?.wagons.includes(vehicleId)
      )
        return [{ kind: 'booked', text: 'Reserviert für ' + number, length }];
      if (move?.to === track)
        return [{ kind: 'booked', text: `Reserviert für ${number}`, length }];
      if (w.track !== track) return [];
      const text = move ? `${number} rollt nach ${move.to}` : number;
      return [{ kind: 'wagon', text, length }];
    });
}

function trackLoads(p: Props, track: string): Load[] {
  const { state, neighbourId } = p;
  const trips = state.transfers.trips.filter(
    (t) => t.neighbourId === neighbourId && usesReceivingTrack(state, t),
  );
  const freight: Load[] =
    freightYardTrack(state, neighbourId) === track
      ? [
          {
            kind: 'train',
            text: 'Übergabe',
            length: lengthOf(state, state.freight!.consistId),
          },
        ]
      : [];
  return [
    ...trips.flatMap((trip) => tripLoads(state, trip, track)),
    ...freight,
    ...parkedLoads(p, track),
  ];
}

function summary(loads: Load[]) {
  const wagons = loads.filter((l) => l.kind === 'wagon').length;
  const other = loads.filter((l) => l.kind !== 'wagon').map((l) => l.text);
  return (
    [...other, wagons && `${wagons} Wagen`].filter(Boolean).join(' · ') ||
    'frei'
  );
}

export function Track(p: {
  track: Pick<YardTrack, 'id' | 'length'>;
  longest: number;
  loads: Load[];
}) {
  const { track, longest, loads } = p;
  const percent = (part: number, of: number) => `${(part / of) * 100}%`;
  return (
    <li title={loads.map((l) => l.text).join(' · ') || undefined}>
      <b>{track.id}</b>
      <span className="yard-rail">
        <span style={{ width: percent(track.length, longest) }}>
          {loads.map((l) => (
            <i
              key={l.text}
              className={`is-${l.kind}`}
              style={{ width: percent(l.length, track.length) }}
            />
          ))}
        </span>
      </span>
      <small>{summary(loads)}</small>
    </li>
  );
}

export function NeighbourYardStatus(p: Props) {
  const tracks = neighbourYard(p.neighbourId);
  if (!tracks.length) return null;
  const longest = Math.max(...tracks.map((track) => track.length));
  return (
    <section className="yard-status">
      <SubHeading>Gleise</SubHeading>
      <ul>
        {tracks.map((track) => (
          <Track
            key={track.id}
            {...{ track, longest }}
            loads={trackLoads(p, track.id)}
          />
        ))}
      </ul>
    </section>
  );
}
