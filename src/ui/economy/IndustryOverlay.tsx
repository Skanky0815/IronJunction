import type { IndustryId } from '../../shared/types';
import { industryView } from '../../rendering/industry-focus';
import type { AppCtx } from '../app/derive';
import { dialectOf } from '../radio/voice-option';
import { IndustryDialog } from './IndustryDialog';
import { NeighbourTile } from '../freight/NeighbourTile';

export function IndustryOverlay({ ctx, id }: { ctx: AppCtx; id: IndustryId }) {
  const { panels } = ctx.ui;
  const view = industryView(ctx.state.network, id);
  const focus = view
    ? () => {
        panels.setIndustryDialog(null);
        ctx.controls.current?.focus(view.point, view.scale, view.center);
      }
    : undefined;
  return (
    <IndustryDialog
      state={ctx.state}
      id={id}
      dialect={dialectOf(ctx.state, ctx.ui.view.regionalVoice)}
      serviceTile={<NeighbourTile ctx={ctx} id={id} />}
      onFocus={focus}
      onClose={() => panels.setIndustryDialog(null)}
      onChange={panels.setIndustryDialog}
    />
  );
}
