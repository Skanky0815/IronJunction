import type { IndustryId } from '../../shared/types';
import { industryFocusPoint } from '../../rendering/industry-focus';
import type { AppCtx } from '../app/derive';
import { dialectOf } from '../radio/voice-option';
import { IndustryDialog } from './IndustryDialog';
import { NeighbourTile } from '../freight/NeighbourTile';

const FOCUS_SCALE = 6;

export function IndustryOverlay({ ctx, id }: { ctx: AppCtx; id: IndustryId }) {
  const { panels } = ctx.ui;
  const point = industryFocusPoint(ctx.state.network, id);
  const focus = point
    ? () => {
        panels.setIndustryDialog(null);
        ctx.controls.current?.focus(point, FOCUS_SCALE);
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
