import { LINE_TRAVEL_TIME } from '../simulation/line-blocks';
import { buildPreparedRoute } from '../simulation/prepared-routes';
import { pruneReservation } from '../simulation/signalling';
import { orderFor, cargoReason } from '../simulation/cargo';
import type { GameState, RouteReservation } from '../shared/types';
import {
  canService,
  SERVICE_DURATION,
  WATER_CAPACITY,
  COAL_CAPACITY,
} from '../simulation/service';
import {
  createWorld,
  visitingFleet,
  passengerFleet,
} from '../simulation/world';
import {
  consistLength,
  locate,
  occupancy,
  pathLength,
} from '../simulation/track';
import {
  crossingOccupants,
  makeReservation,
  reservationConflict,
} from '../simulation/signalling';
import {
  SERVICE_BRAKE,
  brakingDistance,
  speedLimit,
} from '../simulation/motion';
function shape(value: unknown, template: unknown): boolean {
  if (typeof template === 'number')
    return typeof value === 'number' && Number.isFinite(value);
  if (template === null)
    return (
      value === null || (typeof value === 'number' && Number.isFinite(value))
    );
  if (typeof template !== 'object') return typeof value === typeof template;
  if (Array.isArray(template))
    return Array.isArray(value) && value.every((x) => shape(x, template[0]));
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(template as Record<string, unknown>).every(([k, v]) =>
    shape((value as Record<string, unknown>)[k], v),
  );
}
export const SAVE_VERSION = 22;
export function validateSave(value: unknown): GameState {
  if (!value || typeof value !== 'object')
    throw Error('Ungültiger Spielstand.');
  const version = (value as { version?: unknown }).version;
  if (version !== SAVE_VERSION)
    throw Error(
      `Spielstand v${String(version ?? '?')} wird nicht unterstützt (aktuell v${SAVE_VERSION}). Bitte ein neues Spiel beginnen.`,
    );
  const base = createWorld();
  const s = structuredClone(value) as GameState;
  const eventsTemplate = [{ id: 0, time: 0, message: '', kind: '' }];
  const knownVehicles = { ...base.vehicles };
  if (s.freight) {
    if (
      !Number.isInteger(s.freight.visit) ||
      s.freight.visit < 1 ||
      s.freight.visit > 10000 ||
      !Array.isArray(s.freight.history)
    )
      throw Error('Ungültiger Übergabeumlauf.');
    for (let i = 1; i <= s.freight.visit; i++)
      Object.assign(knownVehicles, visitingFleet(base.vehicles, i));
  }
  if (s.passenger) Object.assign(knownVehicles, passengerFleet(base.vehicles));
  const reservationTemplate: RouteReservation = {
    released: false,
    mode: 'shunt',
    id: '',
    phase: 'active',
    consistId: '',
    start: 0,
    headAtStart: 0,
    end: 0,
    sections: [{ edgeId: '', legIndex: 0, low: 0, high: 0, releaseAt: 0 }],
    switches: [{ switchId: '', branch: '', releaseAt: 0 }],
    crossings: [{ crossingId: '', releaseAt: 0 }],
    signals: [{ signalId: '', passAt: 0, releaseAt: 0 }],
  };
  if (
    !shape(s, {
      ...base,
      vehicles: Object.fromEntries(
        Object.entries(knownVehicles).map(([id, v]) => {
          const copy: Partial<typeof v> = { ...v };
          delete copy.destination;
          delete copy.orderId;
          return [id, copy];
        }),
      ),
      orders: [
        {
          id: '',
          vehicleId: '',
          site: '',
          operation: '',
          commodity: '',
          amount: 0,
          duration: 0,
          remaining: 0,
          phase: '',
        },
      ],
      network: {
        ...base.network,
        turnouts: base.network.turnouts.map((t) => ({ ...t, clearance: {} })),
        signals: base.network.signals.map((s) => ({
          id: s.id,
          name: s.name,
          kind: s.kind,
          position: s.position,
          interlockingId: s.interlockingId,
          enabled: s.enabled,
        })),
      },
      events: eventsTemplate,
      reservations: [reservationTemplate],
      preparedRoutes: [{}],
      lineBlocks: [{ id: '', direction: '' }],
    })
  )
    throw Error('Unvollständiger Spielstand.');
  if (JSON.stringify(s.network) !== JSON.stringify(base.network)) {
    const copy = structuredClone(s.network);
    for (const sw of copy.switches) {
      const original = base.network.switches.find((x) => x.id === sw.id);
      if (!original || !sw.branches.includes(sw.active))
        throw Error('Ungültige Weiche.');
      sw.active = original.active;
    }
    for (const signal of copy.signals) {
      const reference = base.network.signals.find((x) => x.id === signal.id);
      if (!reference) throw Error('Unbekanntes Signal.');
      signal.enabled = reference.enabled;
    }
    if (JSON.stringify(copy) !== JSON.stringify(base.network))
      throw Error('Unbekannte Gleisnetzversion.');
  }
  if (
    !['automatic', 'manual'].includes(s.interlockingMode) ||
    ![1, 2, 4, 8].includes(s.speed) ||
    s.time < 0 ||
    !Number.isInteger(s.seed) ||
    !Number.isInteger(s.nextId) ||
    !s.events.length ||
    s.events.some(
      (e) =>
        !['info', 'success', 'warning'].includes(e.kind) ||
        !Number.isInteger(e.id) ||
        e.id >= s.nextId,
    )
  )
    throw Error('Ungültige Simulationsparameter.');
  const ids = new Set<string>(),
    consists = new Set<string>();
  for (const c of s.consists) {
    if (
      consists.has(c.id) ||
      !c.vehicleIds.length ||
      !c.path.length ||
      c.speed < 0 ||
      c.speed > 8 + 1e-6 ||
      !['shunt', 'train'].includes(c.movementMode) ||
      c.acceleration < -SERVICE_BRAKE - 1e-6 ||
      c.acceleration > 0.6 + 1e-6 ||
      !['destination', 'occupied', 'manual', 'signal'].includes(c.stopReason) ||
      (c.target === null && (c.speed !== 0 || c.acceleration !== 0))
    )
      throw Error('Ungültiger Verband.');
    if (
      c.plan !== undefined &&
      (!shape(c.plan, { edgeId: '', distance: 0 }) ||
        !s.network.edges[c.plan.edgeId] ||
        c.plan.distance < 0 ||
        c.plan.distance > s.network.edges[c.plan.edgeId].geometry.length ||
        c.target !== null)
    )
      throw Error('Ungültiges vorgemerktes Fahrziel.');
    if (c.service !== undefined) {
      if (
        !shape(c.service, { kind: '', remaining: 0 }) ||
        !Object.hasOwn(SERVICE_DURATION, c.service.kind) ||
        c.service.remaining <= 0 ||
        c.service.remaining > SERVICE_DURATION[c.service.kind]
      )
        throw Error('Ungültiger Lokdienst.');
      const copy = { ...c };
      delete copy.service;
      if (canService(s, copy, c.service.kind) || c.plan)
        throw Error('Lokdienst außerhalb der Lokstation.');
    }
    consists.add(c.id);
    for (const id of c.vehicleIds) {
      if (ids.has(id) || !knownVehicles[id])
        throw Error('Doppelte oder unbekannte Fahrzeugidentität.');
      ids.add(id);
      const v = s.vehicles[id],
        b = knownVehicles[id];
      if (
        v.length !== b.length ||
        v.kind !== b.kind ||
        ![1, -1].includes(v.facing) ||
        v.water < 0 ||
        v.water > Math.max(WATER_CAPACITY, b.water) ||
        v.fuel < 0 ||
        v.fuel > Math.max(COAL_CAPACITY, b.fuel) ||
        v.load < 0 ||
        v.load > v.capacity ||
        v.condition < 0 ||
        v.condition > 100
      )
        throw Error('Ungültiges Fahrzeug.');
    }
    for (let i = 0; i < c.path.length; i++) {
      const l = c.path[i],
        e = s.network.edges[l.edgeId];
      if (!e || ![1, -1].includes(l.direction))
        throw Error('Ungültiger Gleispfad.');
      if (i > 0) {
        const prev = c.path[i - 1],
          p = s.network.edges[prev.edgeId];
        if (
          (prev.direction === 1 ? p.to : p.from) !==
          (l.direction === 1 ? e.from : e.to)
        )
          throw Error('Unterbrochener Gleispfad.');
        const nodeId = prev.direction === 1 ? p.to : p.from;
        const sw = s.network.switches.find((x) => x.nodeId === nodeId);
        if (sw && prev.edgeId !== sw.stem && l.edgeId !== sw.stem)
          throw Error('Ungültiger Weichenübergang im Spielstand.');
      }
    }
    if (
      c.head < consistLength(s, c) - 1e-6 ||
      c.head > pathLength(s.network, c.path) + 1e-6 ||
      (c.target !== null &&
        (c.target < c.head || c.target > pathLength(s.network, c.path)))
    )
      throw Error('Verband außerhalb des Gleises.');
  }
  if (
    ids.size !== Object.keys(knownVehicles).length ||
    Object.keys(s.vehicles).length !== Object.keys(knownVehicles).length
  )
    throw Error('Fahrzeugbestand unvollständig.');
  const occ = occupancy(s);
  for (let i = 0; i < occ.length; i++)
    for (let j = i + 1; j < occ.length; j++) {
      const a = occ[i],
        b = occ[j];
      if (
        a.vehicleId !== b.vehicleId &&
        a.edgeId === b.edgeId &&
        Math.min(a.high, b.high) - Math.max(a.low, b.low) > 1e-6
      )
        throw Error('Überlappende Fahrzeuge.');
    }
  for (const crossing of s.network.crossings)
    if (
      new Set(crossingOccupants(s, crossing).map((o) => o.consistId)).size > 1
    )
      throw Error(
        'Mehrere Verbände im gemeinsamen Kreuzungsbereich. Originalspielstand bleibt erhalten.',
      );
  for (const c of s.consists) {
    if (c.offstage !== undefined) {
      if (
        !['east', 'west'].includes(c.offstage) ||
        c.target !== null ||
        c.speed !== 0 ||
        c.acceleration !== 0 ||
        c.plan ||
        c.service ||
        c.signalWait ||
        s.reservations.some((r) => r.consistId === c.id)
      )
        throw Error('Ungültiger Verband außerhalb der Betriebsstelle.');
      const edgeId = c.offstage === 'east' ? 'approachEast' : 'lead';
      const parts = occupancy({
        ...s,
        consists: [{ ...c, offstage: undefined }],
      });
      if (
        parts.some(
          (o) =>
            o.edgeId !== edgeId ||
            o.low < s.network.edges[edgeId].geometry.length - 220,
        )
      )
        throw Error('Außengrenze noch nicht vollständig geräumt.');
      if (!s.freight && !s.passenger)
        throw Error('Unbekannter externer Verband.');
    }
    if (c.journey) {
      if (
        !shape(c.journey, { edgeId: '', distance: 0 }) ||
        !s.network.edges[c.journey.edgeId] ||
        c.journey.distance < 0 ||
        c.journey.distance >
          s.network.edges[c.journey.edgeId].geometry.length ||
        c.offstage ||
        !c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive')
      )
        throw Error('Ungültiger laufender Fahrauftrag.');
    }
    if (c.signalWait) {
      const w = c.signalWait,
        sig = s.network.signals.find((sig) => sig.id === w.signalId);
      if (
        !shape(w, { signalId: '', edgeId: '', distance: 0 }) ||
        !sig ||
        sig.kind === 'distant' ||
        !s.network.edges[w.edgeId] ||
        w.distance < 0 ||
        w.distance > s.network.edges[w.edgeId].geometry.length ||
        c.stopReason !== 'signal' ||
        (c.movementMode === 'shunt' && sig.kind === 'semaphore')
      )
        throw Error('Ungültiges Warten vor Signal.');
      const stop = locate(s.network, c.path, c.target ?? c.head);
      const gap =
        (sig.position.distance - stop.distance) * sig.position.direction;
      if (
        stop.edgeId !== sig.position.edgeId ||
        stop.direction !== sig.position.direction ||
        gap < -1e-5 ||
        gap > 5 + 1e-5 ||
        (c.target !== null && Math.abs(gap - 5) > 1e-5)
      )
        throw Error('Signalhalt außerhalb des Haltepunkts.');
      if (
        c.target === null &&
        (!c.plan ||
          c.plan.edgeId !== w.edgeId ||
          c.plan.distance !== w.distance)
      )
        throw Error('Warteziel fehlt.');
    }
  }
  if (
    !Array.isArray(s.lineBlocks) ||
    s.lineBlocks.length !== 2 ||
    s.lineBlocks[0]?.id !== 'east' ||
    s.lineBlocks[1]?.id !== 'west'
  )
    throw Error('Ungültige Streckenblöcke.');
  for (const line of s.lineBlocks) {
    if (
      !['inbound', 'outbound'].includes(line.direction) ||
      Object.keys(line).sort().join() !== 'direction,id,returning'
    )
      throw Error('Ungültiger Streckenblock.');
    if (line.returning === null) continue;
    const r = line.returning,
      train = s.consists.find((c) => c.id === r?.consistId);
    if (
      typeof r !== 'object' ||
      Object.keys(r).sort().join() !== 'consistId,releaseAt' ||
      !Number.isFinite(r.releaseAt) ||
      r.releaseAt < s.time - 1e-6 ||
      r.releaseAt > s.time + LINE_TRAVEL_TIME + 1e-6 ||
      line.direction !== 'outbound' ||
      !train ||
      train.offstage !== line.id
    )
      throw Error('Ungültiger Rückblock.');
  }
  const preparedIds = new Set<string>();
  for (const p of s.preparedRoutes) {
    if (
      !shape(p, {
        id: '',
        signalId: '',
        edgeId: '',
        distance: 0,
        path: [{ edgeId: '', direction: 1 }],
        reservation: reservationTemplate,
      }) ||
      preparedIds.has(p.id)
    )
      throw Error('Ungültige vorbereitete Fahrstraße.');
    if (
      p.usedBy !== undefined &&
      (typeof p.usedBy !== 'string' || s.interlockingMode !== 'manual')
    )
      throw Error('Ungültige vorbereitete Fahrstraße.');
    const expected = buildPreparedRoute(
      s,
      p.signalId,
      p.edgeId,
      p.distance,
      false,
      p.usedBy,
    );
    if (
      JSON.stringify(p) !== JSON.stringify(expected) ||
      (p.usedBy
        ? reservationConflict(
            s,
            { ...p.reservation, consistId: p.usedBy },
            true,
          )
        : reservationConflict(s, p.reservation))
    )
      throw Error(
        'Manipulierte oder widersprüchliche vorbereitete Fahrstraße.',
      );
    preparedIds.add(p.id);
  }
  const reservationOwners = new Set<string>();
  for (const r of s.reservations) {
    const c = s.consists.find((c) => c.id === r.consistId);
    if (
      !c ||
      !['set', 'active', 'held'].includes(r.phase) ||
      r.mode !== c.movementMode ||
      (r.phase !== 'held') !== (c.target !== null) ||
      reservationOwners.has(c.id) ||
      (r.released &&
        (r.phase !== 'active' ||
          r.switches.length > 0 ||
          r.crossings.length > 0)) ||
      r.start < 0 ||
      r.headAtStart > c.head + 1e-6 ||
      Math.abs(r.headAtStart - r.start - consistLength(s, c)) > 1e-6 ||
      r.start > c.head - consistLength(s, c) + 1e-6 ||
      r.end < (c.target ?? c.head) - 1e-6 ||
      r.end > pathLength(s.network, c.path) + 1e-6
    )
      throw Error('Ungültige Fahrstraßenreservierung.');
    if (r.phase === 'set' && (c.speed !== 0 || c.acceleration !== 0))
      throw Error('Festgelegte Fahrt darf noch nicht rollen.');
    reservationOwners.add(c.id);
    const expected = makeReservation(
      s,
      { ...c, target: r.end },
      r.start,
      r.headAtStart,
    );
    expected.phase = r.phase;
    expected.released = r.released;
    pruneReservation(s, c, expected);
    if (JSON.stringify(r) !== JSON.stringify(expected))
      throw Error('Unvollständige oder manipulierte Fahrstraße.');
    for (const lock of r.switches)
      if (
        s.network.switches.find((sw) => sw.id === lock.switchId)?.active !==
        lock.branch
      )
        throw Error('Weichenstellung widerspricht Fahrstraße.');
    if (reservationConflict(s, r))
      throw Error('Konflikt im reservierten Fahrweg.');
  }
  for (const c of s.consists)
    if (c.target !== null) {
      if (!reservationOwners.has(c.id))
        throw Error('Fahrt ohne Fahrstraßenreservierung.');
      if (
        c.speed > speedLimit(s, c) + 1e-6 ||
        brakingDistance(c.speed) > c.target - c.head + 1e-6
      )
        throw Error('Ungültige Bewegung oder unzureichender Bremsweg.');
    }
  if (s.freight) {
    const f = s.freight;
    if (
      typeof f.enabled !== 'boolean' ||
      !Number.isInteger(f.interval) ||
      f.interval < 60 ||
      f.interval > 7200 ||
      !Number.isFinite(f.nextDue) ||
      f.nextDue < 0 ||
      !Number.isFinite(f.availableAt) ||
      f.availableAt < 0 ||
      !Array.isArray(f.history) ||
      ![f.visit - 1, f.visit].includes(f.history.length)
    )
      throw Error('Ungültiger Güterfahrplan.');
    const collected = new Set<string>();
    let last = 0;
    for (let i = 0; i < f.history.length; i++) {
      const h = f.history[i],
        incoming = Object.keys(visitingFleet(base.vehicles, i + 1)).filter(
          (id) => id !== 'g8-01',
        );
      if (
        h.visit !== i + 1 ||
        JSON.stringify(h.incomingIds) !== JSON.stringify(incoming) ||
        !Array.isArray(h.outboundIds) ||
        !h.outboundIds.length ||
        !Number.isFinite(h.departedAt) ||
        h.departedAt < last ||
        h.departedAt > s.time
      )
        throw Error('Ungültiges Übergabearchiv.');
      for (const id of h.outboundIds) {
        if (
          !knownVehicles[id] ||
          knownVehicles[id].kind !== 'wagon' ||
          collected.has(id)
        )
          throw Error('Doppelte oder unbekannte Abholung.');
        collected.add(id);
      }
      last = h.departedAt;
    }
    if ((f.phase === 'complete') !== (f.history.length === f.visit))
      throw Error('Übergabeumlauf widerspricht Archiv.');
  }
  const ordered = new Set<string>();
  for (const order of s.orders) {
    const v = s.vehicles[order.vehicleId];
    if (
      !v ||
      v.kind !== 'wagon' ||
      ordered.has(v.id) ||
      order.id !== `A-${v.id}` ||
      v.orderId !== order.id ||
      !['pending', 'working', 'ready', 'collected'].includes(order.phase)
    )
      throw Error('Ungültiger Wagenauftrag.');
    ordered.add(v.id);
    const expected = orderFor({
      ...v,
      load: order.operation === 'unload' ? 8 : 0,
    });
    if (
      order.site !== expected.site ||
      order.operation !== expected.operation ||
      order.commodity !== expected.commodity ||
      order.amount !== expected.amount ||
      order.amount > v.capacity ||
      order.duration !== expected.duration ||
      order.remaining < 0 ||
      order.remaining > order.duration
    )
      throw Error('Manipulierter Wagenauftrag.');
    if (order.operation === 'unload' && v.model.startsWith('Om'))
      throw Error('Unpassende Wagenbauart für Auftrag.');
    if (order.phase === 'pending' && order.remaining !== order.duration)
      throw Error('Ungültiger Auftragsfortschritt.');
    if (['ready', 'collected'].includes(order.phase) && order.remaining !== 0)
      throw Error('Unfertiger Wagenauftrag.');
    const expectedLoad =
      order.operation === 'load'
        ? order.amount * (1 - order.remaining / order.duration)
        : (order.amount * order.remaining) / order.duration;
    if (
      Math.abs(v.load - expectedLoad) > 1e-6 ||
      v.cargo !== (v.load > 1e-7 ? order.commodity : 'Leer')
    )
      throw Error('Ladung widerspricht Wagenauftrag.');
    const dest =
      order.phase === 'collected'
        ? 'Lindenau'
        : order.phase === 'ready'
          ? 'Lindenau · Übergabe'
          : order.site === 'mine'
            ? 'Schotterwerk'
            : 'Sägewerk';
    if (v.destination !== dest) throw Error('Wagenziel widerspricht Auftrag.');
    if (order.phase === 'working') {
      const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
      if (
        order.remaining <= 0 ||
        c.plan ||
        cargoReason(s, { ...order, phase: 'pending' })
      )
        throw Error(
          'Ladearbeiten außerhalb der Ladezone oder bei aktiver Fahrt.',
        );
    }
    if (
      order.phase === 'collected' &&
      !s.freight?.history.some((h) => h.outboundIds.includes(v.id))
    )
      throw Error('Wagen noch nicht abgeholt.');
  }
  if (
    ordered.size !==
    Object.values(s.vehicles).filter((v) => v.kind === 'wagon').length
  )
    throw Error('Wagenaufträge unvollständig.');
  if (s.freight) {
    const f = s.freight,
      c = s.consists.find((c) => c.id === f.consistId);
    const expected = Object.keys(visitingFleet(base.vehicles, f.visit)).filter(
      (id) => id !== 'g8-01',
    );
    if (
      !shape(f, {
        phase: '',
        consistId: '',
        incomingIds: [''],
        cooldown: 0,
        waitReason: '',
      }) ||
      ![
        'scheduled',
        'requested',
        'approaching',
        'atSignal',
        'arriving',
        'clearingWest',
        'returnEast',
        'waiting',
        'collecting',
        'departing',
        'complete',
      ].includes(f.phase) ||
      f.cooldown < 0 ||
      f.cooldown > 2 ||
      !c?.vehicleIds.includes('g8-01') ||
      JSON.stringify(f.incomingIds) !== JSON.stringify(expected)
    )
      throw Error('Ungültiger Übergabedienst.');
    if (['collecting', 'departing', 'complete'].includes(f.phase)) {
      if (
        !Array.isArray(f.outboundIds) ||
        !f.outboundIds.length ||
        new Set(f.outboundIds).size !== f.outboundIds.length ||
        f.outboundIds.some(
          (id) => !knownVehicles[id] || knownVehicles[id].kind !== 'wagon',
        ) ||
        !['g2', 'g3', 'g4'].includes(f.outboundEdge ?? '') ||
        typeof f.outboundConsistId !== 'string'
      )
        throw Error('Ungültiger Abholauftrag.');
      if (
        f.outboundIds.some(
          (id) =>
            !s.orders.some(
              (order) =>
                order.vehicleId === id &&
                order.phase ===
                  (f.phase === 'complete' ? 'collected' : 'ready'),
            ),
        )
      )
        throw Error('Abholzug enthält unfertige Wagenaufträge.');
      if (
        f.phase === 'collecting' &&
        !s.consists.some(
          (x) =>
            x.id === f.outboundConsistId &&
            JSON.stringify(x.vehicleIds) === JSON.stringify(f.outboundIds),
        )
      )
        throw Error('Abholzug nicht gefunden.');
      if (
        f.phase !== 'collecting' &&
        !f.outboundIds.every((id) => c.vehicleIds.includes(id))
      )
        throw Error('Abgeholte Fahrzeuge fehlen.');
    }
    if (
      ['waiting', 'complete'].includes(f.phase) &&
      (c.target !== null ||
        c.speed !== 0 ||
        s.reservations.some((r) => r.consistId === c.id))
    )
      throw Error('Wartender Übergabezug darf nicht rollen.');
  }
  if (s.passenger) {
    const p = s.passenger,
      c = s.consists.find((c) => c.id === p.consistId);
    if (
      !shape(p, {
        enabled: true,
        interval: 0,
        nextDue: 0,
        availableAt: 0,
        visit: 0,
        completedVisits: 0,
        stops: 0,
        direction: '',
        phase: '',
        consistId: '',
        dwellRemaining: 0,
        cooldown: 0,
        waitReason: '',
      }) ||
      !Number.isInteger(p.interval) ||
      p.interval < 60 ||
      p.interval > 7200 ||
      p.nextDue < 0 ||
      p.availableAt < 0 ||
      ![p.visit, p.completedVisits, p.stops].every(Number.isInteger) ||
      p.completedVisits < 0 ||
      p.completedVisits > p.stops ||
      p.stops > p.visit ||
      p.visit - p.completedVisits > 1 ||
      !['eastbound', 'westbound'].includes(p.direction) ||
      ![
        'scheduled',
        'approaching',
        'atSignal',
        'arriving',
        'boarding',
        'departing',
      ].includes(p.phase) ||
      p.dwellRemaining < 0 ||
      p.dwellRemaining > 60 ||
      p.cooldown < 0 ||
      p.cooldown > 2 ||
      !c ||
      JSON.stringify(c.vehicleIds) !==
        JSON.stringify([
          't11-01',
          'personenwagen-1',
          'personenwagen-2',
          'personenwagen-3',
        ])
    )
      throw Error('Ungültiger Personenfahrplan.');
    if ((p.phase === 'scheduled') !== !!c.offstage)
      throw Error('Personenzug außerhalb seines Fahrplans.');
    if (
      p.phase === 'boarding' &&
      (c.target !== null ||
        c.speed !== 0 ||
        occupancy(s)
          .filter((o) => o.consistId === c.id)
          .some((o) => o.edgeId !== 'g1' || o.low < 220 || o.high > 400))
    )
      throw Error('Fahrgastwechsel außerhalb des Bahnsteigs.');
    for (const id of ['personenwagen-1', 'personenwagen-2', 'personenwagen-3'])
      if (
        s.vehicles[id].orderId !== null ||
        s.vehicles[id].cargo !== 'Reisende' ||
        s.vehicles[id].load !== 3
      )
        throw Error('Ungültiger Personenwagen.');
  }
  return structuredClone(s);
}
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rail-freight', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('saves');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function saveGame(state: GameState) {
  const database = await db();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction('saves', 'readwrite');
      transaction.objectStore('saves').put(state, 'slot-1');
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}
export async function loadGame(): Promise<GameState> {
  const database = await db();
  try {
    return await new Promise((resolve, reject) => {
      const request = database
        .transaction('saves')
        .objectStore('saves')
        .get('slot-1');
      request.onsuccess = () => {
        try {
          if (!request.result) throw Error('Noch kein Spielstand vorhanden.');
          resolve(validateSave(request.result));
        } catch (e) {
          reject(e);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}
