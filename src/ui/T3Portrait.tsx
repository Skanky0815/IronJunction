import { useEffect, useRef, useState } from 'react';
import { placedT3Parts } from '../rendering/t3-model';
import { T3 } from '../rendering/t3-spec';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { T3_PLAQUES } from '../rendering/t3-drawing';
export function T3Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT3Parts(),
        portraitPlates(T3_PLAQUES, 'T 3 · 6101', T3.center),
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische T 3"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
