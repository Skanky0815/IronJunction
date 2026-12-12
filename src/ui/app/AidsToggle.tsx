import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';
import { setViewAids, viewAids } from './view-aids';

export function AidsToggle({ ctx }: { ctx: AppCtx }) {
  const aids = viewAids(ctx),
    enabled = aids.some(Boolean);
  const status = aids.every(Boolean) ? 'An' : enabled ? 'Teilweise an' : 'Aus';
  return (
    <ViewToggle
      label="Alle Hilfsmarkierungen"
      text={`Hilfsmarkierungen · ${status}`}
      checked={enabled}
      onToggle={() => setViewAids(ctx, !enabled)}
      onSwipe={(value) => setViewAids(ctx, value)}
    />
  );
}
