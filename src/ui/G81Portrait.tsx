import { elFinish } from '../rendering/elsass-freight';
import { goodsVariant, type GoodsVariant } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { useEffect, useRef, useState } from 'react';
import { placedG81Parts } from '../rendering/g81-model';
import { portraitPlates } from '../rendering/loco-plates';
import { plaques } from '../rendering/g81-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
const defaultNumber = (short: GoodsVariant) =>
  short === 'g83'
    ? 'G 8.3 · 5901'
    : short === 'g82'
      ? 'G 8.2 · 5354'
      : short === 'g73'
        ? 'G 7.3 · 4113'
        : short === 'g72'
          ? 'G 7.2 · 4112'
          : short === 'g71'
            ? 'G 7.1 · 4419'
            : short === 'g9'
              ? 'G 9 · 4117'
              : short
                ? 'G 8 · 4114'
                : 'G 8.1 · 5159';
export function G81Portrait({ model, number }: Props) {
  const short = goodsVariant(model),
    el = model === 'Elsaß-Lothringische G 8.1';
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        el ? elFinish(placedG81Parts()) : placedG81Parts(0, 'model', short),
        portraitPlates(
          plaques('model', short, el),
          number ?? (el ? 'G 8.1 · 5151' : defaultNumber(short)),
          short ? G80.shift : 0,
        ),
        () => setFailed(true),
      ),
    [short, number, el],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${model} mit Tender`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
