import { placedDxi } from '../rendering/dxi-model';
import { useEffect, useRef, useState } from 'react';
import { placedPtl, ptlLabels } from '../rendering/ptl-model';
import { BAVARIAN_LOCO_PAINT } from '../rendering/bavarian-loco-paint';
import { mountWagonPortrait } from '../rendering/g10-portrait';

function labels(ctx: CanvasRenderingContext2D, dxi: boolean, number?: string) {
  ctx.save();
  ctx.fillStyle = '#' + BAVARIAN_LOCO_PAINT.lettering.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h] of ptlLabels(number, dxi)) {
    ctx.font = 'bold ' + h + 'px Arial';
    ctx.fillText(text, x, -z);
  }
  ctx.restore();
}
type Props = { number?: string; dxi?: boolean };
export function PtlPortrait({ number, dxi = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        dxi ? placedDxi() : placedPtl(),
        [(ctx) => labels(ctx, dxi, number)],
        () => setFailed(true),
      ),
    [number, dxi],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={
        dxi
          ? 'Seitenansicht: Bayerische D XI'
          : 'Seitenansicht: Bayerische PtL 2/2'
      }
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
