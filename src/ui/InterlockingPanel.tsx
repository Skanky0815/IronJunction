import { interlockingConfiguration } from '../simulation/interlocking-system';
import type { RouteOption } from '../simulation/detected-routes';
import { RoutePreparation } from './RoutePreparation';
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
}: Props) {
  const switches = interlockingConfiguration(state.network, box.id)!.switches;
  const locked = switches.filter((sw) => switchLockReason(state, sw.id)).length;
  const localEdges = [
    ...new Set(
      switches
        .flatMap((sw) => [sw.stem, ...sw.branches])
        .concat(box.id === 'Ai' ? ['works'] : []),
    ),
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
        <span>{locked ? `${locked} Hebel verriegelt` : 'Hebel frei'}</span>
        <button
          aria-label="Stellwerkleiste schließen"
          onClick={() => select({ kind: 'vehicle', id: 'lok-01' })}
        >
          ×
        </button>
      </header>
      <div className="interlocking-strip" aria-label="Horizontale Hebelbank">
        <section className="points-unit">
          <div className="section-title">WEICHEN · + / −</div>
          <div className="lever-bank">
            {switches.map((sw) => {
              const reversed = sw.active === sw.branches[1],
                reason = switchLockReason(state, sw.id);
              return (
                <button
                  key={sw.id}
                  onPointerEnter={() => onHover({ kind: 'switch', id: sw.id })}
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
                  <span className="lever-position">{reversed ? '−' : '+'}</span>
                  <svg viewBox="0 0 72 112" aria-hidden="true">
                    <path
                      d="M16 97 Q36 36 56 97"
                      fill="none"
                      stroke="#9b9d88"
                      strokeWidth="3"
                    />
                    <path d="M17 96 H55" stroke="#777f6a" strokeWidth="3" />
                    <g className="lever-arm">
                      <path d="M36 96 V29" stroke="#404e47" strokeWidth="6" />
                      <path
                        d="M36 32 V12"
                        stroke="#426778"
                        strokeWidth="13"
                        strokeLinecap="round"
                      />
                      <path
                        d="M33 16 V29"
                        stroke="#8aa4ac"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </g>
                    <circle cx="36" cy="96" r="7" fill="#5b6657" />
                    <circle cx="36" cy="96" r="3" fill="#b9bca6" />
                  </svg>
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
        <section className="signals-unit">
          <div className="section-title">SIGNALE</div>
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
        />
      </div>
      <div className="interlocking-dock-footer">
        <div className="lever-locks">
          {switches.map((sw) => (
            <span
              key={sw.id}
              title={switchLockReason(state, sw.id) ?? 'Weiche frei'}
            >
              <b>{sw.id}</b> {switchLockReason(state, sw.id) ?? 'frei'}
            </span>
          ))}
        </div>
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
      </div>
    </div>
  );
}
