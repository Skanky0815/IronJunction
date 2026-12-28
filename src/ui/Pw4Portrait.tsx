import { saxBaggage } from '../shared/sax-baggage';
import type { PortraitLabel } from '../rendering/g10-portrait';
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
  vehicle: { model: string; load?: number; number?: string };
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  const variant = pw4VehicleVariant(vehicle)!;
  useEffect(
    () =>
      mount(
        host.current!,
        variant,
        vehicle.load ?? 0,
        () => setFailed(true),
        vehicle.number,
      ),
    [variant, vehicle.load, vehicle.number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${variant === 'sax241b' ? 'Pw4ü Sa 18 mit' : variant === 'sax241a' ? 'Pw4ü Sa 07 mit' : variant === 'bay06' ? 'Pw4ü Bay 06 mit' : variant === 'postal' ? 'Post4ü · Halle 2874 mit' : variant === 'gangway' ? 'Pw4ü mit' : 'Pw4 ohne'} Faltenbalg`}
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
  number?: string,
) {
  return mountWagonPortrait(
    host,
    placedPw4(variant, 0, 0, load > 0),
    portraitText(variant, number),
    failed,
    variant === 'sax241a' || variant === 'sax241b'
      ? saxBaggage.length
      : variant === 'bay06'
        ? bayBaggage.length
        : EXPRESS.length,
  );
}

function saxPortrait(number?: string): PortraitLabel[] {
  const serial = number?.match(/\d+$/)?.[0] ?? saxBaggage.number;
  return saxBaggage.doors.flatMap((x): PortraitLabel[] => [
    { mark: 'saxonCrown', x, y: 1.575, z: 2.79, height: 0.19 },
    ['K.Sächs.Sts.E.B.', x, 2.57],
    [serial, x, 2.37],
    ['Pü', x, 2.17],
    ['E', x, 1.99],
  ]);
}

function portraitText(variant: Pw4Variant, number?: string): PortraitLabel[] {
  return variant === 'sax241a' || variant === 'sax241b'
    ? saxPortrait(number)
    : variant === 'bay06'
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
          ];
}
