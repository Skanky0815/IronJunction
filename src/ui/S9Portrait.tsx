import { placedS36, s36Plates } from '../rendering/s36-model';
import { useEffect, useRef, useState } from 'react';
import { placedS9Parts, s9DisplayOffset } from '../rendering/s9-model';
import { portraitPlates } from '../rendering/loco-plates';
import { S9_NUMBER, S9_PLAQUES } from '../rendering/s9-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function S9Portrait({ bayern = false }: { bayern?: boolean }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        bayern ? placedS36() : placedS9Parts(),
        bayern
          ? [paintS36Plates]
          : portraitPlates(S9_PLAQUES, S9_NUMBER, s9DisplayOffset('model')),
        () => setFailed(true),
      ),
    [bayern],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={
        bayern
          ? 'Seitenansicht: Bayerische S 3/6 mit Tender'
          : 'Seitenansicht: Preußische S 9 mit Tender'
      }
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function paintS36Plates(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#efcc80';
  for (const [text, x, , z, width, height] of s36Plates) {
    ctx.font = 'bold ' + height + 'px Arial';
    ctx.fillText(text, x, -z, width);
  }
}
