import { useEffect, useRef, useState } from 'react';
import { placedG10lParts, g10lDisplayOffset } from '../rendering/g10l-model';
import { portraitPlates } from '../rendering/loco-plates';
import { G10L_NUMBER, G10L_PLAQUES } from '../rendering/g10l-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function G10lPortrait({ number = G10L_NUMBER }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedG10lParts(),
        portraitPlates(G10L_PLAQUES, number, g10lDisplayOffset('model')),
        () => setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische G 10 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
