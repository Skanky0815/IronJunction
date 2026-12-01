import { LINE_TRAVEL_TIME } from '../simulation/line-blocks';
import { detectRoute } from '../simulation/detected-routes';
import { buildPreparedRoute } from '../simulation/prepared-routes';
import { archiveTraffic } from '../simulation/traffic';
import { pruneReservation } from '../simulation/signalling';
import { orderFor, syncCargoVehicle, cargoReason } from '../simulation/cargo';
import removedWorks from './fixtures/works-v4.json';
import { buildTurnouts, findCrossings } from '../simulation/trackwork';
import { composite, parallelOffset } from '../simulation/geometry';
import type {
  GameState,
  RouteReservation,
  Leg,
  Network,
  Consist,
} from '../shared/types';
import legacyNetwork from './fixtures/network-v2.json';
import networkV3 from './fixtures/network-v3.json';
import legacyStock from './fixtures/stock-v2.json';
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
// Map archived yard paths onto the new ladder while preserving directed order.
function remapConsist(old: Network, next: Network, c: Consist) {
  const original = structuredClone(c.path);
  if (original.some((l) => l.edgeId === 'works'))
    throw Error(
      'Spielstand nutzt die entfernte Werkskreuzung. Originalspielstand bleibt erhalten.',
    );
  const viaG2 = original.some((l) => l.edgeId === 'g2');
  const path: Leg[] = [],
    starts: number[] = [],
    sizes: number[] = [];
  let total = 0;
  for (const l of original) {
    let edges =
      l.edgeId === 'g3'
        ? ['ab', 'ab2', 'g3', 'cd', 'cd2']
        : l.edgeId === 'ab'
          ? [viaG2 ? 'ab' : 'g1']
          : l.edgeId === 'cd'
            ? [viaG2 ? 'cd2' : 'g1']
            : [l.edgeId];
    if (l.direction === -1) edges = edges.toReversed();
    const size = edges.reduce(
      (sum, id) => sum + next.edges[id].geometry.length,
      0,
    );
    if (
      edges.length === 1 &&
      path.at(-1)?.edgeId === edges[0] &&
      path.at(-1)?.direction === l.direction
    ) {
      starts.push(total - size);
    } else {
      starts.push(total);
      path.push(...edges.map((edgeId) => ({ edgeId, direction: l.direction })));
      total += size;
    }
    sizes.push(size);
  }
  const map = (coordinate: number) => {
    const p = locate(old, original, coordinate),
      l = original[p.index];
    let offset: number;
    if (!viaG2 && ['ab', 'g1', 'cd'].includes(l.edgeId)) {
      const at =
        p.distance + (l.edgeId === 'g1' ? 100 : l.edgeId === 'cd' ? 440 : 0);
      offset = l.direction === 1 ? at : next.edges.g1.geometry.length - at;
    } else {
      const oldLength = old.edges[l.edgeId].geometry.length;
      offset =
        ((l.direction === 1 ? p.distance : oldLength - p.distance) /
          oldLength) *
        sizes[p.index];
    }
    return starts[p.index] + offset;
  };
  c.path = path;
  c.head = map(c.head);
  if (c.target !== null) c.target = map(c.target);
  return map;
}
function alignSwitches(network: Network, c: Consist) {
  for (let i = 1; i < c.path.length; i++) {
    const a = c.path[i - 1],
      b = c.path[i],
      edge = network.edges[a.edgeId];
    const sw = network.switches.find(
      (x) => x.nodeId === (a.direction === 1 ? edge.to : edge.from),
    );
    if (sw) {
      const branch = [a.edgeId, b.edgeId].find((id) =>
        sw.branches.includes(id),
      );
      if (branch) sw.active = branch;
    }
  }
}
function legacyRouteMatches(
  a: RouteReservation,
  b: RouteReservation,
  omitMode = false,
) {
  const left: Partial<RouteReservation> = { ...a },
    right: Partial<RouteReservation> = { ...b };
  if (left.released === true) return false;
  delete left.released;
  delete right.released;
  if (omitMode) delete right.mode;
  return JSON.stringify(left) === JSON.stringify(right);
}
export function validateSave(value: unknown): GameState {
  const previousVersion = (value as { version?: number } | null)?.version;
  const currentBase = createWorld();
  const base = structuredClone(currentBase);
  // Networks before v21 had no stop markers; they are added after the
  // network check, so historical networks stay valid unchanged.
  const legacyMarkers =
    typeof previousVersion === 'number' && previousVersion <= 20;
  if (legacyMarkers) {
    delete (base.network as { stopMarkers?: unknown }).stopMarkers;
    // Saves derived from a current network may already carry exactly the
    // current markers; any other marker set is rejected.
    const network = (value as { network?: { stopMarkers?: unknown } } | null)
      ?.network;
    if (
      network &&
      'stopMarkers' in network &&
      JSON.stringify(network.stopMarkers) !==
        JSON.stringify(currentBase.network.stopMarkers)
    )
      throw Error('Unbekannte Gleisnetzversion.');
  }
  if (typeof previousVersion === 'number' && previousVersion <= 18) {
    base.network.signals.find((sig) => sig.id === 'B')!.interlockingId = 'Fw';
  }
  if (typeof previousVersion === 'number' && previousVersion <= 17) {
    const oldPoints: Record<string, { x: number; y: number }> = {
      Fw: { x: 330, y: 372 },
      Fo: { x: 1105, y: 372 },
      Ai: { x: 1300, y: 377 },
      Bw: { x: 35, y: 390 },
    };
    for (const box of base.network.interlockings) box.point = oldPoints[box.id];
  }
  if (typeof previousVersion === 'number' && previousVersion <= 16) {
    base.network.nodes.depot.point = { x: -230, y: 470 };
    base.network.edges.depot.geometry = composite(
      parallelOffset({ x: 70, y: 350 }, Math.PI, 300, -120),
    );
    base.network.turnouts = buildTurnouts(base.network);
    base.network.crossings = findCrossings(base.network);
  }
  if (typeof previousVersion === 'number' && previousVersion <= 15) {
    base.network.signals = base.network.signals.filter(
      (sig) => sig.id !== 'Vv',
    );
    base.network.signals.find((sig) => sig.id === 'F')!.position.distance = 90;
    base.network.signals.find((sig) => sig.id === 'SpO')!.position.distance =
      100;
    for (const id of ['SpS', 'SpM'])
      base.network.signals.find((sig) => sig.id === id)!.position.distance =
        220;
  }
  if (typeof previousVersion === 'number' && previousVersion <= 14) {
    for (const id of ['SpS', 'SpM'])
      base.network.signals.find((sig) => sig.id === id)!.position.distance = 70;
    base.network.nodes.saw.point = { x: 1490, y: 180 };
    base.network.nodes.mine.point = { x: 1620, y: 540 };
    base.network.edges.saw.geometry = composite(
      parallelOffset({ x: 1250, y: 350 }, 0, 240, -170),
    );
    base.network.edges.mine.geometry = composite(
      parallelOffset({ x: 1360, y: 350 }, 0, 260, 190),
    );
    const oldBoxes: Record<string, { x: number; y: number }> = {
      Fw: { x: 330, y: 375 },
      Fo: { x: 1050, y: 375 },
      Ai: { x: 1320, y: 320 },
      Bw: { x: 40, y: 380 },
    };
    for (const box of base.network.interlockings) box.point = oldBoxes[box.id];
    base.network.turnouts = buildTurnouts(base.network);
    base.network.crossings = findCrossings(base.network);
  }
  if (typeof previousVersion === 'number' && previousVersion <= 13) {
    base.network.signals.find((sig) => sig.id === 'F')!.position.distance = 100;
    const ground = base.network.signals.find((sig) => sig.id === 'SpO')!;
    ground.position.distance = 90;
    delete ground.trainControlledBy;
  }
  if (typeof previousVersion === 'number' && previousVersion <= 12) {
    base.network.signals = base.network.signals.filter(
      (sig) => sig.id !== 'SpI',
    );
  }
  if (typeof previousVersion === 'number' && previousVersion <= 11) {
    base.network.interlockings = base.network.interlockings.filter(
      (box) => box.id !== 'Ai',
    );
    const fo = base.network.interlockings.find((box) => box.id === 'Fo')!;
    fo.point = { x: 1320, y: 375 };
    fo.switchIds = ['W03', 'W04', 'W09', 'W05', 'W06'];
    for (const sig of base.network.signals)
      if (sig.interlockingId === 'Ai') sig.interlockingId = 'Fo';
    delete base.network.signals.find((sig) => sig.id === 'N')!.arms;
    base.network.signals.find((sig) => sig.id === 'F')!.name =
      'Einfahrt Ostkopf';
  }
  if (typeof previousVersion === 'number' && previousVersion <= 10) {
    base.network.signals = base.network.signals.filter(
      (sig) => sig.id !== 'Vn',
    );
    const n = base.network.signals.find((sig) => sig.id === 'N')!;
    n.interlockingId = 'Ai';
    n.name = 'Einfahrt Industrie';
    base.network.interlockings.find((box) => box.id === 'Fo')!.switchIds = [
      'W03',
      'W04',
      'W09',
    ];
    base.network.interlockings.find((box) => box.id === 'Fo')!.point = {
      x: 1050,
      y: 375,
    };
    base.network.interlockings.splice(2, 0, {
      id: 'Ai',
      name: 'Anschlüsse Industrie',
      point: { x: 1320, y: 320 },
      switchIds: [],
    });
    for (const sig of base.network.signals)
      if (['SpS', 'SpM'].includes(sig.id)) sig.interlockingId = 'Ai';
    base.network.interlockings.find((box) => box.id === 'Ai')!.switchIds = [
      'W05',
      'W06',
    ];
  }
  if (typeof previousVersion === 'number' && previousVersion <= 9) {
    base.network.signals = base.network.signals.filter(
      (sig) => !['Q', 'P1', 'Q1'].includes(sig.id),
    );
    const p = base.network.signals.find((sig) => sig.id === 'P')!;
    p.name = 'Gruppenausfahrt Übergabe I / II / III';
    p.position = { edgeId: 'de', distance: 25, direction: 1 };
  }
  const legacyBase: Partial<GameState> = { ...base };
  delete legacyBase.preparedRoutes;
  delete legacyBase.orders;
  delete legacyBase.interlockingMode;
  const legacyVehicles = Object.fromEntries(
    Object.entries(base.vehicles).map(([id, v]) => {
      const copy: Partial<typeof v> = {
        ...v,
        destination: null,
        orderId: null,
      };
      delete copy.load;
      return [id, copy];
    }),
  );
  if (!value || typeof value !== 'object')
    throw Error('Ungültiger Spielstand.');
  const s = structuredClone(value) as GameState;
  if (legacyMarkers && s?.network)
    delete (s.network as { stopMarkers?: unknown }).stopMarkers;
  const eventsTemplate = [{ id: 0, time: 0, message: '', kind: '' }];
  if (previousVersion === 1 || previousVersion === 2) {
    const oldNetwork: Partial<typeof legacyNetwork> =
      structuredClone(legacyNetwork);
    if (previousVersion === 1) delete oldNetwork.interlockings;
    const oldBase: Partial<GameState> = { ...legacyBase };
    delete oldBase.reservations;
    const oldConsists =
      previousVersion === 1
        ? base.consists.map((c) => ({
            id: c.id,
            vehicleIds: c.vehicleIds,
            path: c.path,
            head: c.head,
            target: c.target,
            speed: c.speed,
            status: c.status,
          }))
        : base.consists.map((c) => ({
            id: c.id,
            vehicleIds: c.vehicleIds,
            path: c.path,
            head: c.head,
            target: c.target,
            speed: c.speed,
            status: c.status,
            acceleration: c.acceleration,
            stopReason: c.stopReason,
          }));
    if (
      !shape(s, {
        ...oldBase,
        version: previousVersion,
        network: oldNetwork,
        vehicles: legacyStock,
        consists: oldConsists,
        events: eventsTemplate,
      })
    )
      throw Error('Unvollständiger alter Spielstand.');
    const originalNetwork = structuredClone(s.network);
    for (const sw of originalNetwork.switches) {
      const reference = legacyNetwork.switches.find((x) => x.id === sw.id);
      if (!reference || !sw.branches.includes(sw.active))
        throw Error('Ungültige alte Weiche.');
      sw.active = reference.active;
    }
    if (JSON.stringify(originalNetwork) !== JSON.stringify(oldNetwork))
      throw Error('Unbekannte alte Gleisnetzversion.');
    const ids = new Set<string>();
    for (const c of s.consists) {
      if (!c.vehicleIds.length || !c.path.length)
        throw Error('Ungültiger alter Verband.');
      for (const id of c.vehicleIds) {
        if (!base.vehicles[id] || ids.has(id))
          throw Error('Doppelte oder unbekannte Fahrzeugidentität.');
        ids.add(id);
      }
      if (
        c.path.some(
          (l) => !s.network.edges[l.edgeId] || ![1, -1].includes(l.direction),
        ) ||
        c.head < consistLength(s, c) - 1e-6 ||
        c.head > pathLength(s.network, c.path) + 1e-6
      )
        throw Error('Alter Verband außerhalb des Gleises.');
    }
    if (ids.size !== 7) throw Error('Fahrzeugbestand unvollständig.');
    const oldOccupancy = occupancy(s);
    for (let i = 0; i < oldOccupancy.length; i++)
      for (let j = i + 1; j < oldOccupancy.length; j++) {
        const a = oldOccupancy[i],
          b = oldOccupancy[j];
        if (
          a.vehicleId !== b.vehicleId &&
          a.edgeId === b.edgeId &&
          Math.min(a.high, b.high) - Math.max(a.low, b.low) > 1e-6
        )
          throw Error('Überlappende alte Fahrzeuge.');
      }
    for (const id of Object.keys(s.vehicles)) {
      const old = s.vehicles[id];
      s.vehicles[id] = {
        ...base.vehicles[id],
        condition: old.condition,
        mileage: old.mileage,
        operatingHours: old.operatingHours,
        facing: old.facing,
        owner: old.owner,
      };
    }
    const newNetwork = structuredClone(base.network);
    for (const c of s.consists) {
      remapConsist(s.network, newNetwork, c);
      const available = pathLength(newNetwork, c.path),
        required = consistLength(s, c);
      if (required > available)
        throw Error(
          'Verband passt nicht in das neue Gleis. Originalspielstand bleibt erhalten.',
        );
      c.head = Math.max(required, Math.min(available, c.head));
      alignSwitches(newNetwork, c);
      c.movementMode = 'shunt';
      delete c.service;
      c.speed = 0;
      c.acceleration = 0;
      c.target = null;
      c.stopReason = 'destination';
      delete c.plan;
      c.status = 'Geometrie migriert · angehalten';
    }
    s.network = newNetwork;
    s.version = 22;
    s.reservations = [];
    s.events.push({
      id: s.nextId++,
      time: s.time,
      message: `Spielstand v${previousVersion} nach v5 migriert. Verbände auf neue Gleisgeometrie abgebildet und angehalten.`,
      kind: 'info',
    });
  }
  if (previousVersion === 3) {
    const oldConsist = {
      id: '',
      vehicleIds: [''],
      path: [{ edgeId: '', direction: 1 }],
      head: 0,
      target: null,
      speed: 0,
      status: '',
      acceleration: 0,
      stopReason: '',
    };
    const oldVehicles = Object.fromEntries(
      Object.entries(base.vehicles).map(([id, v]) => {
        const copy: Partial<typeof v> = { ...v };
        delete copy.water;
        delete copy.load;
        copy.destination = null;
        copy.orderId = null;
        return [id, copy];
      }),
    );
    if (
      !shape(s, {
        ...legacyBase,
        network: {
          ...networkV3,
          turnouts: networkV3.turnouts.map((t) => ({ ...t, clearance: {} })),
          signals: networkV3.signals.map((x) => ({
            id: x.id,
            name: x.name,
            kind: x.kind,
            position: x.position,
            interlockingId: x.interlockingId,
            enabled: x.enabled,
          })),
        },
        vehicles: oldVehicles,
        consists: [oldConsist],
        reservations: [{}],
        events: eventsTemplate,
      })
    )
      throw Error('Unvollständiger v3-Spielstand.');
    const original = structuredClone(s.network);
    for (const sw of original.switches) {
      const ref = networkV3.switches.find((x) => x.id === sw.id);
      if (!ref || !sw.branches.includes(sw.active))
        throw Error('Ungültige alte Weiche.');
      sw.active = ref.active;
    }
    for (const signal of original.signals) {
      const ref = networkV3.signals.find((x) => x.id === signal.id);
      if (!ref) throw Error('Unbekanntes altes Signal.');
      signal.enabled = ref.enabled;
    }
    if (JSON.stringify(original) !== JSON.stringify(networkV3))
      throw Error('Unbekannte v3-Gleisnetzversion.');
    for (const c of s.consists) {
      c.movementMode = s.reservations.some((r) => r.consistId === c.id)
        ? 'train'
        : 'shunt';
      delete c.service;
    }
    for (const r of s.reservations) {
      const c = s.consists.find((c) => c.id === r.consistId);
      if (
        !c ||
        !Number.isFinite(r.end) ||
        !Number.isFinite(r.start) ||
        !Number.isFinite(r.headAtStart)
      )
        throw Error('Ungültige alte Fahrstraße.');
      const expected = makeReservation(
        s,
        { ...c, target: r.end },
        r.start,
        r.headAtStart,
      );
      expected.phase = r.phase;
      if (!legacyRouteMatches(r, expected, true))
        throw Error('Manipulierte alte Fahrstraße.');
    }
    const upgraded = structuredClone(base.network);
    for (const signal of upgraded.signals)
      signal.enabled =
        s.network.signals.find((x) => x.id === signal.id)?.enabled ??
        signal.enabled;
    for (const c of s.consists) {
      if (c.plan) {
        const projected = {
          ...c,
          path: [{ edgeId: c.plan.edgeId, direction: 1 as const }],
          head: c.plan.distance,
          target: null,
        };
        remapConsist(s.network, upgraded, projected);
        const point = locate(upgraded, projected.path, projected.head);
        c.plan = { edgeId: point.edgeId, distance: point.distance };
      }
      const map = remapConsist(s.network, upgraded, c);
      for (const r of s.reservations.filter((r) => r.consistId === c.id)) {
        r.headAtStart = map(r.headAtStart);
        r.start = r.headAtStart - consistLength(s, c);
        r.end = map(r.end);
      }
      alignSwitches(upgraded, c);
    }
    s.network = upgraded;
    for (const v of Object.values(s.vehicles))
      v.water = v.kind === 'locomotive' ? WATER_CAPACITY : 0;
    s.reservations = s.reservations.map((r) => {
      const c = s.consists.find((c) => c.id === r.consistId)!;
      return {
        ...makeReservation(s, { ...c, target: r.end }, r.start, r.headAtStart),
        phase: r.phase,
      };
    });
    s.version = 22;
    s.events.push({
      id: s.nextId++,
      time: s.time,
      kind: 'info',
      message:
        'Spielstand v3 nach v5 migriert. Bestehende Fahrstraßen als Zugfahrten übernommen; Lokstation ergänzt.',
    });
  }
  if (previousVersion === 4) {
    const oldNetwork = structuredClone(base.network);
    delete oldNetwork.nodes.eastBoundary;
    delete oldNetwork.edges.approachEast;
    oldNetwork.signals = oldNetwork.signals.filter(
      (x) => !['SpO', 'B', 'V'].includes(x.id),
    );
    oldNetwork.edges.lead.name = 'Westliches Ausziehgleis';
    oldNetwork.edges.works = structuredClone(
      removedWorks,
    ) as unknown as Network['edges'][string];
    oldNetwork.crossings = findCrossings(oldNetwork);
    const oldBoxes: Record<string, { x: number; y: number }> = {
      Fw: { x: 350, y: 260 },
      Fo: { x: 1060, y: 275 },
      Ai: { x: 1320, y: 300 },
      Bw: { x: 0, y: 425 },
    };
    for (const box of oldNetwork.interlockings) box.point = oldBoxes[box.id];
    if (
      !shape(s, {
        ...legacyBase,
        vehicles: legacyVehicles,
        network: {
          ...oldNetwork,
          turnouts: oldNetwork.turnouts.map((t) => ({ ...t, clearance: {} })),
          signals: oldNetwork.signals.map((x) => ({
            id: x.id,
            name: x.name,
            kind: x.kind,
            position: x.position,
            interlockingId: x.interlockingId,
            enabled: x.enabled,
          })),
        },
        reservations: [{}],
        events: eventsTemplate,
      })
    )
      throw Error('Unvollständiger v4-Spielstand.');
    const original = structuredClone(s.network);
    for (const sw of original.switches) {
      const ref = oldNetwork.switches.find((x) => x.id === sw.id);
      if (!ref || !sw.branches.includes(sw.active))
        throw Error('Ungültige alte Weiche.');
      sw.active = ref.active;
    }
    for (const signal of original.signals) {
      const ref = oldNetwork.signals.find((x) => x.id === signal.id);
      if (!ref) throw Error('Unbekanntes altes Signal.');
      signal.enabled = ref.enabled;
    }
    if (JSON.stringify(original) !== JSON.stringify(oldNetwork))
      throw Error('Unbekannte v4-Gleisnetzversion.');
    for (const r of s.reservations) {
      const c = s.consists.find((c) => c.id === r.consistId);
      if (
        !c ||
        !Number.isFinite(r.end) ||
        !Number.isFinite(r.start) ||
        !Number.isFinite(r.headAtStart)
      )
        throw Error('Ungültige alte Fahrstraße.');
      const expected = {
        ...makeReservation(s, { ...c, target: r.end }, r.start, r.headAtStart),
        phase: r.phase,
      };
      if (!legacyRouteMatches(r, expected))
        throw Error('Manipulierte alte Fahrstraße.');
    }
    if (s.consists.some((c) => c.path.some((l) => l.edgeId === 'works')))
      throw Error(
        'Spielstand nutzt die entfernte Werkskreuzung. Originalspielstand bleibt erhalten.',
      );
    const upgraded = structuredClone(base.network);
    for (const sw of upgraded.switches)
      sw.active = s.network.switches.find((x) => x.id === sw.id)!.active;
    for (const signal of upgraded.signals)
      signal.enabled =
        s.network.signals.find((x) => x.id === signal.id)?.enabled ??
        signal.enabled;
    s.network = upgraded;
    s.reservations = s.reservations.map((r) => ({
      ...makeReservation(
        s,
        { ...s.consists.find((c) => c.id === r.consistId)!, target: r.end },
        r.start,
        r.headAtStart,
      ),
      phase: r.phase,
    }));
    s.version = 22;
  }
  if (
    typeof previousVersion === 'number' &&
    [1, 2, 3, 4, 5].includes(previousVersion)
  ) {
    s.interlockingMode = s.freight ? 'automatic' : 'manual';
    s.orders = [];
    for (const v of Object.values(s.vehicles)) {
      v.load = 0;
      if (v.kind !== 'wagon') continue;
      const order = orderFor(v);
      if (s.freight?.outboundIds?.includes(v.id)) {
        order.phase = s.freight.phase === 'complete' ? 'collected' : 'ready';
        order.remaining = 0;
        v.load = order.amount;
      }
      s.orders.push(order);
      syncCargoVehicle(v, order);
    }
    s.version = 22;
  }
  if (
    previousVersion === 19 ||
    previousVersion === 20 ||
    previousVersion === 21
  ) {
    // v20 adds used routes of the manual interlocking (`usedBy`),
    // v21 adds trackside stop markers to the network (added below),
    // v22 adds line blocks with permission and Rückblock (added below).
    if (previousVersion === 19 && s.preparedRoutes?.some((p) => 'usedBy' in p))
      throw Error('Ungültige vorbereitete Fahrstraße.');
    s.version = 22;
  }
  if (
    s.version !== 22 &&
    previousVersion !== 6 &&
    previousVersion !== 7 &&
    previousVersion !== 8 &&
    previousVersion !== 9 &&
    previousVersion !== 10 &&
    previousVersion !== 11 &&
    previousVersion !== 12 &&
    previousVersion !== 13 &&
    previousVersion !== 14 &&
    previousVersion !== 15 &&
    previousVersion !== 16 &&
    previousVersion !== 17 &&
    previousVersion !== 18
  )
    throw Error('Nicht unterstützte Spielstandversion.');
  if (previousVersion === 5 || previousVersion === 6) {
    const reference = structuredClone(base.network);
    reference.signals = reference.signals.filter(
      (sig) => !['B', 'V'].includes(sig.id),
    );
    reference.edges.lead.name = 'Westliches Ausziehgleis';
    const old = structuredClone(s.network);
    for (const sw of old.switches) {
      const ref = reference.switches.find((x) => x.id === sw.id);
      if (!ref || !sw.branches.includes(sw.active))
        throw Error('Ungültige alte Weiche.');
      sw.active = ref.active;
    }
    for (const sig of old.signals) {
      const ref = reference.signals.find((x) => x.id === sig.id);
      if (!ref) throw Error('Unbekanntes altes Signal.');
      sig.enabled = ref.enabled;
    }
    if (JSON.stringify(old) !== JSON.stringify(reference))
      throw Error('Unbekannte alte Gleisnetzversion.');
    for (const r of s.reservations) {
      const c = s.consists.find((c) => c.id === r.consistId);
      if (
        !c ||
        !legacyRouteMatches(r, {
          ...makeReservation(
            s,
            { ...c, target: r.end },
            r.start,
            r.headAtStart,
          ),
          phase: r.phase,
        })
      )
        throw Error('Manipulierte alte Fahrstraße.');
    }
    const next = structuredClone(base.network);
    for (const sw of next.switches)
      sw.active = s.network.switches.find((x) => x.id === sw.id)!.active;
    for (const sig of next.signals)
      sig.enabled =
        s.network.signals.find((x) => x.id === sig.id)?.enabled ?? sig.enabled;
    s.network = next;
  }
  if (
    typeof previousVersion === 'number' &&
    previousVersion >= 1 &&
    previousVersion <= 6
  ) {
    s.version = 22;
    s.reservations = s.reservations.map((r) => {
      const c = s.consists.find((c) => c.id === r.consistId)!;
      const next = {
        ...makeReservation(s, { ...c, target: r.end }, r.start, r.headAtStart),
        phase: r.phase,
      };
      pruneReservation(s, c, next);
      return next;
    });
    if (s.freight) {
      const f = s.freight;
      f.visit = 1;
      f.enabled = true;
      f.interval = 1800;
      f.nextDue = s.time + 1800;
      f.availableAt = s.time;
      f.history =
        f.phase === 'complete'
          ? [
              {
                visit: 1,
                incomingIds: [...f.incomingIds],
                outboundIds: [...f.outboundIds!],
                departedAt: s.time,
              },
            ]
          : [];
      const c = s.consists.find((c) => c.id === f.consistId)!;
      if (f.phase === 'complete') {
        if (!archiveTraffic(s, c, 'east'))
          throw Error(
            'Alter Zug hat die Streckengrenze nicht vollständig geräumt.',
          );
        f.availableAt = s.time + 120;
      }
      if (f.phase === 'waiting') f.phase = 'returnEast';
    }
  }
  if (
    typeof previousVersion === 'number' &&
    previousVersion >= 1 &&
    previousVersion <= 7
  ) {
    s.version = 22;
    s.preparedRoutes = [];
  }
  if (previousVersion === 8) {
    s.version = 22;
    for (const c of s.consists) {
      const r = s.reservations.find((r) => r.consistId === c.id);
      const goal =
        c.signalWait ??
        c.plan ??
        (r && c.target !== null ? locate(s.network, c.path, c.target) : null);
      if (
        goal &&
        !c.offstage &&
        !c.service &&
        c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive')
      )
        c.journey = { edgeId: goal.edgeId, distance: goal.distance };
    }
  }
  if (previousVersion === 9) s.version = 22;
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
      // Line blocks (incl. a pending Rückblock) are validated below.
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
  if (legacyMarkers)
    s.network.stopMarkers = structuredClone(currentBase.network.stopMarkers);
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
  // Line blocks (v22). Older saves start with inbound permission and no
  // pending Rückblock; trains on the visible line track keep their routes.
  if (typeof previousVersion === 'number' && previousVersion <= 21)
    s.lineBlocks = [
      { id: 'east', direction: 'inbound', returning: null },
      { id: 'west', direction: 'inbound', returning: null },
    ];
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
    // Reconstruct authoritative resources; never trust edited lock/section lists.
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
  if (previousVersion === 17 || previousVersion === 18) {
    s.network.signals.find((sig) => sig.id === 'B')!.interlockingId = 'Bw';
    s.version = 22;
    s.network.interlockings = structuredClone(
      currentBase.network.interlockings,
    );
    return validateSave(s);
  }
  if (typeof previousVersion === 'number' && previousVersion <= 16) {
    const oldExits = previousVersion <= 9;
    {
      const oldNetwork = structuredClone(s.network);
      const industryDistance = (edgeId: string, distance: number) =>
        edgeId === 'depot'
          ? distance + 90
          : previousVersion <= 14 && ['saw', 'mine'].includes(edgeId)
            ? distance + 150
            : distance;
      const mapCoordinate = (path: Leg[], coordinate: number) => {
        const p = locate(oldNetwork, path, coordinate);
        const leg = path[p.index];
        const prefix = path
          .slice(0, p.index)
          .reduce(
            (sum, l) =>
              sum + currentBase.network.edges[l.edgeId].geometry.length,
            0,
          );
        const distance = industryDistance(leg.edgeId, p.distance);
        return (
          prefix +
          (leg.direction === 1
            ? distance
            : currentBase.network.edges[leg.edgeId].geometry.length - distance)
        );
      };
      for (const c of s.consists) {
        c.head = mapCoordinate(c.path, c.head);
        if (c.target !== null) c.target = mapCoordinate(c.path, c.target);
        for (const goal of [c.journey, c.plan, c.signalWait])
          if (goal)
            goal.distance = industryDistance(goal.edgeId, goal.distance);
      }
      for (const r of s.reservations) {
        const c = s.consists.find((c) => c.id === r.consistId)!;
        r.start = mapCoordinate(c.path, r.start);
        r.headAtStart = mapCoordinate(c.path, r.headAtStart);
        r.end = mapCoordinate(c.path, r.end);
      }
      for (const p of s.preparedRoutes)
        p.distance = industryDistance(p.edgeId, p.distance);
      for (const id of ['saw', 'mine', 'depot']) {
        s.network.nodes[id] = structuredClone(currentBase.network.nodes[id]);
        s.network.edges[id].geometry = structuredClone(
          currentBase.network.edges[id].geometry,
        );
      }
      s.network.turnouts = buildTurnouts(s.network);
      s.network.crossings = findCrossings(s.network);
    }
    s.version = 22;
    const enabled = new Map(
      s.network.signals.map((sig) => [sig.id, sig.enabled]),
    );
    s.network.signals = structuredClone(currentBase.network.signals);
    s.network.interlockings = structuredClone(
      currentBase.network.interlockings,
    );
    for (const sig of s.network.signals)
      sig.enabled = enabled.get(sig.id) ?? sig.enabled;
    for (const c of s.consists) {
      const shiftedSignals =
        previousVersion <= 15 ? ['F', 'SpO', 'SpS', 'SpM', 'SpD'] : ['SpD'];
      if (!c.signalWait || !shiftedSignals.includes(c.signalWait.signalId))
        continue;
      // Keep any running brake approach and its original goal. At standstill
      // the journey checks the relocated signal farther along the same route.
      c.journey = {
        edgeId: c.signalWait.edgeId,
        distance: c.signalWait.distance,
      };
      delete c.signalWait;
      c.status = 'Signalstandort aktualisiert · Fahrziel bleibt vorgemerkt';
    }
    for (const c of s.consists)
      if (oldExits && c.signalWait?.signalId === 'P') {
        const goal = c.signalWait;
        c.journey = { edgeId: goal.edgeId, distance: goal.distance };
        delete c.signalWait;
        c.status =
          'Signalstandort aktualisiert · Fahrauftrag bleibt vorgemerkt';
      }
    if (oldExits && s.preparedRoutes.some((p) => p.signalId === 'P')) {
      s.events.push({
        id: s.nextId++,
        time: s.time,
        kind: 'info',
        message:
          'Signal P steht jetzt vor der Hauptgleisweiche. Seine bisherige Vorbereitung wurde aufgelöst; Fahrziele bleiben erhalten.',
      });
      s.events = s.events.slice(-40);
    }
    s.preparedRoutes = s.preparedRoutes
      .filter((p) => !oldExits || p.signalId !== 'P')
      .map((p) =>
        p.signalId === 'N'
          ? (detectRoute(s, 'N') ??
            buildPreparedRoute(s, p.signalId, p.edgeId, p.distance))
          : buildPreparedRoute(s, p.signalId, p.edgeId, p.distance),
      );
    s.reservations = s.reservations.map((r) => {
      const c = s.consists.find((c) => c.id === r.consistId)!;
      const next = makeReservation(
        s,
        { ...c, target: r.end },
        r.start,
        r.headAtStart,
      );
      if (r.phase !== 'set') {
        for (const a of next.signals) {
          if (
            ['F', 'SpO', 'SpS', 'SpM', 'SpD'].includes(a.signalId) &&
            !r.signals.some((old) => old.signalId === a.signalId)
          ) {
            // A relocated signal may now lie inside an already accepted
            // movement corridor. Preserve that existing permission.
            s.network.signals.find((sig) => sig.id === a.signalId)!.enabled =
              true;
          }
        }
      }
      next.phase = r.phase;
      next.released = r.released;
      pruneReservation(s, c, next);
      return next;
    });
    return validateSave(s);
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
