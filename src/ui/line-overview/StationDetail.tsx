import { StationContact } from './StationContact';
import { PortIndustries } from './PortIndustries';
import { freightNeighbours } from '../../simulation/level-freight';
import type { AppCtx } from '../app/derive';
import { IndustryBody } from '../economy/IndustryDialog';
import { NeighbourTile } from '../freight/NeighbourTile';
import { industryPerson } from '../economy/industry-greeting';
import { stateLevel } from '../../levels/catalog';
import { dialectOf } from '../radio/voice-option';
import type { OverviewLine } from './line-overview-view';

export function StationDetail(props: { ctx: AppCtx; line: OverviewLine }) {
  const { ctx, line } = props;
  const id = ctx.state.economy.industries.find(
    (i) => i.id === line.neighbourId,
  )?.id;
  const ownYard = freightNeighbours(ctx.state).some((n) => n === id);
  return (
    <div className="line-station-detail">
      <h3>
        {line.name} {!ownYard && <small>{line.load}</small>}
      </h3>
      {id ? (
        <StationIndustry ctx={ctx} id={id} />
      ) : (
        <>
          <StationContact id={line.neighbourId} />
          <p>
            {line.trains.length} Züge auf der Strecke · {line.offers.length}{' '}
            angeboten
          </p>
        </>
      )}
    </div>
  );
}

export function StationIndustry({ ctx, id }: { ctx: AppCtx; id: string }) {
  const port = ctx.state.linked?.freightRun?.port;
  if (id === 'westhafen' && port)
    return (
      <>
        <StationContact id={id} />
        <NeighbourTile ctx={ctx} id={id} />
        <PortIndustries state={ctx.state} port={port} />
      </>
    );
  const contact = industryPerson(id, ctx.state);
  const greeting = contact && stateLevel(ctx.state)?.voices.greetings[contact];
  const transfers = ctx.state.network.stations?.some(
    (station) => station.freightTrackIds.length > 0,
  );
  return (
    <>
      {!greeting && <StationContact id={id} />}
      <IndustryBody
        state={ctx.state}
        id={id}
        dialect={dialectOf(ctx.state, ctx.ui.view.regionalVoice)}
        serviceTile={transfers && <NeighbourTile ctx={ctx} id={id} />}
      />
    </>
  );
}
