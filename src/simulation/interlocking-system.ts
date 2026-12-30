import type { Network, Signal, MovementMode } from '../shared/types';
import { sortWestToEast } from '../shared/west-to-east';
import { signalPoint, switchPoint } from './interlocking-order';

export type SignalStation = {
  id: string;
  interlockingId: string;
  mainSignalId?: string;
  shuntSignalIds: string[];
  distantSignalIds: string[];
};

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

export function distantMain(network: Network, signal: Signal) {
  if (signal.kind !== 'distant') return undefined;
  return network.signals.find(
    (main) => main.kind === 'semaphore' && main.id === signal.distantFor,
  );
}

export function controlsGroup(main: Signal, signal: Signal) {
  return (
    signal.kind === 'ground' &&
    !signal.trainControlledBy &&
    main.kind === 'semaphore' &&
    main.interlockingId === signal.interlockingId &&
    main.position.direction === signal.position.direction &&
    !!main.groupEdges?.includes(signal.position.edgeId)
  );
}

export function groupMainForGround(network: Network, signal: Signal) {
  if (signal.kind !== 'ground' || signal.trainControlledBy) return undefined;
  return network.signals.find((main) => controlsGroup(main, signal));
}

export function slotMain(network: Network, signal: Signal) {
  return (
    trainMainForGround(network, signal) ?? groupMainForGround(network, signal)
  );
}

export function jointShuntSignals(network: Network, mainId: string) {
  return network.signals.filter(
    (sig) => trainMainForGround(network, sig)?.id === mainId,
  );
}

export function groupShuntSignals(network: Network, mainId: string) {
  return network.signals.filter(
    (sig) => groupMainForGround(network, sig)?.id === mainId,
  );
}

function stationOf(network: Network, signal: Signal): SignalStation {
  const main = signal.kind === 'semaphore' ? signal : undefined;
  return {
    id: signal.id,
    interlockingId: signal.interlockingId,
    mainSignalId: main?.id,
    shuntSignalIds: main
      ? [
          ...jointShuntSignals(network, main.id),
          ...groupShuntSignals(network, main.id),
        ].map((sig) => sig.id)
      : signal.kind === 'ground'
        ? [signal.id]
        : [],
    distantSignalIds: network.signals
      .filter((sig) => sig.kind === 'distant' && sig.distantFor === signal.id)
      .map((sig) => sig.id),
  };
}

function stationHead(network: Network, signal: Signal) {
  if (signal.kind === 'semaphore') return true;
  if (signal.kind === 'ground') return !slotMain(network, signal);
  return !distantMain(network, signal);
}

export function signalStations(
  network: Network,
  interlockingId?: string,
): SignalStation[] {
  return network.signals
    .filter(
      (sig) =>
        stationHead(network, sig) &&
        (!interlockingId || sig.interlockingId === interlockingId),
    )
    .map((sig) => stationOf(network, sig));
}

export function stationForSignal(network: Network, signalId: string) {
  return signalStations(network).find(
    (site) =>
      site.id === signalId ||
      site.mainSignalId === signalId ||
      site.shuntSignalIds.includes(signalId) ||
      site.distantSignalIds.includes(signalId),
  );
}

export function stationGroundSignals(
  network: Network,
  mainSignalId: string,
): Signal[] {
  return jointShuntSignals(network, mainSignalId);
}

export function interlockingConfiguration(network: Network, id: string) {
  const box = network.interlockings.find((box) => box.id === id);
  if (!box) return null;
  const stations = signalStations(network, id);
  const signals = network.signals.filter(
    (sig) => sig.interlockingId === id && sig.kind !== 'distant',
  );
  const distant = network.signals.filter(
    (sig) => sig.interlockingId === id && sig.kind === 'distant',
  );
  return {
    box,
    stations,
    switches: sortWestToEast(
      box.switchIds.map((id) => network.switches.find((sw) => sw.id === id)!),
      (sw) => switchPoint(network, sw),
    ),
    signals: [
      ...sortWestToEast(signals, (sig) => signalPoint(network, sig)),
      ...sortWestToEast(distant, (sig) => signalPoint(network, sig)),
    ],
  };
}

export function signalControlsMovement(
  network: Network,
  signal: Signal,
  mode: MovementMode,
) {
  if (signal.kind === 'distant') return false;
  if (mode === 'shunt') return signal.kind === 'ground';
  return !signal.shuntOnly && !trainMainForGround(network, signal);
}
