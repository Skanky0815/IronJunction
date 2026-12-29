import { point as p } from './modular/assembly';
import { box } from './platform-primitives';
export function serviceDoor(half: number) {
  return {
    id: 'local:service',
    parent: 'local',
    shapes: [
      box(0, 0, 0, 0.71, 0.041, 1.88, 0x855634),
      box(0.61, -0.028, 0.84, 0.025, 0.03, 0.19, 0xe5bd66),
    ],
    origin: p(-half + 0.78, 0.445, 1.205),
  };
}
