import { ChevronDown, GitBranch, TrainFront, Truck } from 'lucide-react';
import { InterlockingMode } from '../InterlockingMode';
import type { GameState } from '../../shared/types';
import type { AppCtx } from './derive';

function SessionStats({ state }: { state: GameState }) {
  const vehicles = Object.values(state.vehicles);
  return (
    <div className="session-stats">
      <span>
        <GitBranch size={14} />
        <b>4</b> Bahnhofsgleise
      </span>
      <span>
        <TrainFront size={14} />
        <b>{vehicles.filter((v) => v.kind === 'locomotive').length}</b>{' '}
        Lokomotiven
      </span>
      <span>
        <Truck size={14} />
        <b>{vehicles.filter((v) => v.kind === 'wagon').length}</b> Güterwagen
      </span>
    </div>
  );
}

export function OperationBar({ ctx }: { ctx: AppCtx }) {
  return (
    <section className="operation-bar">
      <div className="location">
        <span className="live-dot" />
        <b>Falkenried</b>
        <ChevronDown size={13} />
        <span className="divider" />
        <span>Freies Rangieren</span>
      </div>
      <InterlockingMode state={ctx.state} command={ctx.command} />
      <SessionStats state={ctx.state} />
      <span className="local-save">
        <span /> Lokal · Einzelspieler
      </span>
    </section>
  );
}
