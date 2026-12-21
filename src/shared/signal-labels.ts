import type { Network, Signal } from './types';

export function signalDesignation(signal: Signal) {
  if (signal.kind === 'distant')
    return `Vors ${signal.distantFor ?? signal.id}`;
  if (signal.kind !== 'ground') return signal.id;
  const track = signal.id.replace(/^Sp/, '').replace(/^([A-Z]*\d+)[ow]$/, '$1');
  return `Hs ${track}`;
}

export function signalName(network: Network, id: string) {
  const signal = network.signals.find((s) => s.id === id);
  if (!signal) return id;
  const name = signalDesignation(signal);
  return signal.kind === 'ground' ? `${signal.interlockingId} · ${name}` : name;
}
