import { operatingRegion } from '../../levels/regions';
import { shortTrack } from '../../shared/level-interlocking';
import { useState } from 'react';
import type { GameState } from '../../shared/types';
import { activeIndustries } from '../../simulation/industries';
import { occupancy } from '../../simulation/track';
import type { AppCtx } from '../app/derive';
import { SectionHeading, SubHeading } from '../common/DetailHeading';
import { IndustryTabs } from '../economy/IndustryDialog';
import { Track } from '../freight/NeighbourYardStatus';
import { GraphStationDetail } from './PlaceDetail';
import { StationIndustry } from './StationDetail';

function LocalTracks({ state }: { state: GameState }) {
  const tracks = localTracks(state);
  const longest = Math.max(...tracks.map((t) => t.length));
  const occupied = occupancy(state);
  return (
    <section className="yard-status">
      <SubHeading>Gleise</SubHeading>
      <ul>
        {tracks.map((track) => (
          <Track
            key={track.id}
            track={track}
            longest={longest}
            loads={occupied
              .filter((x) => x.edgeId === track.edge)
              .map((x) => {
                const vehicle = state.vehicles[x.vehicleId];
                return {
                  kind: vehicle.kind === 'locomotive' ? 'train' : 'wagon',
                  text: vehicle.number,
                  length: x.high - x.low,
                };
              })}
          />
        ))}
      </ul>
    </section>
  );
}

export function LocalStation({ ctx, id }: { ctx: AppCtx; id: string }) {
  const { state } = ctx;
  const [site, select] = useState(
    () => activeIndustries(state).find((i) => !i.external)?.id,
  );
  return (
    <div className="line-station-detail">
      <GraphStationDetail
        id={id}
        home
        region={state.region ? operatingRegion(state) : undefined}
      />
      <LocalTracks state={state} />
      {site && (
        <>
          <SectionHeading>Betriebe</SectionHeading>
          <IndustryTabs state={state} id={site} onChange={select} />
          <StationIndustry ctx={ctx} id={site} key={site} />
        </>
      )}
    </div>
  );
}

function localTracks(state: GameState) {
  return [
    ...new Set(
      state.network.stations?.flatMap((x) => [
        ...x.trackIds,
        ...x.freightTrackIds,
      ]),
    ),
  ].map((id) => ({
    id: shortTrack(state.network, id),
    edge: id,
    length: state.network.edges[id].geometry.length,
  }));
}
