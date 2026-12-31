import type { Network, Signal } from './types';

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
