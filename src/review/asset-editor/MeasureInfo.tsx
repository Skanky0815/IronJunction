import { useEditor, formatMm } from './editor-context';
import { gapBetween, nearestPart } from './editor-geometry';

export function MeasureInfo() {
  const { state, derived, asset } = useEditor();
  const own = state.selected ? derived.bounds.get(state.selected) : null;
  if (!own) return null;
  const neighbour = nearestPart(derived.bounds, state.selected!);
  const target = state.measureTarget
    ? derived.bounds.get(state.measureTarget)
    : null;
  const short = (id: string) => id.replace(asset.partPrefix, '');
  return (
    <div className="measure-info">
      <h3>Messen</h3>
      <dl>
        <dt>Unterkante über SO</dt>
        <dd>{formatMm(own.min.z)} mm</dd>
        {neighbour && <dt>Nächstes Teil</dt>}
        {neighbour && (
          <dd>
            {short(neighbour.id)} · {formatMm(neighbour.gap.distance)} mm
          </dd>
        )}
        {target && <dt>Abstand zu {short(state.measureTarget!)}</dt>}
        {target && <dd>{formatMm(gapBetween(own, target).distance)} mm</dd>}
      </dl>
    </div>
  );
}
