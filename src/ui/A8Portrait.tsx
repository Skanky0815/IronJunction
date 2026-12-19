import { useEffect, useRef, useState } from 'react';
import { placedA8, a8Plates } from '../rendering/a8-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string } & Parameters<typeof a8Plates>[0];
export function A8Portrait(props: Props) {
  const { model, brakeCab, administration, number } = props;
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedA8(brakeCab),
        a8Plates({ brakeCab, administration, number }),
        () => setFailed(true),
      ),
    [model, brakeCab, administration, number],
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
