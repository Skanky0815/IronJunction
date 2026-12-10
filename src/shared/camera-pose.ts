export type CameraPose = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  elevation: number;
};

const KEYS = ['x', 'y', 'scale', 'rotation', 'elevation'] as const;

export function validCameraPose(value: unknown): CameraPose | null {
  if (!value || typeof value !== 'object') return null;
  const pose = value as Record<string, unknown>;
  const finite = KEYS.every(
    (k) => typeof pose[k] === 'number' && Number.isFinite(pose[k]),
  );
  if (!finite || (pose.scale as number) <= 0) return null;
  return Object.fromEntries(KEYS.map((k) => [k, pose[k]])) as CameraPose;
}
