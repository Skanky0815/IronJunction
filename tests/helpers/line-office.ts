import type {
  Passage,
  LinkedTrain,
  LineRequest,
  LineTransfer,
  TransferPhase,
} from '../../src/shared/linked-types';
import { LINE_VMAX_KMH } from '../../src/simulation/line-speed';
import { KMH } from '../../src/simulation/motion-constants';
import { FIXED_DT } from '../../src/simulation/engine';
import { sameTrain } from '../../src/linked/train-identity';
import { homeOf } from '../../src/linked/vehicle-ids';

export type LineOffice = {
  tick: number;
  revision: number;
  transfers: LineTransfer[];
  passages: Passage[];
};

export type Verdict = { ok: boolean; reason: string | null };

const OK: Verdict = { ok: true, reason: null };
const reject = (reason: string): Verdict => ({ ok: false, reason });
const HOLDS_LINE: TransferPhase[] = ['accepted', 'departed'];

export function lineOffice(): LineOffice {
  return { tick: 0, revision: 0, transfers: [], passages: [] };
}

export function holderOf(office: LineOffice, vehicleId: string) {
  const last = office.transfers
    .filter(
      (t) =>
        (t.phase === 'departed' || t.phase === 'entered') &&
        t.train.vehicles.some((v) => v.id === vehicleId),
    )
    .sort((a, b) => b.order - a.order)[0];
  const scheduled = office.passages.findLast((p) =>
    p.vehicles.some((v) => v.id === vehicleId),
  );
  if (scheduled && (scheduled.order ?? 0) > (last?.order ?? 0))
    return scheduled.to;
  if (!last) return homeOf(vehicleId);
  return last.phase === 'departed' ? `line:${last.id}` : last.to;
}

function advance(office: LineOffice, t: LineTransfer, phase: TransferPhase) {
  t.phase = phase;
  t.revision = ++office.revision;
  return OK;
}

function trainIssue(
  office: LineOffice,
  station: string,
  train: LinkedTrain | Passage,
) {
  const ids = train.vehicles.map((v) => v.id);
  if (!ids.length || new Set(ids).size !== ids.length)
    return 'Ungültige Fahrzeugliste.';
  if (
    !('type' in train) &&
    (!Number.isFinite(train.seconds) || train.seconds <= 0)
  )
    return 'Ungültige Fahrzeit.';
  if (train.cargo.some((c) => !ids.includes(c.vehicleId)))
    return 'Ladung ohne Wagen.';
  const foreign = ids.find((id) => holderOf(office, id) !== station);
  return foreign ? `${foreign} gehört nicht zu ${station}.` : null;
}

function offer(
  office: LineOffice,
  request: Extract<LineRequest, { type: 'offer' }>,
) {
  if (office.transfers.some((t) => t.id === request.id)) return OK;
  if (request.station === request.to) return reject('Unbekanntes Ziel.');
  const issue = trainIssue(office, request.station, request.train);
  if (issue) return reject(issue);
  office.transfers.push({
    id: request.id,
    from: request.station,
    to: request.to,
    phase: 'offered',
    revision: ++office.revision,
    order: 0,
    train: structuredClone(request.train),
    arrivesAt: null,
  });
  return OK;
}

function accept(office: LineOffice, t: LineTransfer) {
  if (t.phase !== 'offered') return reject('Angebot nicht mehr offen.');
  if (office.transfers.some((x) => HOLDS_LINE.includes(x.phase)))
    return reject('Strecke belegt.');
  return advance(office, t, 'accepted');
}

function withdraw(office: LineOffice, t: LineTransfer) {
  if (t.phase !== 'offered' && t.phase !== 'accepted')
    return reject('Fahrt nicht mehr rücknehmbar.');
  return advance(office, t, 'withdrawn');
}

