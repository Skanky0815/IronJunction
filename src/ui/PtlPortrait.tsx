import { altonaNumber, ptlModels } from '../shared/ptl-geometry';
import { placedAltona, altonaPlates } from '../rendering/ptl-prussian';
import { portraitPlates } from '../rendering/loco-plates';
import { placedItv, itvLabels } from '../rendering/itv-model';
import { placedR33, r33Labels } from '../rendering/r33-model';
import { placedDxi } from '../rendering/dxi-model';
import { useEffect, useRef, useState } from 'react';
import { placedPtl, ptlLabels } from '../rendering/ptl-model';
import { BAVARIAN_LOCO_PAINT } from '../rendering/bavarian-loco-paint';
import { mountWagonPortrait } from '../rendering/g10-portrait';

function labels(
  ctx: CanvasRenderingContext2D,
  dxi: boolean,
  r33: boolean,
  itv: boolean,
  number?: string,
) {
  ctx.save();
  ctx.fillStyle = '#' + BAVARIAN_LOCO_PAINT.lettering.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h] of itv
    ? itvLabels(number).map(([text, x, , z, h]) => [text, x, z, h] as const)
    : r33
      ? r33Labels(number).map(([text, z, h]) => [text, -0.895, z, h] as const)
      : ptlLabels(number, dxi)) {
    ctx.font = 'bold ' + h + 'px Arial';
    ctx.fillText(text, x, -z);
  }
  ctx.restore();
}
type Props = {
  altona?: boolean;
  itv?: boolean;
  number?: string;
  r33?: boolean;
  dxi?: boolean;
};
function portraitLabel({ altona, itv, r33, dxi, number }: Props) {
  if (altona) return 'Seitenansicht: ' + ptlModels.preussen;
  if (itv) return 'Seitenansicht: Sächsische ' + (number || 'I TV');
  return (
    'Seitenansicht: Bayerische ' + (r33 ? 'R 3/3' : dxi ? 'D XI' : 'PtL 2/2')
  );
}
function buildPortrait({ altona, itv, r33, dxi }: Props) {
  if (altona) return placedAltona();
  if (itv) return placedItv();
  if (r33) return placedR33();
  return dxi ? placedDxi() : placedPtl();
}
export function PtlPortrait(props: Props) {
  const { altona, itv = false, r33 = false, dxi = false, number } = props;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        buildPortrait({ altona, itv, r33, dxi }),
        altona
          ? portraitPlates(altonaPlates, number ?? altonaNumber)
          : [(ctx) => labels(ctx, dxi, r33, itv, number)],
        () => setFailed(true),
      ),
    [altona, number, dxi, r33, itv],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={portraitLabel(props)}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
