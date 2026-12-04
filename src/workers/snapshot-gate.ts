export function snapshotGate(send: (requestId?: number) => void) {
  let waiting = false,
    dirty = false;
  const post = (requestId?: number) => {
    waiting = true;
    dirty = false;
    send(requestId);
  };
  return {
    publish(requestId?: number) {
      if (waiting && requestId === undefined) dirty = true;
      else post(requestId);
    },
    acknowledge() {
      waiting = false;
      if (dirty) post();
    },
  };
}
