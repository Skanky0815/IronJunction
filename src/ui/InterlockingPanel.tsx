import { MechanicalLeverGraphic } from './MechanicalLeverGraphic';
import { interlockingConfiguration } from '../simulation/interlocking-system';
import type { RouteOption } from '../simulation/detected-routes';
import { RoutePreparation } from './RoutePreparation';
import { TrackDetection } from './TrackDetection';
import { locate } from '../simulation/track';
import { TurnoutDiagram } from './TurnoutDiagram';
import type {
  Command,
  GameState,
  Interlocking,
  Selection,
} from '../shared/types';
import { ReleaseRoute } from './RouteOperations';
import { SignalLeverBank } from './SignalPanel';
import { switchLockReason } from '../simulation/signalling';
type Props = {
  onHover: (selection: Selection) => void;
  onRouteHover: (route: RouteOption | null) => void;
  onBlockHover: (blockId: string | null) => void;
  onNotice: (message: string) => void;
  state: GameState;
  box: Interlocking;
  command: (command: Command) => void;
  select: (selection: Selection) => void;
};
export function InterlockingPanel({
  state,
  box,
  command,
  select,
  onHover,
  onRouteHover,
  onBlockHover,
  onNotice,
}: Props) {
  const config = interlockingConfiguration(state.network, box.id)!;
  const switches = config.switches;
  const localEdges = [
    ...new Set([
      ...switches.flatMap((sw) => [sw.stem, ...sw.branches]),
      ...config.signals.map((sig) => sig.position.edgeId),
    ]),
  ];
  const routes = state.reservations.filter(
    (r) =>
      r.switches.some((l) => box.switchIds.includes(l.switchId)) ||
      r.sections.some((section) => localEdges.includes(section.edgeId)),
  );
  return (
    <div className="panel-content interlocking-panel">
      <header className="interlocking-dock-header">
        <h2>{box.name}</h2>
        <nav aria-label="Örtliche Stellwerke">
          {state.network.interlockings.map((b) => (
            <button
              key={b.id}
              className={b.id === box.id ? 'selected' : ''}
              aria-label={`${b.id} ${b.name}`}
              title={b.name}
              onClick={() => select({ kind: 'interlocking', id: b.id })}
            >
              {b.id}
            </button>
          ))}
        </nav>
        <TrackDetection
          state={state}
          box={box}
          command={command}
          onHover={onBlockHover}
        />
        {routes.length > 0 && (
          <div className="interlocking-routes">
            {routes.map((r) => {
              const c = state.consists.find((c) => c.id === r.consistId)!;
              const end = locate(state.network, c.path, r.end);
              return (
                <div key={r.id} className="dock-route">
                  <span>
                    {r.id} ·{' '}
                    {end.edgeId.startsWith('g')
                      ? `Gl${end.edgeId.slice(1)}`
                      : state.network.edges[end.edgeId].name.split(' · ')[0]}
                  </span>
                  <ReleaseRoute
                    autoStart={!!c.journey}
                    route={r}
                    command={command}
                  />
                </div>
              );
            })}
          </div>
        )}
        <button
          aria-label="Stellwerkleiste schließen"
          onClick={() => select({ kind: 'vehicle', id: 'lok-01' })}
        >
          ×
        </button>
      </header>
      <div className="interlocking-strip" aria-label="Horizontale Hebelbank">
        {switches.length > 0 && (
          <section className="points-unit">
            <div className="lever-bank">
              {switches.map((sw) => {
                const reversed = sw.active === sw.branches[1],
                  reason = switchLockReason(state, sw.id);
                return (
                  <button
                    key={sw.id}
                    onPointerEnter={() =>
                      onHover({ kind: 'switch', id: sw.id })
                    }
                    onPointerLeave={() => onHover(null)}
                    onFocus={() => onHover({ kind: 'switch', id: sw.id })}
                    onBlur={() => onHover(null)}
                    className={`mechanical-lever ${reversed ? 'reversed' : ''} ${reason ? 'locked' : ''}`}
                    disabled={!!reason}
                    title={reason ? `Gesperrt: ${reason}` : `${sw.id} umlegen`}
                    aria-label={`Hebel ${sw.id} umlegen`}
                    aria-pressed={reversed}
                    onClick={() => command({ type: 'switch', switchId: sw.id })}
                  >
                    <span className="lever-position">
                      {reversed ? '−' : '+'}
                    </span>
                    <MechanicalLeverGraphic
                      color="#426778"
                      reversed={reversed}
                    />
                    <b>{sw.id}</b>
                    <small>
                      {reason
                        ? 'VERRIEGELT'
                        : reversed
                          ? 'UMGELEGT'
                          : 'GRUNDSTELLUNG'}
                    </small>
                    <span className="lever-mini">
                      <TurnoutDiagram
                        sw={sw}
                        side={
                          state.network.turnouts.find(
                            (t) => t.switchId === sw.id,
                          )!.side
                        }
                        locked={!!reason}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <section className="signals-unit">
          <SignalLeverBank
            compact
            onHover={onHover}
            state={state}
            interlockingId={box.id}
            command={command}
            select={select}
          />
        </section>
        <RoutePreparation
          state={state}
          box={box}
          command={command}
          onHover={onRouteHover}
          onNotice={onNotice}
        />
      </div>
    </div>
  );
}
