import { Container } from '../scene';
import { composite, line } from '../../simulation/geometry';
import type { MaterialPalette } from '../coal-materials';
import type { BedKind } from './track-bed-model';
import { createTrackBed } from './track-bed-drawing';
import { createSleeperStudy } from './sleeper-drawing';

export function createTrackBedStudy(
  kind: BedKind,
  yaw: number,
  materials: MaterialPalette,
  infrastructure?: Container,
) {
  const root = new Container();
  const endpoint = (d: number) => ({
    x: d * Math.cos(yaw),
    y: d * Math.sin(yaw),
  });
  const geometry = composite([line(endpoint(-5), endpoint(5))]);
  root.addChild(
    createTrackBed(
      [{ geometry, kind, low: 0, high: geometry.length, alpha: 1 }],
      materials,
    ),
  );
  if (infrastructure) root.addChild(infrastructure);
  root.addChild(createSleeperStudy('track-double', yaw, materials));
  return root;
}
