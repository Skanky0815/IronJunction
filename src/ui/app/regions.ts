import { currentScene } from './scene';
import { createContext } from 'react';

import {
  railways as regions,
  type Railway as Region,
} from '../../shared/railways';
export { regions, type Region };
export function previewRegion(): Region | undefined {
  if (!import.meta.env.DEV || typeof window === 'undefined') return;
  const name = new URLSearchParams(window.location.search).get('entwurf');
  return (Object.keys(regions) as Region[]).find((key) => key === name);
}

export const defaultRegion = currentScene().region;
export const RegionContext = createContext<Region | 'original'>(defaultRegion);
