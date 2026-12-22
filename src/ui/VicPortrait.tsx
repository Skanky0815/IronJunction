import { VIC } from '../shared/vic-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedVic } from '../rendering/vic-model';
import { vicNumber } from '../rendering/vic-signs';
import { mountWagonPortrait } from '../rendering/g10-portrait';

function paintNumber(ctx: CanvasRenderingContext2D, number: string) {
  const { x, z, text, size } = vicNumber(number);
  ctx.save();
  ctx.fillStyle = '#ffe6ae';
  ctx.font = 'bold ' + size + 'px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, -z, 0.76);
  ctx.restore();
}
export function VicPortrait({ number = VIC.serial }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedVic(),
        [(ctx) => paintNumber(ctx, number)],
        () => setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: Badische ' + number}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
