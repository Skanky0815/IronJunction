import { useEffect, useRef, useState } from 'react';
import { placedPtl, ptlLabels } from '../rendering/ptl-model';
import { BAVARIAN_LOCO_PAINT } from '../rendering/bavarian-loco-paint';
import { mountWagonPortrait } from '../rendering/g10-portrait';

function labels(ctx: CanvasRenderingContext2D, number?: string) {
  ctx.save();
  ctx.fillStyle = '#' + BAVARIAN_LOCO_PAINT.lettering.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h] of ptlLabels(number)) {
    ctx.font = 'bold ' + h + 'px Arial';
    ctx.fillText(text, x, -z);
  }
  ctx.restore();
}
export function PtlPortrait({ number }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPtl(),
        [(ctx) => labels(ctx, number)],
        () => setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Bayerische PtL 2/2"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
