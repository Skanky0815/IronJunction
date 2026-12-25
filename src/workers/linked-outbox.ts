import type { LineRequest } from '../shared/linked-types';

const REPEAT = 1000;

export function linkedOutbox() {
  let sent = new Map<string, number>();
  return {
    due(requests: LineRequest[], now: number) {
      const next = new Map<string, number>();
      const due = requests.filter((r) => {
        const key = `${r.type}:${r.id}`;
        const last = sent.get(key);
        const send = last === undefined || now - last >= REPEAT;
        next.set(key, send ? now : last);
        return send;
      });
      sent = next;
      return due;
    },
    reset() {
      sent = new Map();
    },
  };
}
