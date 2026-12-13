import { geometryMemory } from './gpu/gpu-memory';
const mode = () =>
  typeof location === 'undefined'
    ? null
    : new URLSearchParams(location.search).get('stadtProfil');
export const townModelsEnabled = () => mode() !== 'ohne';

export function createTownProfile(element: HTMLElement) {
  const enabled = ['mit', 'ohne'].includes(mode() ?? ''),
    samples: number[] = [];
  let frames = 0;
  const active = () =>
    enabled && frames < 210 && element.dataset.buildPending !== 'true';
  return {
    active,
    record: (elapsed: number) => {
      if (!active()) return;
      if (++frames > 30) samples.push(elapsed);
      if (frames === 210) publishProfile(element, samples);
    },
  };
}
function publishProfile(element: HTMLElement, samples: number[]) {
  publishHeap(element);
  const sorted = [...samples].sort((a, b) => a - b);
  const mean = samples.reduce((sum, n) => sum + n, 0) / samples.length;
  Object.assign(element.dataset, {
    townProfileMeanMs: mean.toFixed(2),
    townProfileP95Ms: sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
    townProfileSamples: String(samples.length),
  });
  const output = document.createElement('output');
  output.dataset.townProfile = '';
  output.textContent = `Stadt ${mode()}: ${samples.length} Bilder · CPU Ø ${mean.toFixed(2)} ms · P95 ${sorted[Math.floor(sorted.length * 0.95)].toFixed(2)} ms`;
  Object.assign(output.style, {
    position: 'absolute',
    left: '12px',
    bottom: '60px',
    padding: '8px',
    background: '#faf8ee',
    color: '#243d34',
    zIndex: '5',
    fontSize: '12px',
  });
  element.append(output);
}

function publishHeap(element: HTMLElement) {
  element.dataset.gpuMemory = JSON.stringify(geometryMemory());
  const memory = (
    performance as Performance & {
      memory?: {
        usedJSHeapSize: number;
        totalJSHeapSize: number;
        jsHeapSizeLimit: number;
      };
    }
  ).memory;
  if (!memory) return;
  Object.assign(element.dataset, {
    townHeapUsedBytes: String(memory.usedJSHeapSize),
    townHeapAllocatedBytes: String(memory.totalJSHeapSize),
    townHeapLimitBytes: String(memory.jsHeapSizeLimit),
  });
}
