const sections = new Map<string, number>();
let origin = 0;

export function startBuildProfile() {
  sections.clear();
  origin = performance.now();
}

export function recordDuration(name: string, ms: number) {
  sections.set(name, (sections.get(name) ?? 0) + ms);
}

export function timed<T>(name: string, work: () => T): T {
  const started = performance.now();
  try {
    return work();
  } finally {
    recordDuration(name, performance.now() - started);
  }
}

export async function timedAsync<T>(name: string, work: () => Promise<T>) {
  const started = performance.now(),
    session = origin;
  try {
    return await work();
  } finally {
    if (session === origin) sections.set(name, performance.now() - started);
  }
}

export function buildProfile() {
  return Object.fromEntries(
    [...sections].map(([name, ms]) => [name, Math.round(ms * 10) / 10]),
  );
}

export function publishBuildProfile(element: HTMLElement, label: string) {
  sections.set(label, performance.now() - origin);
  element.dataset.buildProfile = JSON.stringify(buildProfile());
}

export function firstFrameSection<T>(name: string, work: () => T) {
  return sections.has('total') ? work() : timed(name, work);
}

export const mapReady = () => sections.has('ready');
