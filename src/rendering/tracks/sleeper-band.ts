import { Mesh, MeshGeometry } from '../scene';
import type { Container } from '../scene';
import type { TrackGeometry } from '../../shared/types';
import { offsetSample } from '../../simulation/geometry';
import {
  sleeperBandSlot,
  SLEEPER_BAND_PERIOD,
  SLEEPER_BAND_WIDTH,
} from './sleeper-band-library';
import type { SleeperBandLibrary } from './sleeper-band-library';
import type { SleeperRun } from './map-sleeper-runs';
import { SLEEPER } from './sleeper-model';

type Section = {
  phase: number;
  distance: number;
  x: number;
  y: number;
  angle: number;
};

function bandGeometry(sections: Section[]) {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  sections.forEach((p, i) => {
    for (const side of [-1, 1]) {
      positions.push(
        p.x - (Math.sin(p.angle) * side * SLEEPER_BAND_WIDTH) / 2,
        p.y + (Math.cos(p.angle) * side * SLEEPER_BAND_WIDTH) / 2,
      );
      uvs.push(p.phase / SLEEPER_BAND_PERIOD, (side + 1) / 2);
    }
    if (i) {
      const j = i * 2;
      indices.push(j - 2, j - 1, j, j - 1, j + 1, j);
    }
  });
  return new MeshGeometry({
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
  });
}

export function addSleeperBand(
  root: Container,
  geometry: TrackGeometry,
  range: SleeperRun,
  library: SleeperBandLibrary,
) {
  let sections: Section[] = [],
    lastSlot = -1;
  const count = Math.ceil((range.high - range.low) / 1);
  for (let i = 0; i <= count; i++) {
    const distance = range.low + ((range.high - range.low) * i) / count;
    const p = {
      ...offsetSample(geometry, distance, 0),
      distance,
      phase: ((distance - range.origin) * SLEEPER.spacing) / range.spacing,
    };
    const slot = sleeperBandSlot(p.angle);
    if (sections.length && slot !== lastSlot) {
      sections.push(p);
      addMesh(root, sections, library);
      sections = [p];
    } else sections.push(p);
    lastSlot = slot;
  }
  if (sections.length > 1) addMesh(root, sections, library);
}

function addMesh(
  root: Container,
  sections: Section[],
  library: SleeperBandLibrary,
) {
  root.addChild(
    new Mesh({
      geometry: bandGeometry(sections),
      texture: library.texture(sections[0].angle),
    }),
  );
}
