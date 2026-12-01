import type { Network, Signal } from '../shared/types';

export type SignalStation = {
  id: string;
  interlockingId: string;
  mainSignalId?: string;
  shuntSignalIds: string[];
  distantSignalIds: string[];
};

// Explicit links replace geometric proximity as a source of authority. Other
// signals remain independent stations; adding controls requires no new logic.
const jointStations = [
  { mainSignalId: 'A', shuntSignalIds: ['SpW'] },
  { mainSignalId: 'F', shuntSignalIds: ['SpO'] },
];

export function signalStations(
  network: Network,
  interlockingId?: string,
): SignalStation[] {
  const stations: SignalStation[] = [];
  const assigned = new Set<string>();
  for (const signal of network.signals) {
    if (assigned.has(signal.id) || signal.kind === 'distant') continue;
    if (jointStations.some((site) => site.shuntSignalIds.includes(signal.id)))
      continue;
    const joint = jointStations.find((site) => site.mainSignalId === signal.id);
    const shuntSignalIds =
      joint?.shuntSignalIds.filter((id) =>
        network.signals.some(
          (sig) =>
            sig.id === id && sig.interlockingId === signal.interlockingId,
        ),
      ) ?? (signal.kind === 'ground' ? [signal.id] : []);
    const site = {
      id: signal.id,
      interlockingId: signal.interlockingId,
      mainSignalId: signal.kind === 'semaphore' ? signal.id : undefined,
      shuntSignalIds,
      distantSignalIds: [],
    };
    stations.push(site);
    assigned.add(signal.id);
    for (const id of shuntSignalIds) assigned.add(id);
  }
  for (const signal of network.signals.filter(
    (sig) => sig.kind === 'distant',
  )) {
    const site = stations.find(
      (site) => site.mainSignalId === signal.distantFor,
    );
    if (site) {
      site.distantSignalIds.push(signal.id);
      assigned.add(signal.id);
    }
  }
  // Legacy networks can lack a main signal. Keep their ground signal usable.
  for (const signal of network.signals)
    if (!assigned.has(signal.id))
      stations.push({
        id: signal.id,
        interlockingId: signal.interlockingId,
        shuntSignalIds: signal.kind === 'ground' ? [signal.id] : [],
        distantSignalIds: signal.kind === 'distant' ? [signal.id] : [],
      });
  return interlockingId
    ? stations.filter((site) => site.interlockingId === interlockingId)
    : stations;
}

export function stationForSignal(network: Network, signalId: string) {
  return signalStations(network).find(
    (site) =>
      site.mainSignalId === signalId ||
      site.shuntSignalIds.includes(signalId) ||
      site.distantSignalIds.includes(signalId),
  );
}
export function stationGroundSignals(
  network: Network,
  mainSignalId: string,
): Signal[] {
  const site = stationForSignal(network, mainSignalId);
  if (site?.mainSignalId !== mainSignalId) return [];
  return site.shuntSignalIds.map((id) =>
    network.signals.find((sig) => sig.id === id)!,
  );
}
export function interlockingConfiguration(network: Network, id: string) {
  const box = network.interlockings.find((box) => box.id === id);
  if (!box) return null;
  const stations = signalStations(network, id);
  return {
    box,
    stations,
    switches: box.switchIds.map((id) =>
      network.switches.find((sw) => sw.id === id)!,
    ),
    signals: stations
      .flatMap((site) => [
        ...(site.mainSignalId ? [site.mainSignalId] : []),
        ...site.shuntSignalIds,
        ...site.distantSignalIds,
      ])
      .map((id) => network.signals.find((sig) => sig.id === id)!),
  };
}
