import { p8Region, p8Numbers } from '../shared/p8-geometry';
import { p8Finish } from '../rendering/p8-livery';
import { useEffect, useRef, useState } from 'react';
import { p8DisplayOffset, placedP8Parts } from '../rendering/p8-model';
import { portraitPlates } from '../rendering/loco-plates';
import { p8Signs } from '../rendering/p8-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
export function P8Portrait({ model, number }: Props) {
  const region = p8Region(model);
  const serial = number ?? p8Numbers[region];
  const signs = p8Signs(region);
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        p8Finish(placedP8Parts(), region),
        portraitPlates(signs, serial, p8DisplayOffset('model')),
        () => setFailed(true),
      ),
    [region, serial, signs],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + model + ' mit Tender'}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
