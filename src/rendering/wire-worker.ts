import { modelBuffers } from './gpu/packed-model';
import { setViewAngle } from './modular/assembly';
import { wireJob } from './wire-job';
import type { WireJob } from './wire-job';
self.onmessage = ({ data }: MessageEvent<WireJob>) => {
  setViewAngle(data.angle, data.elevation);
  const result = wireJob(data);
  const transfer = modelBuffers([...result.posts, ...result.weights]);
  self.postMessage(result, { transfer });
};
