import type { Pw4Variant } from '../rendering/pw4-spec';
import { baggagePlate } from '../rendering/bay-baggage';
import { bayBaggage } from '../shared/bay-baggage';
import { post4Plates, post4Text } from '../rendering/post4-drawing';
import { pw4Doors } from '../rendering/pw4-spec';
import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPw4 } from '../rendering/pw4-model';
import { pw4VehicleVariant } from '../rendering/pw4-vehicle';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { EXPRESS } from '../rendering/express-coach-spec';
export function Pw4Portrait({
  vehicle,
}: {
  vehicle: { model: string; load?: number };
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = pw4VehicleVariant(vehicle)!;
  useEffect(
    () =>
      mount(host.current!, variant, vehicle.load ?? 0, () => setFailed(true)),
    [variant, vehicle.load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${variant === 'bay06' ? 'Pw4ü Bay 06 mit' : variant === 'postal' ? 'Post4ü · Halle 2874 mit' : variant === 'gangway' ? 'Pw4ü mit' : 'Pw4 ohne'} Faltenbalg`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}

function mount(
  host: HTMLElement,
  variant: Pw4Variant,
  load: number,
  failed: () => void,
) {
  return mountWagonPortrait(
    host,
    placedPw4(variant, 0, 0, load > 0),
    variant === 'bay06'
      ? [baggagePlate, [bayBaggage.number, baggagePlate.x, 1.8]]
      : variant === 'postal'
        ? [...post4Plates, ...post4Text]
        : [
            ...pw4Doors.map(coachPlates.pw4),
            [
              variant === 'gangway'
                ? 'Hannover 05106 Pü'
                : 'Hannover 05798 Pw4',
              4.15,
              2.55,
            ],
          ],
    failed,
    variant === 'bay06' ? bayBaggage.length : EXPRESS.length,
  );
}
