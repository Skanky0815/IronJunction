import { placedDii, diiLabels } from '../rendering/dii-model';
import { placedGt44, gt44Labels } from '../rendering/gt44-model';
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
  { dii, gt44, itv, r33, dxi = false, number }: Props,
) {
  ctx.save();
  ctx.fillStyle = '#' + BAVARIAN_LOCO_PAINT.lettering.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h] of dii
    ? diiLabels(number)
    : gt44
      ? gt44Labels(number).map(([text, x, , z, h]) => [text, x, z, h] as const)
      : itv
        ? itvLabels(number).map(([text, x, , z, h]) => [text, x, z, h] as const)
        : r33
          ? r33Labels(number).map(
              ([text, z, h]) => [text, -0.895, z, h] as const,
            )
          : ptlLabels(number, dxi)) {
    ctx.font = 'bold ' + h + 'px Arial';
    ctx.fillText(text, x, -z);
  }
  ctx.restore();
}
type Props = {
  dii?: boolean;
  gt44?: boolean;
  altona?: boolean;
  itv?: boolean;
  number?: string;
  r33?: boolean;
  dxi?: boolean;
};
function portraitLabel({ dii, gt44, altona, itv, r33, dxi, number }: Props) {
  if (gt44) return 'Seitenansicht: Bayerische ' + (number || 'Gt 2×4/4 · 5751');
  if (altona) return 'Seitenansicht: ' + ptlModels.preussen;
  if (itv) return 'Seitenansicht: Sächsische ' + (number || 'I TV');
  return (
    'Seitenansicht: Bayerische ' +
    (dii ? 'D II' : r33 ? 'R 3/3' : dxi ? 'D XI' : 'PtL 2/2')
  );
}
function buildPortrait({ dii, gt44, altona, itv, r33, dxi }: Props) {
  if (gt44) return placedGt44();
  if (altona) return placedAltona();
  if (itv) return placedItv();
  if (dii) return placedDii();
  if (r33) return placedR33();
  return dxi ? placedDxi() : placedPtl();
}
export function PtlPortrait(props: Props) {
  const { dii, gt44, altona, itv, r33, dxi, number } = props;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        buildPortrait({ dii, gt44, altona, itv, r33, dxi }),
        altona
          ? portraitPlates(altonaPlates, number ?? altonaNumber)
          : [(ctx) => labels(ctx, { dii, gt44, itv, r33, dxi, number })],
        () => setFailed(true),
      ),
    [dii, gt44, altona, number, dxi, r33, itv],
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
