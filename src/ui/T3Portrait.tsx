import { regionOf, t3Regions } from '../shared/t3-regional';
import { regionalPlates } from '../rendering/t3-regional';
import { useEffect, useRef, useState } from 'react';
import { placedT3Parts } from '../rendering/t3-model';
import { T3 } from '../rendering/t3-spec';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { T3_PLAQUES } from '../rendering/t3-drawing';
export function T3Portrait({
  model = 'Preußische T 3',
  number,
}: { model?: string; number?: string } = {}) {
  const key = regionOf(model);
  const serial = number ?? (key ? t3Regions[key].number : 'T 3 · 6101');
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT3Parts(0, false, key),
        t3PortraitPlates(model, serial),
        () => setFailed(true),
      ),
    [key, serial],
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
function t3PortraitPlates(model: string, serial: string) {
  const key = regionOf(model);
  return portraitPlates(
    key ? regionalPlates(key, serial) : T3_PLAQUES,
    serial,
    T3.center,
  );
}
