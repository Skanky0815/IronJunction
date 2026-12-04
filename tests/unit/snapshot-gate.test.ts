import { expect, it, vi } from 'vitest';
import { snapshotGate } from '../../src/workers/snapshot-gate';

it('keeps at most one unacknowledged tick snapshot and sends the latest after the acknowledgement', () => {
  const send = vi.fn();
  const gate = snapshotGate(send);
  gate.publish();
  gate.publish();
  gate.publish();
  expect(send).toHaveBeenCalledTimes(1);
  gate.acknowledge();
  expect(send).toHaveBeenCalledTimes(2);
  gate.acknowledge();
  expect(send).toHaveBeenCalledTimes(2);
  gate.publish();
  expect(send).toHaveBeenCalledTimes(3);
});

it('answers load requests immediately even while a tick snapshot is pending', () => {
  const send = vi.fn();
  const gate = snapshotGate(send);
  gate.publish();
  gate.publish(7);
  expect(send).toHaveBeenLastCalledWith(7);
  gate.publish();
  gate.acknowledge();
  expect(send).toHaveBeenCalledTimes(3);
});
