import { threeAxle, isThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach, saxCoaches } from '../shared/sax-express';
import { saxonRows } from './locomotive-rows-p';
import { passengerNumber } from '../shared/p42-family';
import { unionNumber } from '../shared/t13-layout';
import { locomotiveFamily } from '../shared/locomotive-families';
import { bay243Number } from '../shared/bay243';
import { bay339Number, isBay339 } from '../shared/bay339';
import { localCars } from '../shared/bay-local-spec';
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
  ...Object.keys(bayCars),
  ...Object.keys(localCars),
  'sax09',
  'sax10',
  ...Object.keys(threeAxle),
  'sax503',
  'sax250',
  'sax1808',
  'sax64',
  'sax1047',
  'sax24',
  'sax959',
  'ab4u',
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
  if (!o) return 'Diese Bauart wird nicht angeboten.';
  if (administration !== undefined && !o.suppliers.includes(administration))
    return 'Diese Verwaltung bietet die Bauart nicht an.';
  if (s.ledger.balance < o.price) return 'Kassenbestand reicht nicht.';
  return null;
}

function wagon(c: WagonClass, p: Purchase): Vehicle {
  const v = wagonVehicle(c, {
    administration: p.administration,
    id: p.id,
    number: isThreeAxle(c.key)
      ? c.mark + ' ' + (Number(threeAxle[c.key].number) + p.serial - 1)
      : isSaxCoach(c.key)
        ? c.mark + ' ' + (Number(saxCoaches[c.key].number) + p.serial - 1)
        : c.key === 'bay243'
          ? bay243Number(p.serial)
          : isBay339(c.model)
            ? bay339Number(p.serial, c.cab === 'always')
            : `${c.mark} ${43100 + p.serial}`,
    owner: OWN_FLEET,
  });
  return { ...v, kind: loadKind(c) };
}

export function purchasedVehicle(p: Purchase): Vehicle {
  const loco = locomotiveClasses.find((c) => c.model === p.model);
  if (loco) {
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

export function buyVehicle(
  s: GameState,
  model: string,
  administration?: Railway,
) {
  const reason = purchaseReason(s, model, administration);
  if (reason) throw Error(reason);
  const p = order(s, model, administration);
  s.purchases.push(p);
  const v = purchasedVehicle(p);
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
      : `${v.number} gekauft. Anlieferung mit der nächsten Übergabe aus ${route.name}.`,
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
  count = Infinity,
) {
  const delivered: string[] = [];
  let length = trainLength;
  for (const p of pendingPurchases(s).slice(0, count)) {
    const v = purchasedVehicle(p);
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
