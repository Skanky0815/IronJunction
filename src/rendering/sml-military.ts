import { point, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { FIELD_GUN as G } from './field-gun-spec';
import { fieldGunAxle, fieldGunWheel } from './field-gun-wheels';
import {
  fieldGunBarrel,
  fieldGunShield,
  fieldGunTrail,
} from './field-gun-body';
import { fieldGunCover } from './field-gun-cover';
import { personnelParts } from './personnel-model';
import { seatedSoldierPose } from './personnel-poses';
import { smlDeck, smlPart } from './sml-spec';

export const SML_FLOOR = 1.295;
const CRATE = { length: 0.75, half: 0.24, height: 0.42 };

export function smlGunLoad(cab: boolean, covered: boolean): Part[] {
  const deck = smlDeck(cab),
    axle = deck.front - 0.12 - G.muzzle;
  const gun = point(axle, 0, SML_FLOOR);
  return [
    smlPart(
      'cargo:gun-wheels',
      [...fieldGunWheel(-1), ...fieldGunWheel(1), ...fieldGunAxle()],
      gun,
    ),
    covered
      ? smlPart('cargo:gun-cover', fieldGunCover(), gun)
      : smlPart(
          'cargo:gun-body',
          [...fieldGunTrail(), ...fieldGunShield(), ...fieldGunBarrel()],
          gun,
        ),
    ...(covered ? [] : [smlPart('cargo:gun-lashing', lashing(), gun)]),
    ...crew(deck.rear, axle + G.spade - 0.3),
  ];
}

function chocks(s: number) {
  const r = G.wheelRadius * 0.55,
    y = s * G.wheelY - 0.07;
  return [r, -r - 0.22].map((x) => box(x, y, 0, 0.22, 0.14, 0.16, 0x6b5a40));
}

function chain(from: Vec3, to: Vec3) {
  return tube(from, to, 0.012, G.steel);
}

function lashing() {
  return [-1, 1].flatMap((s) => {
    const hub = point(0, s * (G.wheelY + 0.16), G.axleZ);
    return [
      ...chocks(s),
      chain(hub, point(0.45, s * 1.27, 0.05)),
      chain(hub, point(-0.45, s * 1.27, 0.05)),
      chain(
        point(G.spade + 0.4, s * 0.15, 0.2),
        point(G.spade + 0.2, s * 1.27, 0.05),
      ),
    ];
  });
}

function crew(rear: number, front: number) {
  const rows = Math.max(1, Math.floor((front - rear - 0.3) / 1.6));
  const xs = Array.from(
    { length: Math.min(rows, 2) },
    (_, i) => front - 0.9 - i * 1.6,
  );
  return xs.flatMap((x, i) => [
    smlPart(`cargo:crates:${i}`, crates(), point(x, 0, SML_FLOOR)),
    ...[-1, 1].flatMap((s) =>
      soldier(`${i}:${s}`, point(x, s * 0.12, SML_FLOOR), s),
    ),
  ]);
}

function crates() {
  const c = CRATE;
  return [-1, 1].flatMap((d) => [
    box(
      d * 0.4 - c.length / 2,
      -c.half,
      0,
      c.length,
      c.half * 2,
      c.height,
      0x786446,
      'wagonWood',
    ),
    box(
      d * 0.4 - c.length / 2 - 0.01,
      -c.half - 0.01,
      c.height - 0.05,
      c.length + 0.02,
      c.half * 2 + 0.02,
      0.03,
      0x4b4335,
    ),
  ]);
}

function soldier(key: string, seat: Vec3, side: number): Part[] {
  const id = `sml:cargo:soldier:${key}`;
  return personnelParts('soldier', seatedSoldierPose(CRATE.height)).map((p) =>
    p.parent
      ? { ...p, id: `${id}:${p.id}`, parent: `${id}:${p.parent}` }
      : {
          ...p,
          id: `${id}:${p.id}`,
          parent: 'sml',
          origin: seat,
          yaw: (side * Math.PI) / 2,
        },
  );
}