function depart(office: LineOffice, t: LineTransfer, train: LinkedTrain) {
  if (t.phase !== 'accepted') return reject('Fahrt nicht angenommen.');
  const issue = trainIssue(office, t.from, train);
  if (issue) return reject(issue);
  if (!sameTrain(t.train, train))
    return reject('Der Zug stimmt nicht mit dem angenommenen Angebot überein.');
  t.train = structuredClone(train);
  t.arrivesAt = office.tick + Math.ceil(train.seconds / FIXED_DT);
  t.order = office.revision + 1;
  return advance(office, t, 'departed');
}

function enter(office: LineOffice, t: LineTransfer) {
  if (t.phase !== 'departed') return reject('Kein Zug auf der Strecke.');
  if (office.tick < t.arrivesAt!) return reject('Zug noch unterwegs.');
  return advance(office, t, 'entered');
}

const RESULT = {
  accept: ['accepted', 'departed', 'entered'],
  refuse: ['refused'],
  withdraw: ['withdrawn'],
  depart: ['departed', 'entered'],
  enter: ['entered'],
} satisfies Record<string, TransferPhase[]>;

function invalidManifest(request: Passage) {
  const { speed = 0 } = request;
  if (
    !Number.isFinite(speed) ||
    speed < 0 ||
    speed > LINE_VMAX_KMH * KMH ||
    (request.returnFor && speed > 0)
  )
    return reject('Ungültige Übergabegeschwindigkeit.');
  if (
    new Set(request.cargo.map((x) => x.vehicleId)).size !== request.cargo.length
  )
    return reject('Doppelte Wagenkarte.');
  if (request.brakes.some((id) => !request.vehicles.some((v) => v.id === id)))
    return reject('Bremser ohne Wagen.');
  if (
    request.cargo.some(
      (load) =>
        !request.vehicles.some(
          (v) =>
            v.id === load.vehicleId &&
            v.load === load.amount &&
            v.cargo === load.commodity,
        ),
    )
  )
    return reject('Abweichende Ladung.');
  return null;
}

function recordPassage(office: LineOffice, request: Passage) {
  if (
    !request.id.startsWith(request.station + ':') ||
    !Number.isFinite(request.at)
  )
    return reject('Ungültige Zugmeldung.');
  const known = office.passages.find((p) => p.id === request.id);
  if (known)
    return known.to === request.to &&
      (known.speed ?? 0) === (request.speed ?? 0) &&
      sameTrain(known, request) &&
      known.returnFor === request.returnFor
      ? OK
      : reject('Abweichende Zugmeldung.');
  const invalid = invalidManifest(request);
  if (invalid) return invalid;
  const issue = trainIssue(office, request.station, request);
  if (issue) return reject(issue);
  if (
    request.vehicles[0].kind !== 'locomotive' ||
    request.station === request.to
  )
    return reject('Ungültiger Fahrplanverband.');
  office.passages.push({
    ...structuredClone(request),
    order: ++office.revision,
  });
  return OK;
}

export function handleRequest(
  office: LineOffice,
  request: LineRequest,
): Verdict {
  if (request.type === 'passage') return recordPassage(office, request);
  if (request.type === 'offer') return offer(office, request);
  const t = office.transfers.find((x) => x.id === request.id);
  if (!t) return reject('Unbekannte Fahrt.');
  const sender =
    request.type === 'withdraw' || request.type === 'depart' ? t.from : t.to;
  if (sender !== request.station) return reject('Falscher Bahnhof.');
  if ((RESULT[request.type] as TransferPhase[]).includes(t.phase)) return OK;
  switch (request.type) {
    case 'accept':
      return accept(office, t);
    case 'refuse':
      if (t.phase !== 'offered') return reject('Angebot nicht mehr offen.');
      return advance(office, t, 'refused');
    case 'withdraw':
      return withdraw(office, t);
    case 'depart':
      return depart(office, t, request.train);
    case 'enter':
      return enter(office, t);
  }
}

export function transfersFor(office: LineOffice, station: string) {
  return structuredClone(
    office.transfers.filter((t) => t.from === station || t.to === station),
  );
}
