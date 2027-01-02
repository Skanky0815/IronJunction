import {
  placedS1Parts,
  placedP31Parts,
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
} from './s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedS51Parts,
  placedP42Parts,
  placedVIIIV1Parts,
  placedS2Parts,
  placedS7Parts,
  placedP7Parts,
  placedP10Parts,
  placedP6Parts,
  placedXIIH2Parts,
  placedP41Parts,
  placedP41OParts,
  placedS52OParts,
  placedS3OParts,
  placedS52Parts,
  placedS6Parts,
  placedS10Parts,
  placedS101Parts,
  placedS102Parts,
} from './s3-model';
import { placedG10lParts } from './g10l-model';
import { placedG12Parts } from './g12-model';
import { locoRide, rideStyle } from './shunter-ride';
import { locoSlot } from '../shared/shunter-platforms';
import { placedT161Parts } from './t161-model';
import { brakeCabStudy } from './brake-cab-studies';
import { brakemanStudyParts } from './personnel-brakeman';
import { placedSeatedPerson } from './station-seated-model';
import { seatedBenchStudy, seatedCoachStudy } from './station-seated-scenes';
import { stationPersonPalette } from './station-people-palette';
import { stationPersonKind } from './station-people-spec';
import { placedStationPerson } from './station-people-model';
import { stationPeopleScene } from './station-people-scene';
import { placedT3Parts } from './t3-model';
import { placedT11Parts } from './t11-model';
import { placedCoachParts } from './compartment-coach-model';
import { placedPw3Parts } from './pw3-model';
import { wagonPersonnelAnchor } from './personnel-wagon-anchors';
import { locomotivePersonnel } from './personnel-engine-mounts';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { mountedShunter } from './personnel-mounts';
import { placedOmkParts } from './omk-model';
import { placedSmlParts } from './sml-model';
import type { PersonnelWagon } from './personnel-mounts';
import { wagonPersonnel, g81Personnel } from './personnel-mounts';
import { personnelCabCutaway } from './personnel-cutaway';
import { point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import type { PersonnelRole } from './personnel-poses';
import { rigParts } from './personnel-rig';
import { COUPLE_RIG, DUCK_RIG, walkRig } from './personnel-rig-poses';
import { placedG10Parts } from './g10-model';
import { placedG81Parts } from './g81-model';
import { placedP8Parts } from './p8-model';
import { placedS9Parts } from './s9-model';
import { placedG3Parts } from './g3-model';
import { box } from './platform-primitives';
export function personnelStudyParts(variant: string, angle: number) {
  const roles: PersonnelRole[] = ['shunter', 'driver', 'fireman'];
  const parts =
    brakeCabStudy(variant) ??
    (variant === 'brakeman-omk' ? brakemanStudyParts() : undefined) ??
    seatedStudy(variant) ??
    stationStudy(variant) ??
    groundShunterStudy(variant) ??
    (roles.includes(variant as PersonnelRole)
      ? placedPersonnel(variant as PersonnelRole)
      : variant === 'wagon-coach' || variant === 'wagon-pw3'
        ? passengerStudy(variant)
        : variant.startsWith('wagon')
          ? wagonStudy(variant)
          : (crewStudy(variant) ?? cabVariant(variant)));
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
const shifted = (parts: PlacedPart[], y: number) =>
  parts.map((p) => ({ ...p, position: point(p.position.x, y, p.position.z) }));

function groundShunterStudy(variant: string) {
  if (variant === 'shunter-walk')
    return [0, 0.25, 0.5].flatMap((phase, i) =>
      shifted(rigParts(walkRig(phase)), (i - 1) * 0.6),
    );
  if (variant === 'shunter-couple')
    return [
      ...shifted(rigParts(DUCK_RIG), -0.5),
      ...shifted(rigParts(COUPLE_RIG), 0.5),
    ];
  return undefined;
}
function wagonStudy(variant: string) {
  const kind: PersonnelWagon = variant.includes('omk')
    ? 'omk'
    : variant.includes('sml')
      ? 'sml'
      : 'g10';
  const platform = variant.endsWith('-access');
  const cab = kind === 'g10' || platform;
  const body =
    kind === 'g10'
      ? placedG10Parts('closed')
      : kind === 'omk'
        ? placedOmkParts(cab ? 'cab' : 'platform')
        : placedSmlParts(false, 'empty');
  return [...body, ...wagonPersonnel(kind, cab, platform)];
}
function cabVariant(variant: string) {
  return cabStudy(
    variant.startsWith('cab-cutaway'),
    variant.endsWith('-reverse') ? -1 : 1,
  );
}
function cabStudy(cutaway: boolean, toward: 1 | -1) {
  let body = placedG81Parts();
  if (cutaway)
    body = body.filter(
      (p) =>
        ![
          'g81:cab-roof',
          'g81:cab-side:1',
          'g81:cab-lining',
          'g81:cab-rear',
        ].includes(p.id),
    );
  const parts = [...body, ...g81Personnel(false, toward)];
  if (!cutaway) return parts;
  return personnelCabCutaway(parts);
}
export function personnelReferencePlinth(): PlacedPart {
  return {
    id: 'personnel-study:scale',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: [box(-0.6, -0.45, -0.04, 1.7, 1.1, 0.04, 0xc3c6b5)],
  };
}

const CREW_STUDIES: Record<string, [string, () => PlacedPart[]]> = {
  t3: ['Preußische T 3', () => placedT3Parts()],
  t161: ['Preußische T 16.1', () => placedT161Parts()],
  t11: ['Preußische T 11', () => placedT11Parts()],
  g81: ['Preußische G 8.1', () => placedG81Parts()],
  p8: ['Preußische P 8', () => placedP8Parts()],
  s9: ['Preußische S 9', () => placedS9Parts()],
  g10l: ['Preußische G 10', () => placedG10lParts()],
  g12: ['Preußische G 12', () => placedG12Parts()],
  p31: ['Preußische P 3.1', () => placedP31Parts()],
  g1: ['Preußische G 1', () => placedG1Parts()],
  g2: ['Preußische G 2', () => placedG2Parts()],
  g41: ['Preußische G 4.1', () => placedG41Parts()],
  g42: ['Preußische G 4.2', () => placedG42Parts()],
  g43: ['Preußische G 4.3', () => placedG43Parts()],
  g51: ['Preußische G 5.1', () => placedG51Parts()],
  g54: ['Preußische G 5.4', () => placedG54Parts()],
  p1: ['Preußische P 1', () => placedP1Parts()],
  p2: ['Preußische P 2', () => placedP2Parts()],
  p32: ['Preußische P 3.2', () => placedP32Parts()],
  s1: ['Preußische S 1', () => placedS1Parts()],
  s4: ['Preußische S 4', () => placedS4Parts()],
  p42: ['Preußische P 4.2', () => placedP42Parts()],
  viiiv1: ['Sächsische VIII V1', () => placedVIIIV1Parts()],
  s2: ['Preußische S 2', () => placedS2Parts()],
  s7: ['Preußische S 7', () => placedS7Parts()],
  p7: ['Preußische P 7', () => placedP7Parts()],
  p10: ['Preußische P 10', () => placedP10Parts()],
  p6: ['Preußische P 6', () => placedP6Parts()],
  xiih2: ['Sächsische XII H2', () => placedXIIH2Parts()],
  p41: ['Preußische P 4.1', () => placedP41Parts()],
  p41o: ['Oldenburgische P 4.1', () => placedP41OParts()],
  s52o: ['Oldenburgische S 5.2', () => placedS52OParts()],
  s3o: ['Oldenburgische S 3', () => placedS3OParts()],
  s52: ['Preußische S 5.2', () => placedS52Parts()],
  s6: ['Preußische S 6', () => placedS6Parts()],
  s10: ['Preußische S 10', () => placedS10Parts()],
  s101: ['Preußische S 10.1', () => placedS101Parts()],
  s102: ['Preußische S 10.2', () => placedS102Parts()],
  s51: ['Preußische S 5.1', () => placedS51Parts()],
  s3: ['Preußische S 3', () => placedS3Parts()],
  g3: ['Preußische G 3', () => placedG3Parts()],
};
const OPEN_CAB =
  /roof|vent|t161:(cab|cab-return|trim):1$|:cab-side:1$|:cab-door:1$/;
function crewStudy(variant: string) {
  const [kind, ...rest] = variant.split('-');
  const study = CREW_STUDIES[kind];
  if (study && rest[0] === 'shunter') {
    const [model, body] = study;
    const end = rest.includes('rear') ? -1 : 1;
    const p = locoSlot(model, end)!;
    return [
      ...body(),
      ...mountedShunter(point(p.x, p.y, p.z), 1, locoRide(model, end)),
    ];
  }
  const open = rest.includes('open'),
    reverse = rest.includes('reverse');
  if (!study || rest.some((r) => r !== 'open' && r !== 'reverse')) return null;
  const [model, body] = study;
  return [
    ...body().filter((p) => !open || !OPEN_CAB.test(p.id)),
    ...locomotivePersonnel({ model }, false, reverse ? -1 : 1),
  ];
}
function passengerStudy(kind: string) {
  const pw3 = kind === 'wagon-pw3';
  const c = wagonClasses.find((c) => c.key === (pw3 ? 'pw3' : 'c3'))!;
  const v = wagonVehicle(c, {
    id: 'personal-lab',
    number: 'Personalprobe',
    owner: 'Testgleis',
  });
  const end = pw3 ? -1 : 1;
  const stand = wagonPersonnelAnchor(v, end)!;
  return [
    ...(pw3 ? placedPw3Parts() : placedCoachParts('c3', 0, v.length)),
    ...mountedShunter(stand, end, rideStyle(v, end)),
  ];
}

function stationStudy(variant: string) {
  const kind = stationPersonKind(variant);
  if (kind)
    return placedStationPerson(
      kind,
      point(),
      0,
      !variant.endsWith('-no-luggage'),
      stationPersonPalette(variant),
    );
  return variant.startsWith('station-') ? stationPeopleScene(variant) : null;
}

function seatedStudy(variant: string) {
  if (variant === 'seated-bench' || variant === 'seated-family')
    return seatedBenchStudy(variant === 'seated-family');
  if (variant === 'seated-coach' || variant === 'seated-coach-cutaway')
    return seatedCoachStudy(variant.endsWith('cutaway'));
  if (!variant.startsWith('seated-')) return null;
  const kind = stationPersonKind(variant.slice(7));
  return kind
    ? placedSeatedPerson(
        kind,
        point(0, 0, 0.475),
        0,
        stationPersonPalette(variant),
      )
    : null;
}
