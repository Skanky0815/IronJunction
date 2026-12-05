export type RadioRole = 'driver' | 'dispatcher' | 'industry';
export type RadioTarget = {
  kind: 'vehicle' | 'signal' | 'industry';
  id: string;
};
export type RadioCall = {
  role: RadioRole;
  from: string;
  targets: RadioTarget[];
};
