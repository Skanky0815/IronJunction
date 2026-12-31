import { slotMain } from '../../shared/ground-mains';
import { signalDesignation } from '../../shared/signal-labels';
import type { Network, Signal } from '../../shared/types';

type Lever = { signal: Signal; family: string; name: string };

const parts = (name: string) => name.match(/\d+|[^\d\s]+/g) ?? [];

function comparePart(a: string, b: string) {
  const digits = [a, b].map((part) => /^\d/.test(part));
  if (digits[0] !== digits[1]) return digits[0] ? 1 : -1;
  return digits[0] ? Number(a) - Number(b) : a.localeCompare(b, 'de');
}

function compareNames(a: string, b: string) {
  const left = parts(a),
    right = parts(b);
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    const order = comparePart(left[i], right[i]);
    if (order) return order;
  }
  return left.length - right.length;
}

function compareLevers(a: Lever, b: Lever) {
  const ground = (lever: Lever) => Number(lever.signal.kind === 'ground');
  return (
    compareNames(a.family, b.family) ||
    ground(b) - ground(a) ||
    compareNames(a.name, b.name)
  );
}

function leverFor(network: Network, signal: Signal): Lever {
  const name = signalDesignation(network, signal).replace(/^Hs /, '');
  return { signal, name, family: slotMain(network, signal)?.id ?? name };
}

export const sortSignalLevers = (network: Network, signals: Signal[]) =>
  signals
    .map((signal) => leverFor(network, signal))
    .sort(compareLevers)
    .map(({ signal }) => signal);
