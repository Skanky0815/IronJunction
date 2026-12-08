import type { ShadowFit } from './shadow-fit';

export const shadowFitKey = ({ center, direction, half, far }: ShadowFit) =>
  [
    center.x,
    center.y,
    center.z,
    direction.x,
    direction.y,
    direction.z,
    half,
    far,
  ].join('/');

function sameCasters(a: number[], b: number[]) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export function createShadowCache() {
  let key = '',
    drawn: number[] = [],
    next: number[] = [];
  return {
    casters() {
      next.length = 0;
      return next;
    },
    stale(fit: string) {
      if (fit === key && sameCasters(drawn, next)) return false;
      key = fit;
      [drawn, next] = [next, drawn];
      return true;
    },
    forget() {
      key = '';
    },
  };
}
