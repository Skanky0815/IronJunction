import { afterEach, expect, it, vi } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { buildJob } from '../../src/rendering/build-job';
import { trackJob } from '../../src/rendering/tracks/track-job';
import type { TrackJob } from '../../src/rendering/tracks/track-job';
import { wireJob } from '../../src/rendering/wire-job';
import type { WireJob } from '../../src/rendering/wire-job';
import { setViewAngle } from '../../src/rendering/modular/assembly';
import { prepareTrackwork } from '../../src/rendering/tracks/map-trackwork';
import { prepareWires } from '../../src/rendering/world-view-wires';
import type { WorldContext } from '../../src/rendering/world-view-types';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const TIMINGS = new Set(['ms', 'times']);
async function digest(value: unknown) {
  const chunks: Uint8Array[] = [];
  const text = new TextEncoder();
  const walk = (v: unknown) => {
    if (ArrayBuffer.isView(v)) {
      chunks.push(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
    } else if (v && typeof v === 'object') {
      for (const [key, item] of Object.entries(v)) {
        if (TIMINGS.has(key)) continue;
        chunks.push(text.encode(key));
        walk(item);
      }
    } else chunks.push(text.encode(JSON.stringify(v ?? null)));
  };
  walk(value);
  const bytes = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  chunks.reduce((at, c) => (bytes.set(c, at), at + c.length), 0);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16)).join('');
}

async function inWorker<T, R>(
  load: () => Promise<unknown>,
  input: T,
  fallback: (i: T) => R,
) {
  const worker = {
    onmessage: null as null | ((e: { data: unknown }) => void),
    postMessage: (data: T) => host.onmessage!({ data: structuredClone(data) }),
    terminate: vi.fn(),
  };
  const host = {
    onmessage: null as null | ((e: { data: T }) => void),
    postMessage: (data: unknown, options?: StructuredSerializeOptions) =>
      worker.onmessage!({ data: structuredClone(data, options) }),
  };
  vi.stubGlobal('self', host);
  vi.resetModules();
  await load();
  const fail = vi.fn(fallback);
  const result = await buildJob(() => worker as unknown as Worker, input, fail)
    .result;
  expect(fail).not.toHaveBeenCalled();
  expect(worker.terminate).toHaveBeenCalledOnce();
  return result;
}

const options = { textures: [], split: true, angle: 1.1, elevation: 0.7 };

it('rechnet Schwellen, Schienen und Seilzüge im Worker wie ohne Worker', async () => {
  const network = startStation('kleinwalde').network;
  const trackWorker = () => import('../../src/rendering/tracks/track-worker');
  for (const kind of ['sleepers', 'rails'] as const) {
    const job: TrackJob = { ...options, network, kind };
    setViewAngle(0.2, 1.2);
    const remote = await inWorker(trackWorker, job, trackJob);
    setViewAngle(job.angle, job.elevation);
    expect(await digest(remote)).toBe(await digest(trackJob(job)));
  }
  const job: WireJob = { ...options, network };
  setViewAngle(0.2, 1.2);
  const remote = await inWorker(
    () => import('../../src/rendering/wire-worker'),
    job,
    wireJob,
  );
  setViewAngle(job.angle, job.elevation);
  expect(remote.runs.length).toBeGreaterThan(0);
  expect(await digest(remote)).toBe(await digest(wireJob(job)));
});

it('startet Schienen, Schwellen und Seilzüge in eigenen Workern', () => {
  const started: string[] = [];
  vi.stubGlobal(
    'Worker',
    class {
      constructor(url: URL) {
        started.push(url.pathname.split('/').pop()!);
      }
      postMessage() {}
      terminate() {}
    },
  );
  const ctx = {
    network: startStation('kleinwalde').network,
    artwork: { coal: {}, platform: {} },
  } as unknown as WorldContext;
  void prepareTrackwork(ctx);
  void prepareWires(ctx);
  expect(started.sort()).toEqual([
    'track-worker.ts',
    'track-worker.ts',
    'wire-worker.ts',
  ]);
});
