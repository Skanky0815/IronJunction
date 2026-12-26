import { renderTakes, TAKE_NAMES } from './synth/takes';

for (const name of TAKE_NAMES) {
  const message = renderTakes(name);
  self.postMessage(message, {
    transfer: message.takes.map((take) => take.buffer),
  });
}
self.close();
