import { slotMain } from './ground-mains';
import { trackName } from './level-interlocking';
import type { Network, Signal } from './types';

export function mainDesignation(signal: Signal) {
  return signal.kind === 'distant'
    ? `Vors ${signal.distantFor ?? signal.id}`
    : signal.id;
}

function groundName(network: Network, signal: Signal) {
  const own = signal.id.replace(/^Sp/, '').replace(/^([A-Z]*\d+)[ow]$/, '$1');
  const main = slotMain(network, signal);
  if (!main) return own;
  if (signal.trainControlledBy) return main.id;
  const track = trackName(network, signal.position.edgeId).match(/\d+/)?.[0];
  return `${main.id} ${track ?? own}`;
}

export function signalDesignation(network: Network, signal: Signal) {
  return signal.kind === 'ground'
    ? `Hs ${groundName(network, signal)}`
    : mainDesignation(signal);
}

export function signalName(network: Network, id: string) {
  const signal = network.signals.find((s) => s.id === id);
  if (!signal) return id;
  const name = signalDesignation(network, signal);
  return signal.kind === 'ground' ? `${signal.interlockingId} · ${name}` : name;
}
