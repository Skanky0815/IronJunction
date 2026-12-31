import { ESS } from '../shared/esslingen';
import { esslingenPlates } from '../rendering/esslingen';
import { useEffect, useRef, useState } from 'react';
import { nmPlates } from '../rendering/nm-vehicle';
import { NM, placedNm } from '../rendering/nm-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

export function NmPortrait({
  number,
  model = NM.model,
}: {
  number?: string;
  model?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedNm(0, false, false, 0, model === ESS.model),
        model === ESS.model ? esslingenPlates(number) : nmPlates(number, model),
        () => setFailed(true),
      ),
    [number, model],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
