import { useEffect, useRef, useState } from 'react';
import { placedShort, shortPlates } from '../rendering/short-wagon';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = Parameters<typeof placedShort>[0];
export function ShortPortrait(props: Props) {
  const { model, brakeCab, load, cargo, capacity, administration, number } =
    props;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedShort({ model, brakeCab, load, cargo, capacity }),
        shortPlates({ model, brakeCab, administration, number }),
        () => setFailed(true),
      ),
    [model, brakeCab, load, cargo, capacity, administration, number],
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
