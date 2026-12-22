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
  number?: string,
) {
  ctx.save();
  ctx.fillStyle = '#' + BAVARIAN_LOCO_PAINT.lettering.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h] of r33
    ? r33Labels(number).map(([text, z, h]) => [text, -0.895, z, h] as const)
    : ptlLabels(number, dxi)) {
    ctx.font = 'bold ' + h + 'px Arial';
    ctx.fillText(text, x, -z);
  }
  ctx.restore();
}
type Props = { number?: string; r33?: boolean; dxi?: boolean };
export function PtlPortrait({ number, dxi = false, r33 = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        r33 ? placedR33() : dxi ? placedDxi() : placedPtl(),
        [(ctx) => labels(ctx, dxi, r33, number)],
        () => setFailed(true),
      ),
    [number, dxi, r33],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={
        r33
          ? 'Seitenansicht: Bayerische R 3/3'
          : dxi
            ? 'Seitenansicht: Bayerische D XI'
            : 'Seitenansicht: Bayerische PtL 2/2'
      }
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
