import { useEffect, useRef, useState } from 'react';
import { placedS9Parts, s9DisplayOffset } from '../rendering/s9-model';
import { portraitPlates } from '../rendering/loco-plates';
import { S9_NUMBER, S9_PLAQUES } from '../rendering/s9-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function S9Portrait() {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedS9Parts(),
        portraitPlates(S9_PLAQUES, S9_NUMBER, s9DisplayOffset('model')),
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Preußische S 9 mit Tender"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
