import { modelBuffers } from '../gpu/packed-model';
import { setViewAngle } from '../modular/assembly';
import { trackJob } from './track-job';
import type { TrackJob } from './track-job';
self.onmessage = ({ data }: MessageEvent<TrackJob>) => {
  self.postMessage(null);
  setViewAngle(data.angle, data.elevation);
  const result = trackJob(data);
  const transfer = modelBuffers(result.layers);
  self.postMessage(result, { transfer });
};
