import { useEffect, useRef, useState } from 'react';
import { placedS1Parts, s1DisplayOffset } from '../rendering/s1-model';
import { portraitPlates } from '../rendering/loco-plates';
import { S1_NUMBER, S1_PLAQUES } from '../rendering/s1-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function S1Portrait({ number = S1_NUMBER }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedS1Parts(),
        portraitPlates(S1_PLAQUES, number, s1DisplayOffset('model')),
        () => setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische S 1 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
