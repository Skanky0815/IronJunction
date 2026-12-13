import type { Container } from '../rendering/scene';
import type { Network } from '../shared/types';
import { createDistantPreview } from '../rendering/distant-signal-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { createSemaphorePreview } from '../rendering/semaphore-drawing';
import { signalWorldYaw } from '../rendering/signal-placement';
import { mastDesignation } from '../rendering/signal-plates';
import type { LabPreviewState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export function drawMastSignal(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
  network: Network,
) {
  const name = sampleDesignation(network, variant);
  const yaw = signalWorldYaw(angle);
  const { value, elapsed } = preview;
  const aspect = value === 'proceed' || value === 'diverging' ? value : 'halt';
  const arms = variant === 'semaphore1' ? 1 : 2;
  const materials = view.coalMaterials;
  const drawing = gpuScope(() =>
    variant === 'distant'
      ? createDistantPreview(value !== 'halt', elapsed, yaw, materials, name)
      : createSemaphorePreview(arms, aspect, elapsed, yaw, materials, name),
  );
  car.label = [drawing.label, name].join(':');
  car.addChild(drawing);
}

function sampleDesignation(network: Network, variant: string) {
  const distant = network.signals.find(
    (s) => s.kind === 'distant' && !s.blockPost,
  );
  if (variant === 'distant') return distant ? mastDesignation(distant) : '';
  const signal = network.signals.find(
    (s) =>
      s.kind === 'semaphore' &&
      (variant === 'semaphore1'
        ? s.blockPost && s.arms === 1
        : s.id === distant?.distantFor),
  );
  return signal ? mastDesignation(signal) : '';
}
