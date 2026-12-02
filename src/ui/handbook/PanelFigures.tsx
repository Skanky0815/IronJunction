const ROUTE_STATES: [string, string, string][] = [
  [
    'FREI',
    'A – Gl1',
    'Weichen liegen richtig, nichts im Weg: klicken sperrt die Fahrstraße.',
  ],
  [
    'WEICHEN',
    'A – Gl2',
    'Weichen liegen anders; der Tooltip nennt die umzulegenden Weichen.',
  ],
  [
    'BELEGT',
    'A – Gl3',
    'Fahrzeuge im Fahrweg oder Zielgleis. Zugfahrt: Signal bleibt Halt, Rangieren bis zum Kuppelpunkt möglich.',
  ],
  [
    'KONFLIKT',
    'Q1/Sp1w – B',
    'Eine andere Fahrstraße beansprucht Gleise oder Weichen.',
  ],
  [
    'FLANKE',
    'A/SpW – Gl4',
    'Ein Flankenschutz-Element passt nicht oder ist anderweitig gebunden.',
  ],
  [
    'SIGNAL',
    'Sp2o/P – SpI',
    'Ein beteiligtes Signal steht auf Halt angefordert.',
  ],
  [
    'GESPERRT',
    'A/SpW – Gl1',
    'Fahrstraße verriegelt; Signal kann freigegeben werden. Klick löst sie auf.',
  ],
  ['IN FAHRT', 'A/SpW – Gl1', 'Ein Zug hat die Fahrstraße übernommen.'],
  [
    'BEFAHREN',
    'A/SpW – Gl1',
    'Manuell: nach der Durchfahrt weiter gesperrt, bis du sie auflöst.',
  ],
];

export function RouteSwitchFigures() {
  return (
    <div className="hb-route-states">
      {ROUTE_STATES.map(([status, label, text]) => (
        <div key={status} className="hb-route-state">
          <span
            className={`route-switch ${status === 'GESPERRT' || status === 'BEFAHREN' ? 'is-set' : ''}`}
          >
            <span className="route-switch-handle" />
            <b>{label}</b>
            <small>{status}</small>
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
