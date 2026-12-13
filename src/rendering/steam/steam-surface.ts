import type { Container } from '../scene';
import type { SteamField } from './steam-field';

export type SteamSurface = {
  layer: Container;
  show: (field: SteamField, time: number) => void;
};
