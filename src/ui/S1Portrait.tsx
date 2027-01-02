import { g81Signs } from '../rendering/g81-livery';
import {
  placedP31MParts,
  placedP2MParts,
  p2mSigns,
} from '../rendering/p2-mecklenburg';
import {
  s5ElDrawing,
  s101ElDrawing,
  borriesDrawing,
  s4ElDrawing,
  s3ElDrawing,
  s3ElNumber,
} from '../rendering/s3-elsass';
import { p42Models } from '../shared/p42-family';
import { useEffect, useRef, useState } from 'react';
import {
  placedG1Parts,
  placedG2Parts,
  placedG41Parts,
  placedG42Parts,
  placedG43Parts,
  placedG51Parts,
  placedG54Parts,
  placedP1Parts,
  placedP2Parts,
  placedP32Parts,
  placedP31Parts,
  placedS1Parts,
  s1DisplayOffset,
} from '../rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedVIIIV1Parts,
  placedS2Parts,
  placedS7Parts,
  placedP7Parts,
  placedP10Parts,
  placedP6Parts,
  placedXIIH2Parts,
  placedP41Parts,
  placedP42Parts,
  placedP41OParts,
  placedS52OParts,
  placedS3OParts,
  placedS52Parts,
  placedS6Parts,
  placedS10Parts,
  placedS101Parts,
  placedS102Parts,
  placedS51Parts,
  expressOffset,
  s3DisplayOffset,
} from '../rendering/s3-model';
import { portraitPlates } from '../rendering/loco-plates';
import {
  G1_PLAQUES,
  G2_PLAQUES,
  G41_PLAQUES,
  G42_PLAQUES,
  G43_PLAQUES,
  G51_PLAQUES,
  G54_PLAQUES,
  P1_PLAQUES,
  P2_PLAQUES,
  P32_PLAQUES,
  S1_NUMBER,
  S1_PLAQUES,
} from '../rendering/s1-drawing';
import {
  S3_NUMBER,
  S3_PLAQUES,
  S4_NUMBER,
  VIIIV1_PLAQUES,
  S2_PLAQUES,
  S7_PLAQUES,
  P7_PLAQUES,
  P10_PLAQUES,
  P6_PLAQUES,
  XIIH2_PLAQUES,
  P41_NUMBER,
  P42_NUMBER,
  P41O_NUMBER,
  S52O_NUMBER,
  S3O_NUMBER,
  S52_NUMBER,
  S6_NUMBER,
  S10_NUMBER,
  S101_NUMBER,
  S51_NUMBER,
  P41_PLAQUES,
  P42_PLAQUES,
  P41O_PLAQUES,
  expressPlates,
  S52O_PLAQUES,
  S3O_PLAQUES,
  S52_PLAQUES,
  S6_PLAQUES,
  S10_PLAQUES,
  S101_PLAQUES,
  S102_PLAQUES,
  S51_PLAQUES,
  S4_PLAQUES,
} from '../rendering/s3-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import {
  passengerDrawing,
  passengerLiveries,
  type PassengerKey,
} from '../rendering/p42-liveries';
function passengerView(key: PassengerKey) {
  const [parts, , plates] = passengerDrawing(key);
  return [
    parts,
    plates,
    passengerLiveries[key].number,
    expressOffset('model', 'p42'),
  ] as const;
}
const passengerNames = {
  p41o: 'Oldenburgische P 4.1',
  s52o: 'Oldenburgische S 5.2',
  s101b: 'Elsaß-Lothringische S 10.1 von Borries',
  s101el: 'Elsaß-Lothringische S 10.1',
  s5el: 'Elsaß-Lothringische S 5',
  s4el: 'Elsaß-Lothringische S 4',
  s3el: 'Elsaß-Lothringische S 3',
  s3o: 'Oldenburgische S 3',
  ...p42Models,
  p31m: 'Mecklenburgische P 3.1',
  p31: 'Preußische P 3.1',
  p2m: 'Mecklenburgische P 2',
  g1: 'Preußische G 1',
  g2: 'Preußische G 2',
  g41: 'Preußische G 4.1',
  g42: 'Preußische G 4.2',
  g43: 'Preußische G 4.3',
  g51: 'Preußische G 5.1',
  g54: 'Preußische G 5.4',
  p1: 'Preußische P 1',
  p2: 'Preußische P 2',
  p32: 'Preußische P 3.2',
  viiiv1: 'Sächsische VIII V1',
  s2: 'Preußische S 2',
  s7: 'Preußische S 7',
  p7: 'Preußische P 7',
  p10: 'Preußische P 10',
  p6: 'Preußische P 6',
  xiih2: 'Sächsische XII H2',
  p41: 'Preußische P 4.1',
};
const views = {
  p42m: passengerView('p42m'),
  p42o: passengerView('p42o'),
  1: [placedS1Parts, S1_PLAQUES, S1_NUMBER, s1DisplayOffset('model')],
  3: [placedS3Parts, S3_PLAQUES, S3_NUMBER, s3DisplayOffset('model')],
  p31m: [
    placedP31MParts,
    g81Signs(S1_PLAQUES, 'mecklenburg'),
    'P 3.1 · 101',
    s1DisplayOffset('model'),
  ],
  p31: [placedP31Parts, S1_PLAQUES, 'P 3.1 · 1601', s1DisplayOffset('model')],
  p2m: [placedP2MParts, p2mSigns(P2_PLAQUES), 'P 2 · 60', 0],
  g1: [placedG1Parts, G1_PLAQUES, 'G 1 · 4101', 0],
  g2: [placedG2Parts, G2_PLAQUES, 'G 2 · 4102', 0],
  g41: [placedG41Parts, G41_PLAQUES, 'G 4.1 · 4104', 0],
  g42: [placedG42Parts, G42_PLAQUES, 'G 4.2 · 4105', 0],
  g43: [placedG43Parts, G43_PLAQUES, 'G 4.3 · 4106', 0],
  g51: [placedG51Parts, G51_PLAQUES, 'G 5.1 · 4107', 0],
  g54: [placedG54Parts, G54_PLAQUES, 'G 5.4 · 4110', 0],
  p1: [placedP1Parts, P1_PLAQUES, 'P 1 · 2101', 0],
  p2: [placedP2Parts, P2_PLAQUES, 'P 2 · 1501', 0],
  p32: [placedP32Parts, P32_PLAQUES, 'P 3.2 · 1731', 0],
  viiiv1: [
    placedVIIIV1Parts,
    VIIIV1_PLAQUES,
    'VIII V1 · 146',
    expressOffset('model', 'viiiv1'),
  ],
  s2: [
    placedS2Parts,
    S2_PLAQUES,
    'S 2 · 357',
    expressOffset('model', 's2'),
  ],
  s7: [
    placedS7Parts,
    S7_PLAQUES,
    'S 7 · 703',
    expressOffset('model', 's7'),
  ],
  p7: [
    placedP7Parts,
    P7_PLAQUES,
    'P 7 · 2303',
    expressOffset('model', 'p7'),
  ],
  p10: [
    placedP10Parts,
    P10_PLAQUES,
    'P 10 · 2109',
    expressOffset('model', 'p10'),
  ],
  p6: [
    placedP6Parts,
    P6_PLAQUES,
    'P 6 · 2124',
    expressOffset('model', 'p6'),
  ],
  xiih2: [
    placedXIIH2Parts,
    XIIH2_PLAQUES,
    'XII H2 · 651',
    expressOffset('model', 'xiih2'),
  ],
  p41: [placedP41Parts, P41_PLAQUES, P41_NUMBER, expressOffset('model', 'p41')],
  p42: [placedP42Parts, P42_PLAQUES, P42_NUMBER, expressOffset('model', 'p42')],
  p41o: [
    placedP41OParts,
    P41O_PLAQUES,
    P41O_NUMBER,
    expressOffset('model', 'p41o'),
  ],
  s52o: [
    placedS52OParts,
    S52O_PLAQUES,
    S52O_NUMBER,
    expressOffset('model', 's52o'),
  ],
  s101b: [
    borriesDrawing[0],
    borriesDrawing[2],
    'S 10.1 · 1105',
    expressOffset('model', 's101'),
  ],
  s101el: [
    s101ElDrawing[0],
    s101ElDrawing[2],
    'S 10.1 · 1101',
    expressOffset('model', 's101'),
  ],
  s5el: [
    s5ElDrawing[0],
    s5ElDrawing[2],
    'S 5 · 501',
    expressOffset('model', 's51'),
  ],
  s4el: [s4ElDrawing[0], s4ElDrawing[2], 'S 4 · 401', s3DisplayOffset('model')],
  s3el: [s3ElDrawing[0], s3ElDrawing[2], s3ElNumber, s3DisplayOffset('model')],
  s3o: [placedS3OParts, S3O_PLAQUES, S3O_NUMBER, expressOffset('model', 's3o')],
  5.2: [placedS52Parts, S52_PLAQUES, S52_NUMBER, expressOffset('model', 's52')],
  6: [placedS6Parts, S6_PLAQUES, S6_NUMBER, expressOffset('model', 's6')],
  10: [placedS10Parts, S10_PLAQUES, S10_NUMBER, expressOffset('model', 's10')],
  10.2: [
    placedS102Parts,
    S102_PLAQUES,
    'S 10.2 · 1201',
    expressOffset('model', 's102'),
  ],
  10.1: [
    placedS101Parts,
    S101_PLAQUES,
    S101_NUMBER,
    expressOffset('model', 's101'),
  ],
  5.1: [placedS51Parts, S51_PLAQUES, S51_NUMBER, expressOffset('model', 's51')],
  4: [placedS4Parts, S4_PLAQUES, S4_NUMBER, s3DisplayOffset('model', true)],
} as const;
export function S1Portrait({
  number,
  series = 1,
}: {
  number?: string;
  series?: keyof typeof views;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const [parts, plates, fallback, offset] = views[series];
    const id = number ?? fallback;
    return mountWagonPortrait(
      host.current!,
      parts(),
      portraitPlates(expressPlates(plates, id), id, offset),
      () => setFailed(true),
    );
  }, [number, series]);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${typeof series === 'string' ? passengerNames[series] : 'Preußische S ' + series} mit Tender`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
