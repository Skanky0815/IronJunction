import { applyCommand } from '../../simulation/engine';
import { sandSite } from '../../simulation/sand-service';
import { waterCraneGoal } from '../../simulation/water-crane-goal';
import type { ServiceKind } from '../../shared/types';
import type { TestLevel } from '../kit';
import { t3BeforeWaterCrane } from '../kit-facilities';
import { level as westhafen } from './westhafen-personenbahnhof';
import { atOutdoorStand } from './e2e-bw-wartung';
import { level as bunker } from './e2e-bw-bekohlung';
import { level as tower } from './e2e-bw-sand';

function filling(kind: 'water' | 'sand') {
  const s = kind === 'water' ? t3BeforeWaterCrane() : tower.build();
  const id = s.consists[0].vehicleIds[0];
  s.vehicles[id].sand = 0;
  const site = kind === 'water' ? 'depot' : sandSite(s.network)!.id;
  const goal = waterCraneGoal(s, id, site, kind)!;
  s.consists[0].head = goal.distance;
  return s;
}

function prepare(kind: ServiceKind) {
  if (kind === 'water' || kind === 'sand') return filling(kind);
  if (kind === 'coal') return bunker.build();
  if (kind === 'deslag') return atOutdoorStand('pit');
  return atOutdoorStand(kind === 'repair' ? 'shed' : 'workshop');
}

function scene(kind: ServiceKind | 'table') {
  const s = kind === 'table' ? westhafen.build() : prepare(kind);
  s.speed = 1;
  s.paused = true;
  if (kind === 'table') applyCommand(s, { type: 'turnTable', stall: 1 }, true);
  else
    applyCommand(
      s,
      { type: 'service', kind, consistId: s.consists[0].id },
      true,
    );
  return s;
}

export function levels(): TestLevel[] {
  return (
    [
      ['drehscheibe', 'Drehscheibe in Westhafen', 'table'],
      ['schlacke', 'Schlackengrube', 'deslag'],
      ['sand', 'Sandturm', 'sand'],
      ['rauchkammer', 'Rauchkammer reinigen', 'smokebox'],
      ['werkstatt', 'Lokschuppen', 'repair'],
      ['kohle', 'Bekohlungskran', 'coal'],
      ['wasser', 'Wasserkran', 'water'],
    ] as const
  ).map(([id, label, kind]) => ({
    id: 'hoerprobe-bw-' + id,
    title: { name: 'Hörprobe', kind: 'Bw · ' + label },
    build: () => scene(kind),
  }));
}
