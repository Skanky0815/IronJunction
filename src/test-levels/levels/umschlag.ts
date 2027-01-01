import { rostockNumber } from '../../shared/rostock-tank';
import { cargoWagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
import { transferExamples, transferStart } from '../transfer-preview';

function sampleWagon(
  [key, cargo]: readonly [string, string],
  reverse: boolean,
) {
  const spec = cargoWagonClasses.find((w) => w.key === key)!;
  const amount =
    key === 'g' && cargo === 'Vieh'
      ? 5
      : spec.goods!.find((g) => g.commodity === cargo)!.amount;
  const v = wagonVehicle(spec, {
    id: 'umschlag-probe',
    number: rostockNumber(key) ?? spec.mark,
    owner: 'Ladeprobe',
  });
  v.kind = loadKind(spec);
  v.facing = reverse ? -1 : 1;
  v.cargo = cargo;
  v.load = Math.min(v.capacity, amount);
  return v;
}
function build(spec: readonly [string, string], reverse: boolean) {
  const v = sampleWagon(spec, reverse),
    cargo = spec[1];
  const a = { x: 0, y: 0 },
    b = { x: 80, y: 0 };
  const network = levelNetwork({ a, b }, [
    {
      id: 'townCoal',
      name: 'Ladeprobe',
      from: 'a',
      to: 'b',
      segments: straight(a, b),
    },
  ]);
  network.isolatedLoadingLevel = 'falkenried';
  const c = parked('probe', [v.id], 'townCoal', 65.5 + v.length / 2, cargo);
  return {
    ...levelState(network, [v], [c]),
    time: transferStart,
    paused: false,
  };
}

export function levels(): TestLevel[] {
  return Object.entries(transferExamples).flatMap(([name, spec]) =>
    [false, true].map((reverse) => ({
      id: 'umschlag-' + name + (reverse ? '-gedreht' : ''),
      title: {
        name: 'Ladeprobe',
        kind:
          (name === 'rinder' ? 'Rinder' : spec[1]) +
          (reverse ? ' · gedreht' : ''),
      },
      build: () => build(spec, reverse),
    })),
  );
}
