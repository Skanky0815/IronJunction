export const THROUGH_SERVICES = [
  'express',
  'rapid',
  'goods',
  'special',
] as const;
export const SERVICES = ['passenger', 'freight', ...THROUGH_SERVICES] as const;
