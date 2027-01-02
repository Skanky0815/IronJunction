import { GOE_V } from '../shared/regional-studies';
import { saxA8Style } from '../shared/saxon-a8';
import { useEffect, useRef, useState } from 'react';
import { placedA8, a8Plates } from '../rendering/a8-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string } & Parameters<typeof a8Plates>[0];
export function A8Portrait(props: Props) {
  const { model, brakeCab } = props;
  const style = saxA8Style(model);
  const administration =
    model === GOE_V ? 'oldenburg' : style ? 'sachsen' : props.administration;
  const number =
    props.number ?? style?.number ?? (model === GOE_V ? '16614' : undefined);
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedA8(brakeCab, 0, undefined, model),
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
