import type { LineKind, SiteStatus, StationKind } from './model';

export const STATION_NAMES: Record<StationKind, string> = {
  playable: 'spielbar',
  virtual: 'virtuell',
  planned: 'geplant',
};
export const STATUS_NAMES: Record<SiteStatus, string> = {
  existing: 'bestehender Anschluss',
  counterpart: 'virtueller Gegenbetrieb',
  moved: 'im Entwurf versetzt',
  planned: 'geplant, noch nicht spielbar',
};
export const LINE_NAMES: Record<LineKind, string> = {
  main: 'Hauptbahn',
  branch: 'Nebenbahn',
};
