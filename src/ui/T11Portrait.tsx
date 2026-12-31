import { cityKey, cityLayouts } from '../rendering/t11-layout';
import { useEffect, useRef, useState } from 'react';
import { placedT11Parts } from '../rendering/t11-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { cityPlates } from '../rendering/t11-drawing';
type Props = { model: string; number?: string };
export function T11Portrait({ model, number }: Props) {
  const key = cityKey(model),
    serial = number ?? cityLayouts[key].number;
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedT11Parts(0, false, undefined, key),
        portraitPlates(cityPlates(key, serial), serial),
        () => setFailed(true),
      ),
    [key, serial],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${model}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
