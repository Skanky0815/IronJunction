import type { WorkerHouseVariant } from '../../rendering/worker-house-layout';

export const WORKER_HOUSE_SITES: {
  variant: WorkerHouseVariant;
  x: number;
  y: number;
  angle: number;
  paths: number[];
  gate: number;
  pathEnd: number;
}[] = [
  {
    variant: 'estate',
    x: 550,
    y: 208,
    angle: 0,
    paths: [-4.35, 4.35],
    gate: 6.25,
    pathEnd: 17,
  },
  {
    variant: 'double',
    x: 578,
    y: 204,
    angle: 0,
    paths: [-2.8, 2.8],
    pathEnd: 21,
    gate: 13.55,
  },
  {
    variant: 'single',
    x: 596,
    y: 204,
    angle: 0,
    paths: [0],
    pathEnd: 21,
    gate: 13.55,
  },
];

export const WORKER_HOUSE_AREA = {
  left: 537,
  top: 188,
  right: 603,
  bottom: 226,
};
