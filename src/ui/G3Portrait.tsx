import { useEffect, useRef, useState } from 'react';
import { placedG3Parts, g3DisplayOffset } from '../rendering/g3-model';
import { portraitPlates } from '../rendering/loco-plates';
import { G3_NUMBER, G3_PLAQUES } from '../rendering/g3-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function G3Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedG3Parts(),
        portraitPlates(G3_PLAQUES, G3_NUMBER, g3DisplayOffset('model')),
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische G 3 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
