import type { Container } from 'pixi.js';
import type { SteamField } from './steam-field';

export type SteamSurface = {
  layer: Container;
  show: (field: SteamField, time: number) => void;
};
