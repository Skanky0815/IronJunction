import { useEffect, useRef, useState } from 'react';
import { FISCHWAGEN } from '../shared/fischwagen-geometry';
import { paintFishLettering } from '../rendering/fischwagen-lettering';
import { placedFischwagen } from '../rendering/fischwagen-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function FischwagenPortrait() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedFischwagen(),
        [paintFishLettering],
        () => setFailed(true),
      ),
    [],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + FISCHWAGEN.model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
