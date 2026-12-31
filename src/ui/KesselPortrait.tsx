import { useEffect, useRef, useState } from 'react';
import { kesselPlates } from '../rendering/kessel-plate';
import { KESSEL_MODEL, placedKessel } from '../rendering/kessel-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

type Props = { cab: boolean; number?: string; model?: string };
export function KesselPortrait({ cab, number, model }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedKessel(cab, 0, number, model),
        kesselPlates(cab, number, model),
        () => setFailed(true),
      ),
    [cab, number, model],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + (model ?? KESSEL_MODEL)}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
