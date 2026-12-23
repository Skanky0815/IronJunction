import { p8Models, p8Numbers } from '../shared/p8-geometry';
import { p8Finish } from '../rendering/p8-livery';
import { useEffect, useRef, useState } from 'react';
import { p8DisplayOffset, placedP8Parts } from '../rendering/p8-model';
import { portraitPlates } from '../rendering/loco-plates';
import { P8_PLAQUES, BADEN_P8_PLAQUES } from '../rendering/p8-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
export function P8Portrait({ model, number }: Props) {
  const baden = model === p8Models.baden;
  const serial = number ?? (baden ? p8Numbers.baden : p8Numbers.preussen);
  const signs = baden ? BADEN_P8_PLAQUES : P8_PLAQUES;
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        p8Finish(placedP8Parts(), baden),
        portraitPlates(signs, serial, p8DisplayOffset('model')),
        () => setFailed(true),
      ),
    [baden, serial, signs],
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
