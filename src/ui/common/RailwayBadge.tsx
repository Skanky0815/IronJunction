import { useContext } from 'react';
import type { Railway } from '../../shared/railways';
import { RegionContext } from '../app/regions';
import { RailwayEmblem } from './RailwayEmblem';

export function RailwayBadge({ railway }: { railway?: Railway } = {}) {
  const active = useContext(RegionContext);
  const region = railway ?? active;
  if (region === 'original') return null;
  return <RailwayEmblem region={region} />;
}
