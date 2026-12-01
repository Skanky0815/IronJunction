import type { Network, Signal, MovementMode } from '../shared/types';

export type SignalStation = {
  id: string;
  interlockingId: string;
  mainSignalId?: string;
  shuntSignalIds: string[];
  distantSignalIds: string[];
};

const jointStations = [
  { mainSignalId: 'A', shuntSignalIds: ['SpW'] },
  { mainSignalId: 'F', shuntSignalIds: ['SpO'] },
];

function jointShuntSignals(network: Network, signal: Signal) {
  const joint = jointStations.find((site) => site.mainSignalId === signal.id);
  return (
    joint?.shuntSignalIds.filter((id) =>
      network.signals.some(
        (sig) => sig.id === id && sig.interlockingId === signal.interlockingId,
      ),
    ) ?? (signal.kind === 'ground' ? [signal.id] : [])
  );
}

function primaryStations(network: Network, assigned: Set<string>) {
  const stations: SignalStation[] = [];
  for (const signal of network.signals) {
    if (assigned.has(signal.id) || signal.kind === 'distant') continue;
    if (jointStations.some((site) => site.shuntSignalIds.includes(signal.id)))
      continue;
    const shuntSignalIds = jointShuntSignals(network, signal);
    stations.push({
      id: signal.id,
      interlockingId: signal.interlockingId,
      mainSignalId: signal.kind === 'semaphore' ? signal.id : undefined,
      shuntSignalIds,
      distantSignalIds: [],
    });
    assigned.add(signal.id);
    for (const id of shuntSignalIds) assigned.add(id);
  }
  return stations;
}

function attachDistantSignals(
  network: Network,
  stations: SignalStation[],
  assigned: Set<string>,
) {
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
}

export function signalStations(
  network: Network,
  interlockingId?: string,
): SignalStation[] {
  const assigned = new Set<string>();
  const stations = primaryStations(network, assigned);
  attachDistantSignals(network, stations, assigned);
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

export function trainMainForGround(network: Network, signal: Signal) {
  return signal.kind === 'ground' && signal.trainControlledBy
    ? network.signals.find(
        (main) =>
          main.id === signal.trainControlledBy &&
          main.kind === 'semaphore' &&
          main.interlockingId === signal.interlockingId,
      )
    : undefined;
}
export function signalControlsMovement(
  network: Network,
  signal: Signal,
  mode: MovementMode,
) {
  if (signal.kind === 'distant') return false;
  if (mode === 'shunt') return signal.kind === 'ground';
  return !trainMainForGround(network, signal);
}
