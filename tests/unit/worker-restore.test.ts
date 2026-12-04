import { expect, it, vi } from 'vitest';
import { restoreWorker } from '../../src/application/worker-restore';
import { createWorld } from '../../src/simulation/world';
import type { WorkerRequest, WorkerResponse } from '../../src/shared/types';

function worker() {
  const target = new EventTarget();
  const port = Object.assign(target, { postMessage: vi.fn() });
  const reply = (data: WorkerResponse) =>
    target.dispatchEvent(new MessageEvent('message', { data }));
  return { port: port as unknown as Worker, send: port.postMessage, reply };
}

it('waits for the matching restored snapshot and ignores earlier snapshots', async () => {
  const { port, send, reply } = worker();
  const state = createWorld();
  const done = vi.fn();
  const pending = restoreWorker(port, state).then(done);
  const request = send.mock.calls[0][0] as Extract<
    WorkerRequest,
    { type: 'load' }
  >;
  expect(request.state).toBe(state);
  reply({ type: 'snapshot', state });
  reply({ type: 'snapshot', state, requestId: request.requestId! + 1 });
  await Promise.resolve();
  expect(done).not.toHaveBeenCalled();
  reply({ type: 'snapshot', state, requestId: request.requestId });
  await pending;
  expect(done).toHaveBeenCalledOnce();
});

it('rejects a matching validation error without reporting a successful load', async () => {
  const { port, send, reply } = worker();
  const pending = restoreWorker(port, createWorld());
  const rejected = expect(pending).rejects.toThrow('Ungültiger Spielstand');
  const requestId = send.mock.calls[0][0].requestId as number;
  reply({ type: 'error', requestId, message: 'Ungültiger Spielstand' });
  await rejected;
});

it('reports an unavailable or failed worker', async () => {
  await expect(restoreWorker(null, createWorld())).rejects.toThrow(
    'nicht bereit',
  );
  const { port } = worker();
  const pending = restoreWorker(port, createWorld());
  const rejected = expect(pending).rejects.toThrow('nicht laden');
  port.dispatchEvent(new Event('error'));
  await rejected;
});
