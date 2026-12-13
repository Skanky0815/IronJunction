import { useEffect, useRef, useState } from 'react';
import { placedT161Parts } from '../rendering/t161-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { T161_NUMBER, T161_PLAQUES } from '../rendering/t161-drawing';
export function T161Portrait({ number = T161_NUMBER }: { number?: string }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT161Parts(),
        portraitPlates(T161_PLAQUES, number),
        () => setFailed(true),
      ),
    [number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische T 16.1"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
