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
import { placedG10Parts } from './g10-model';
import { placedG81Parts } from './g81-model';
import { box } from './platform-primitives';
export function personnelStudyParts(variant: string, angle: number) {
  const roles: PersonnelRole[] = ['shunter', 'driver', 'fireman'];
  const parts =
    brakeCabStudy(variant) ??
    (variant === 'brakeman-omk' ? brakemanStudyParts() : undefined) ??
    seatedStudy(variant) ??
    stationStudy(variant) ??
    (roles.includes(variant as PersonnelRole)
      ? placedPersonnel(variant as PersonnelRole)
      : variant === 'wagon-coach' || variant === 'wagon-pw3'
        ? passengerStudy(variant)
        : variant.startsWith('wagon')
          ? wagonStudy(
              variant === 'wagon-omk'
                ? 'omk'
                : variant === 'wagon-sml'
                  ? 'sml'
                  : 'g10',
            )
          : variant === 't3' || variant === 't11'
            ? tankEngineStudy(variant)
            : cabStudy(variant === 'cab-cutaway'));
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function wagonStudy(kind: PersonnelWagon) {
  const body =
    kind === 'g10'
      ? placedG10Parts('closed')
      : kind === 'omk'
        ? placedOmkParts('platform')
        : placedSmlParts(false, 'empty');
  return [...body, ...wagonPersonnel(kind, kind === 'g10')];
}
function cabStudy(cutaway: boolean) {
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
  const parts = [...body, ...g81Personnel(false)];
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

function tankEngineStudy(kind: 't3' | 't11') {
  const model = kind === 't3' ? 'Preußische T 3' : 'Preußische T 11';
  return [
    ...(kind === 't3' ? placedT3Parts() : placedT11Parts()),
    ...locomotivePersonnel({ model }),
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
  const stand = wagonPersonnelAnchor(v, -1)!;
  return [
    ...(pw3 ? placedPw3Parts() : placedCoachParts('c3', 0, v.length)),
    ...mountedShunter(stand, -1),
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
