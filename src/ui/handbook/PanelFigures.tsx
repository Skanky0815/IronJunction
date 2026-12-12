const ROUTE_STATES = [
  [
    'neutral',
    'Mitte: keine Fahrstraße eingerastet. Oben oder unten wählt den passenden Fahrweg; der Tooltip nennt mögliche Sperrgründe.',
  ],
  ['forward', 'Oben: Hinweg gesperrt. Zum Auflösen in die Mitte klicken.'],
  [
    'backward',
    'Unten: Rückweg gesperrt. Erst über die Mitte kann wieder der Hinweg gewählt werden.',
  ],
];

export function RouteSwitchFigures() {
  return (
    <div className="hb-route-states">
      {ROUTE_STATES.map(([position, text]) => (
        <div key={position} className="hb-route-state">
          <span
            className="route-switch route-pair-switch"
            data-position={position}
          >
            <span className="route-position-controls">
              <span className="route-switch-handle" />
            </span>
            <b className="route-switch-plate route-pair-plate">
              <span>↑ A · 1</span>
              <span className="route-switch-plate-rule" />
              <span>↓ Q1 · Westhafen</span>
            </b>
          </span>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

const LAMPS: ['free' | 'reserved' | 'occupied', string][] = [
  ['free', 'frei'],
  ['reserved', 'reserviert (Fahrstraße)'],
  ['occupied', 'besetzt (Fahrzeuge)'],
];

export function LampFigures() {
  return (
    <div className="hb-figures hb-lamps">
      {LAMPS.map(([state, text]) => (
        <span key={state} className={`track-lamp is-${state}`}>
          <i aria-hidden="true" />
          Gl2 · {text}
        </span>
      ))}
      <span className="line-block track-lamp is-occupied">
        <i aria-hidden="true" />⇢ Lindenau <small>2:15</small>
        <span className="line-permission">⇄</span>
      </span>
    </div>
  );
}
