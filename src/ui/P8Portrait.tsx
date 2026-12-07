import { useEffect, useRef, useState } from 'react';
import { p8DisplayOffset, placedP8Parts } from '../rendering/p8-model';
import { portraitPlates } from '../rendering/loco-plates';
import { P8_PLAQUES } from '../rendering/p8-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function P8Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedP8Parts(),
        portraitPlates(P8_PLAQUES, 'P 8 · 2424', p8DisplayOffset('model')),
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische P 8 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
