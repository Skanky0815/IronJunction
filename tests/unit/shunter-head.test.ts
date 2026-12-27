import { expect, it } from 'vitest';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { PERSONNEL_COLORS } from '../../src/rendering/personnel-clothing';
import { rigParts, type RigAngles } from '../../src/rendering/personnel-rig';
import {
  COUPLE_RIG,
  DUCK_RIG,
  STAND_RIG,
} from '../../src/rendering/personnel-rig-poses';

function headDistances(pose: RigAngles) {
  const head = rigParts(pose).find((part) => part.id === 'shunter-rig:head')!;
  const faces = assemblyFaces([head]);
  const skin = faces
    .filter((face) => face.color === PERSONNEL_COLORS.skin)
    .flatMap((face) => face.points);
  const x = skin.reduce((sum, p) => sum + p.x, 0) / skin.length;
  const z = skin.reduce((sum, p) => sum + p.z, 0) / skin.length;
  return faces
    .filter((face) => face.color !== PERSONNEL_COLORS.skin)
    .flatMap((face) => face.points.map((p) => Math.hypot(p.x - x, p.z - z)))
    .sort((a, b) => a - b);
}

it.each([DUCK_RIG, COUPLE_RIG])(
  'keeps eyes, moustache and cap fixed to the head at lean $lean',
  (pose) => {
    const standing = headDistances(STAND_RIG);
    const bent = headDistances(pose);
    expect(bent).toHaveLength(standing.length);
    bent.forEach((distance, i) => expect(distance).toBeCloseTo(standing[i], 8));
  },
);
