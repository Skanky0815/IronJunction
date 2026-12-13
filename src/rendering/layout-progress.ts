import { gpuScope } from './gpu/gpu-routing';

const BUDGET_MS = 7;

function advance(steps: Generator<boolean>) {
  const until = performance.now() + BUDGET_MS;
  do {
    const next = steps.next();
    if (next.done) return 'complete';
    if (!next.value) return 'waiting';
  } while (performance.now() < until);
  return 'drawing';
}

export function layoutProgress(steps: Generator<boolean>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let status: ReturnType<typeof advance> = 'waiting';
  function build() {
    timer = undefined;
    status = gpuScope(() => advance(steps));
    if (status === 'drawing') timer = setTimeout(build, 0);
  }
  return {
    poll() {
      if (timer === undefined && status === 'waiting') build();
      const result = status;
      if (status === 'drawing') status = 'waiting';
      return result;
    },
    cancel: () => clearTimeout(timer),
  };
}
