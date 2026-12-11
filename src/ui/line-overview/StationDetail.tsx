import type { IndustryId } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { IndustryBody } from '../economy/IndustryDialog';
import { NeighbourTile } from '../freight/NeighbourTile';
import { dialectOf } from '../radio/voice-option';
import type { OverviewLine } from './line-overview-view';

export function StationDetail(props: { ctx: AppCtx; line: OverviewLine }) {
  const { ctx, line } = props;
  const id: IndustryId = line.neighbourId;
  return (
    <div className="line-station-detail">
      <h3>
        {line.name} <small>{line.load}</small>
      </h3>
      <IndustryBody
        state={ctx.state}
        id={id}
        dialect={dialectOf(ctx.state, ctx.ui.view.regionalVoice)}
        serviceTile={<NeighbourTile ctx={ctx} id={id} />}
      />
    </div>
  );
}
