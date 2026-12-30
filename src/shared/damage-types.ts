export type LocomotiveDefect =
  'dry' | 'clinker' | 'boiler' | 'smokebox' | 'cylinder';
export type LocomotiveWarning =
  'water' | 'empty' | 'slag' | 'smokebox' | 'cylinder';
export type LocomotiveTrouble = {
  defect?: LocomotiveDefect;
  warned: LocomotiveWarning[];
  dryMeters: number;
  buffers?: true;
};
