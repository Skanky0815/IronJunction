import { mffeNumber } from './wagon-classes-mffe';
import { baySheetNumber } from './wagon-classes-bay-sheets';
import { mixedNumber } from '../shared/bay-mixed';
import { milkNumber, milkSoldOut } from './milk-wagons';
import { elGmNumber } from './wagon-classes-el';
import { a2Number, numberedOrder } from '../shared/a2';
import { regionalNumber } from '../shared/t3-regional';
import { oldenburgNumber } from '../shared/oldenburg-numbers';
import { XVIIIH, xviiihNumber } from '../shared/xviiih-geometry';
import { summerCar } from '../shared/saxon-summer';
import { feldNumber } from '../shared/beer-wagon';
import { saxNNumber } from '../shared/saxon-n';
import { saxA1Style } from '../shared/saxon-a1';
import { saxA7Style } from '../shared/saxon-a7';
import { saxA10Number } from '../shared/saxon-a10';
import { saxA6Number } from '../shared/saxon-a6';
import { saxA8Style } from '../shared/saxon-a8';
import { saxSsmlStyle } from '../shared/ssml-geometry';
import { saxonTankNumber } from '../shared/saxon-tanks';
import { badExpressKeys, badExpress } from '../shared/bad-express';
import { isPrussianCc } from '../shared/coach-templates';
import { cityNumber } from '../shared/t11-geometry';
import { VIB, vibNumber } from '../shared/vib-geometry';
import { WT5, wt5Number } from '../shared/wt5-geometry';
import { ciwlKeys } from '../shared/ciwl-studies';
import { diningKeys } from '../shared/dining-coaches';
import { corridorSerial } from '../shared/corridor-coach-templates';
import { threeAxle, isThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach, saxCoaches } from '../shared/sax-express';
import { saxonRows } from './locomotive-rows-p';
import { passengerNumber } from '../shared/p42-family';
import { unionNumber } from '../shared/t13-layout';
import { locomotiveFamily } from '../shared/locomotive-families';
import { bay243Number } from '../shared/bay243';
import { bay339Number, isBay339 } from '../shared/bay339';
import { localCars, releasedPlatforms } from '../shared/bay-local-spec';
import { bayCars } from '../shared/bay-coach-step';
import { deliveryRoute, deliveryReason } from './delivery-route';
import type { Railway } from '../shared/railways';
import { finishedLocomotive, finishedWagon } from './finished-vehicles';
import type { GameState, Purchase, Vehicle } from '../shared/types';
import { emit } from './engine-events';
import { book } from './ledger';
import { locomotiveClasses, type LocomotiveClass } from './locomotive-classes';
import { locomotiveVehicle } from './locomotive-vehicle';
import { OWN_FLEET, vehicleCosts } from './prices';
import { COUPLER_GAP } from './track';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { wagonClasses, type WagonClass } from './wagon-classes';
import { wagonVehicle, loadKind } from './wagon-vehicles';
export type Offer = {
  suppliers: readonly Railway[];
  model: string;
  kind: Vehicle['kind'];
  label: string;
  price: number;
  upkeep: number;
};
function offer(
  { model, suppliers }: LocomotiveClass | WagonClass,
  kind: Vehicle['kind'],
  label: string,
): Offer {
  const { purchase, upkeep } = vehicleCosts(model, kind);
  return { model, kind, label, price: purchase, upkeep, suppliers };
}
const PERSON_OFFERS = [
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'pw3',
  'pw4u',
  'sax241a',
  'sax241b',
  'pw4',
  'pw',
  'pwpost',
  'pwpostl',
  'gwl',
  'post',
  'post4u',
  'cc',
  'abc4',
  'ab4',
  'bcc05',
  'bcc07',
  'cc04',
  'cc06',
  'cc12',
  'cc12a',
  'bb18',
  'cc18',
  'sax3322',
  'saxOne',
  'saxAB97',
  'saxBC97',
  'saxBC',
  'saxAB',
  'saxC13',
  'saxC95',
  'saxBC01',
  ...badExpressKeys,
  ...Object.keys(bayCars),
  ...Object.keys(localCars),
  ...Object.keys(releasedPlatforms),
  'sax09',
  'sax10',
  ...Object.keys(threeAxle),
  'sax503',
  'sax122',
  'sax250',
  'sax1808',
  'sax64',
  'sax1047',
  'sax24',
  'sax959',
  'sax961',
  'ab4u',
  'ab6u',
  'wl6u',
  ...diningKeys,
  ...ciwlKeys,
  'b4u',
  'bc4u',
  'c4u',
];
function locomotiveOffer(c: LocomotiveClass) {
  return offer(
    c,
    'locomotive',
    locomotiveFamily(c.model) ? c.model : `${c.short} · ${c.name}`,
  );
}
export function offers(): Offer[] {
  return [
    ...locomotiveClasses
      .filter((c) => finishedLocomotive(c) && c.categories.length)
      .map(locomotiveOffer),
    ...wagonClasses
      .filter(
        (c) =>
          finishedWagon(c) &&
          ((c.group === 'Güter' &&
            ((c.goods?.length && !['pfw', 'kr', 'kessel'].includes(c.key)) ||
              ['pwg', 'bay243'].includes(c.key))) ||
            PERSON_OFFERS.includes(c.key)),
      )
      .map((c) =>
        offer(
          c,
          c.group === 'Person' ? 'coach' : 'wagon',
          c.key === 'x'
            ? 'X · Arbeitswagen ohne Bremsstand'
            : `${c.mark} · ${c.name}`,
        ),
      ),
  ];
}
export function offerFor(model: string) {
  return offers().find((o) => o.model === model) ?? null;
}
export function purchaseReason(
  s: GameState,
  model: string,
  administration?: Railway,
) {
  const reason = deliveryReason(s);
  if (reason) return reason;
  const o = offerFor(model);
  if (milkSoldOut(model, s.purchases))
    return 'Alle Wagen dieser Serie sind vergeben.';
  if (!o) return 'Diese Bauart wird nicht angeboten.';
  if (administration !== undefined && !o.suppliers.includes(administration))
    return 'Diese Verwaltung bietet die Bauart nicht an.';
  if (s.ledger.balance < o.price) return 'Kassenbestand reicht nicht.';
  return null;
}
function saxonNumber(key: keyof typeof saxCoaches, serial: number) {
  if (key === 'sax959' && serial > 2) return 964 + 2 * (serial - 3);
  if (key === 'sax961' && serial > 3) return 965 + 2 * (serial - 4);
  return Number(saxCoaches[key].number) + serial - 1;
}
const wagonStarts: Partial<Record<string, number>> = {
  saxRm12: 47072,
  saxRm18: 56298,
  ...Object.fromEntries(
    Object.entries({ ...releasedPlatforms, ...badExpress }).map(([id, c]) => [
      id,
      Number(c.number),
    ]),
  ),
  bb18: 218,
  saxAB97: 101,
  saxBC97: 1101,
  saxBC: 1201,
  saxAB: 201,
  saxC13: 3501,
  saxC95: 1785,
  saxBC01: 1189,
};
const saxonNumbers: Record<string, number> = {
  sax322: 16201,
  sax316: 31501,
  sax349: 13501,
  sax447: 21521,
  sax484: 25481,
  sax416: 33542,
};
function pairedNumber(c: WagonClass, p: Purchase) {
  if (c.key.startsWith('elgm')) return elGmNumber(c.cab === 'always', p.serial);
  if (c.key === 'sax316gm98' || c.key === 'sax316gm00')
    return String((c.key === 'sax316gm98' ? 14483 : 18133) + p.serial - 1);
  if (c.key === 'sax316gm' || c.key === 'sax316gmcab')
    return String((c.cab === 'always' ? 70208 : 18417) + p.serial - 1);
  if (isPrussianCc(c.key)) return 'CC ' + (404 + 2 * (p.serial - 1));
  const base = saxonNumbers[c.key.replace(/cab$/, '')];
  if (base)
    return String(base + 2 * (p.serial - 1) + Number(c.key.endsWith('cab')));
  if (c.key === 'seg')
    return String(
      p.serial <= 3 ? 40699 + p.serial : 40702 + 2 * (p.serial - 3),
    );
  if (c.key === 'segcab')
    return String(p.serial === 1 ? 40501 : 40703 + 2 * (p.serial - 2));
  if (c.key === 'bcc05' || c.key === 'bcc07')
    return 'BCC ' + (305 + 2 * (p.serial - 1));
  if (c.key === 'wueC' || c.key === 'wueCIV')
    return 'C ' + (2 * p.serial - Number(c.key === 'wueC'));
  if (c.key === 'wueB' && p.serial >= 100)
    return 'B ' + (101 + 2 * (p.serial - 100));
  if (c.key === 'wueBOlive' && p.serial > 1)
    return 'B ' + (100 + 2 * (p.serial - 1));
}
function specialNumber(c: WagonClass, p: Purchase) {
  if (c.key === 'g') return a2Number(p.administration, p.serial);
  if (c.key === 'feld7249') return feldNumber(p.serial);
  const omk = saxA1Style(c.model);
  if (omk) return 'Omk ' + (Number(omk.number) + 2 * (p.serial - 1));
  const km = saxA7Style(c.model);
  if (km) return 'Km ' + (Number(km.number) + 2 * (p.serial - 1));
  const coal =
    saxA10Number(c.model, p.serial) ?? saxA6Number(c.model, p.serial);
  if (coal) return coal;
  const a8 = saxA8Style(c.model);
  if (a8) return 'Vemgz ' + (Number(a8.number) + 2 * (p.serial - 1));
  const style = saxSsmlStyle(c.model);
  if (style)
    return String(
      Number(style) + p.serial - 1 + 26 * Math.floor((p.serial - 1) / 26),
    );
  return (
    mffeNumber(c.key, p.serial) ??
    baySheetNumber(c.key, p.serial) ??
    mixedNumber(c.key, p.serial) ??
    milkNumber(c.model, p.serial) ??
    saxNNumber(c.model, p.serial) ??
    saxonTankNumber(c.key, p.serial) ??
    pairedNumber(c, p)
  );
}
function wagonNumber(c: WagonClass, p: Purchase) {
  const paired = specialNumber(c, p);
  if (paired) return paired;
  const start = wagonStarts[c.key];
  const step =
    summerCar(c.key) || c.key === 'prCi86' || c.key === 'prCi86b' ? 2 : 1;
  const serial = corridorSerial(c.key);
  return serial
    ? c.mark +
        ' ' +
        String(Number(serial) + p.serial - 1).padStart(serial.length, '0')
    : start !== undefined
      ? c.mark + ' ' + (start + step * (p.serial - 1))
      : c.key === 'sax3322' || c.key === 'saxOne'
        ? c.mark +
          ' ' +
          ((c.key === 'saxOne' ? 3323 : 3322) + 2 * (p.serial - 1))
        : isThreeAxle(c.key)
          ? c.mark + ' ' + (Number(threeAxle[c.key].number) + p.serial - 1)
          : isSaxCoach(c.key)
            ? c.mark + ' ' + saxonNumber(c.key, p.serial)
            : c.key === 'bay243'
              ? bay243Number(p.serial)
              : isBay339(c.model)
                ? bay339Number(p.serial, c.cab === 'always')
                : `${c.mark} ${43100 + p.serial}`;
}
function wagon(c: WagonClass, p: Purchase): Vehicle {
  const v = wagonVehicle(c, {
    administration: p.administration,
    id: p.id,
    number: wagonNumber(c, p),
    owner: OWN_FLEET,
  });
  return { ...v, kind: loadKind(c) };
}
export function purchasedVehicle(p: Purchase): Vehicle {
  const loco = locomotiveClasses.find((c) => c.model === p.model);
  if (loco) {
    if (p.model === XVIIIH.model)
      return locomotiveVehicle(loco, p.id, xviiihNumber(p.serial, 'purchase'));
    const number =
      regionalNumber(loco.key, p.serial, 'purchase') ??
      oldenburgNumber(loco.key, p.serial, 'purchase') ??
      cityNumber(loco.key, p.serial, 'purchase');
    if (number) return locomotiveVehicle(loco, p.id, number);
    if (p.model === VIB.model)
      return locomotiveVehicle(loco, p.id, vibNumber(p.serial, 'purchase'));
    if (p.model === WT5.model)
      return locomotiveVehicle(loco, p.id, wt5Number(p.serial, 'purchase'));
    const saxon = saxonRows.find((row) => row.key === loco.key);
    return locomotiveVehicle(
      loco,
      p.id,
      saxon
        ? loco.short + ' · ' + (Number(saxon.serial) + p.serial - 1)
        : (passengerNumber(loco.model, p.serial) ??
            unionNumber(loco.model, p.serial) ??
            `${loco.short} · ${7100 + p.serial}`),
    );
  }
  const goods = wagonClasses.find((c) => c.model === p.model);
  if (!goods) throw Error(`Unbekannte Bauart ${p.model}.`);
  return wagon(goods, p);
}
export function orderedVehicle(s: GameState, p: Purchase) {
  return purchasedVehicle(numberedOrder(p, s.purchases));
}
export function buyVehicle(
  s: GameState,
  model: string,
  administration?: Railway,
) {
  const reason = purchaseReason(s, model, administration);
  if (reason) throw Error(reason);
  const p = order(s, model, administration);
  s.purchases.push(p);
  const v = orderedVehicle(s, p);
  book(
    s,
    'Beschaffung',
    -v.purchaseCost,
    `${v.number} gekauft`,
    `kauf:${p.id}`,
  );
  const route = deliveryRoute(s)!;
  emit(
    s,
    route.run
      ? `${v.number} gekauft. Lieferung mit dem nächsten passenden Dg auf ${route.track}.`
      : `${v.number} gekauft. Steht in ${route.name} zur Übergabe bereit.`,
    'success',
  );
}
function order(
  s: GameState,
  model: string,
  administration?: Railway,
): Purchase {
  const serial = s.purchases.length + 1;
  return {
    id: `kauf-${serial}`,
    model,
    serial,
    time: s.time,
    visit: null,
    pickup: null,
    administration: administration ?? offerFor(model)!.suppliers[0],
  };
}
export function pendingPurchases(s: GameState) {
  return s.purchases.filter((p) => p.visit === null && !p.pickup);
}
export function deliverPurchases(
  s: GameState,
  visit: number,
  trainLength: number,
  limit: number,
  ids?: string[],
) {
  const delivered: string[] = [];
  let length = trainLength;
  for (const p of pendingPurchases(s)) {
    if (ids && !ids.includes(p.id)) continue;
    const v = orderedVehicle(s, p);
    if (
      length + COUPLER_GAP + v.length >
      Math.min(limit, MAX_VISITING_TRAIN_LENGTH)
    )
      break;
    length += COUPLER_GAP + v.length;
    s.vehicles[v.id] = v;
    p.visit = visit;
    delivered.push(v.id);
  }
  return delivered;
}
