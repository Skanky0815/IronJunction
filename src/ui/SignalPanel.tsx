import { interlockingConfiguration } from '../simulation/interlocking-system';
import { Crosshair, Flag, LockKeyhole } from 'lucide-react';
import type { Command, GameState, Selection, Signal } from '../shared/types';
import {
  signalAspect,
  signalLocked,
  signalHasRoute,
} from '../simulation/signalling';
export function signalLabel(s: GameState, signal: Signal) {
  const a = signalAspect(s, signal.id);
  return signal.kind === 'ground'
    ? a === 'halt'
      ? '14 · Gleis gesperrt'
      : '14a · Sperrung aufgehoben'
    : a === 'halt'
      ? '7 · Halt (Hp 0)'
      : a === 'diverging'
        ? '8b · Abzweigfahrt (Hp 2)'
        : '8a · Fahrt frei (Hp 1)';
}
export function SignalPreview({
  state,
  signal,
}: {
  state: GameState;
  signal: Signal;
}) {
  const aspect = signalAspect(state, signal.id),
    clear = aspect !== 'halt';
  return (
    <svg
      className="signal-preview"
      data-aspect={aspect}
      viewBox="0 0 170 160"
      role="img"
      aria-label={`${signal.id}: Signal ${signalLabel(state, signal)}`}
    >
      <path d="M30 147H142" stroke="#bfc6b2" strokeWidth="2" />
      {signal.kind === 'semaphore' ? (
        <>
          <path
            d="M75 143V20H85V143M75 125L85 109L75 93L85 77L75 61L85 45L75 29"
            fill="none"
            stroke="#687b67"
            strokeWidth="3"
          />
          {Array.from({ length: signal.arms ?? 2 }, (_, i) => i).map((i) => (
            <g key={i} transform={`translate(80 ${28 + i * 34})`}>
              <g
                style={{
                  transform: `rotate(${i === 0 ? (clear ? -45 : 0) : aspect === 'diverging' ? -45 : 90}deg)`,
                  transformOrigin: '0px 0px',
                  transition: 'transform .65s ease-in-out',
                }}
              >
                <path
                  d="M0 -4H49A4 4 0 0 1 49 4H0Z"
                  fill="#f7f3df"
                  stroke="#a9553c"
                  strokeWidth="3"
                />
                <circle cx="48" cy="0" r="3" fill="#f7f3df" />
              </g>
            </g>
          ))}
          <circle cx="78" cy="44" r="5" fill="#3e5144" />
          <path d="M65 143H95" stroke="#7c7763" strokeWidth="5" />
        </>
      ) : (
        <>
          <path d="M81 143V83" stroke="#60715c" strokeWidth="9" />
          <rect
            x="55"
            y="46"
            width="52"
            height="46"
            rx="4"
            fill="#3c493d"
            stroke="#78846a"
            strokeWidth="2"
          />
          <circle cx="81" cy="69" r="18" fill="#f2f0db" />
          <path
            d="M65 69H97"
            stroke="#28392e"
            strokeWidth="6"
            style={{
              transform: `rotate(${clear ? -45 : 0}deg)`,
              transformOrigin: '81px 69px',
              transition: 'transform .65s ease-in-out',
            }}
          />
          <path d="M68 143H94" stroke="#7c7763" strokeWidth="5" />
        </>
      )}
      <text x="115" y="129" fill="#8b967e" fontSize="10">
        {signal.id}
      </text>
    </svg>
  );
}
export function SignalPanel({
  state,
  signal,
  command,
  focus,
  select,
}: {
  state: GameState;
  signal: Signal;
  command: (c: Command) => void;
  focus: () => void;
  select: (s: Selection) => void;
}) {
  const locked = signalLocked(state, signal.id);
  const missingRoute =
    state.interlockingMode === 'manual' && !signalHasRoute(state, signal.id);
  return (
    <div className="panel-content signal-panel">
      <span className="type-pill">PREUSSISCH GEPRÄGT · UM 1920</span>
      <h2>
        {signal.groupEdges
          ? 'Gruppenausfahrsignal'
          : signal.kind === 'semaphore'
            ? 'Formhauptsignal'
            : 'Gleissperrsignal'}{' '}
        {signal.id}
      </h2>
      <p className="panel-description">
        {signal.name} · Stellwerk {signal.interlockingId}
      </p>
      {signal.groupEdges && (
        <p className="panel-description">
          Gemeinsame Ausfahrt für Übergabe I, II und III nach{' '}
          {signal.position.direction === 1 ? 'Osten' : 'Westen'}, vor der
          Einmündung ins Hauptgleis. Die örtlichen Gleissperrsignale bestimmen,
          welches Gleis seine Fahrt erhält.
        </p>
      )}
      <div className="historic-signal">
        <SignalPreview state={state} signal={signal} />
        <b>Signal {signalLabel(state, signal)}</b>
      </div>
      <div className="order-status">
        <Flag size={16} />
        <span>
          <b>
            {missingRoute
              ? 'Fahrstraße noch nicht gesperrt'
              : signal.enabled
                ? 'Freigabe bei gültiger Fahrstraße angefordert'
                : 'Halt angefordert'}
          </b>
          <small>
            {locked
              ? 'Signalhebel durch Fahrstraße verriegelt'
              : 'Ohne gültige Fahrstraße bleibt das Signal in Haltstellung'}
          </small>
        </span>
      </div>
      <button
        className="primary full"
        disabled={locked || missingRoute}
        onClick={() =>
          command({
            type: 'signal',
            signalId: signal.id,
            enabled: !signal.enabled,
          })
        }
      >
        {locked ? <LockKeyhole size={15} /> : <Flag size={15} />}
        {missingRoute
          ? 'Fahrstraße zuerst sperren'
          : signal.enabled
            ? 'Signal sperren'
            : 'Signal freigeben'}
      </button>
      <button className="secondary full geometry-focus" onClick={focus}>
        <Crosshair size={15} />
        Signal im Detail
      </button>
      <p className="subtle">
        Die Formstellung folgt der tatsächlich reservierten Fahrt. Nach
        Vorbeifahrt der Verbandsspitze fällt das Signal auf Halt zurück; die
        Fahrstraße bleibt für die nachlaufenden Wagen gesichert.
      </p>
      <div className="section-title">SIGNALE IM BAHNHOF</div>
      <div className="switch-list">
        {state.network.signals.map((s) => (
          <button
            key={s.id}
            className={s.id === signal.id ? 'selected' : ''}
            onClick={() => select({ kind: 'signal', id: s.id })}
          >
            <Flag size={14} />
            <b>{s.id}</b>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function SignalLeverBank({
  onHover,
  compact = false,
  state,
  interlockingId,
  command,
  select,
}: {
  onHover?: (selection: Selection) => void;
  compact?: boolean;
  state: GameState;
  interlockingId: string;
  command: (c: Command) => void;
  select: (s: Selection) => void;
}) {
  const signals =
    interlockingConfiguration(state.network, interlockingId)?.signals ?? [];
  return (
    <>
      {!compact && (
        <div className="section-title">
          SIGNALHEBEL<span>TAGBILDER · UM 1920</span>
        </div>
      )}
      <div className={`signal-lever-bank ${compact ? 'compact' : ''}`}>
        {signals.map((signal) => (
          <div
            key={signal.id}
            onPointerEnter={() => onHover?.({ kind: 'signal', id: signal.id })}
            onPointerLeave={() => onHover?.(null)}
            onFocus={() => onHover?.({ kind: 'signal', id: signal.id })}
            onBlur={() => onHover?.(null)}
          >
            <button
              className={`mechanical-lever signal-lever ${signal.enabled && signalHasRoute(state, signal.id) ? 'reversed' : ''}`}
              disabled={
                signalLocked(state, signal.id) ||
                (state.interlockingMode === 'manual' &&
                  !signalHasRoute(state, signal.id))
              }
              aria-label={`Signalhebel ${signal.id} umlegen`}
              aria-pressed={signal.enabled && signalHasRoute(state, signal.id)}
              title={
                state.interlockingMode === 'manual' &&
                !signalHasRoute(state, signal.id)
                  ? 'Zuerst Fahrstraße sperren'
                  : signalLocked(state, signal.id)
                    ? 'Durch Fahrstraße verriegelt'
                    : signal.enabled
                      ? 'Halt anfordern'
                      : 'Freigabe bei gültiger Fahrstraße anfordern'
              }
              onClick={() =>
                command({
                  type: 'signal',
                  signalId: signal.id,
                  enabled: !signal.enabled,
                })
              }
            >
              <svg viewBox="0 0 72 112" aria-hidden="true">
                <path
                  d="M16 97Q36 36 56 97"
                  fill="none"
                  stroke="#9b9d88"
                  strokeWidth="3"
                />
                <g className="lever-arm">
                  <path d="M36 96V29" stroke="#465448" strokeWidth="6" />
                  <path
                    d="M36 32V12"
                    stroke="#a14f3a"
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                </g>
                <circle cx="36" cy="96" r="6" fill="#596955" />
              </svg>
              <b>{signal.id}</b>
              <small>
                {!signalHasRoute(state, signal.id) &&
                state.interlockingMode === 'manual'
                  ? compact
                    ? '—'
                    : 'FAHRSTRASSE FEHLT'
                  : signalLocked(state, signal.id)
                    ? compact
                      ? 'VERR.'
                      : 'VERRIEGELT'
                    : signal.enabled
                      ? compact
                        ? 'FREI'
                        : 'FREIGABE ANGEF.'
                      : compact
                        ? 'HALT'
                        : 'HALT ANGEF.'}
              </small>
            </button>
            <button
              className="signal-details"
              onClick={() => select({ kind: 'signal', id: signal.id })}
            >
              {compact
                ? signal.kind === 'ground'
                  ? signalAspect(state, signal.id) === 'halt'
                    ? '14'
                    : '14a'
                  : signalAspect(state, signal.id) === 'halt'
                    ? 'Hp 0'
                    : signalAspect(state, signal.id) === 'diverging'
                      ? 'Hp 2'
                      : 'Hp 1'
                : `Signal ${signalLabel(state, signal)}`}
            </button>
          </div>
        ))}
      </div>
      <p className={`subtle ${compact ? 'compact-help' : ''}`}>
        Fahrziel wählen und bei Bedarf eine Fahrstraße vorbereiten. Nach
        Signalfreigabe fährt die Lok automatisch weiter. Das Signal zeigt erst
        bei gesichertem Fahrweg Fahrt; bei Halt fährt die T3 höchstens bis fünf
        Meter vor das zuständige Signal. Beim Rangieren bleiben Hauptsignale auf
        Hp 0; Gleissperrsignale werden über den Rangierweg freigegeben.
      </p>
    </>
  );
}
