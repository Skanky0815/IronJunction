import { Crosshair } from 'lucide-react';
import { PointerActionIcon } from '../../rendering/PointerActionBadge';
import type { PointerActionKind } from '../../rendering/world-view-types';
import './shunting-icons.css';

const ACTIONS: [PointerActionKind, string, string][] = [
  ['drive', 'Fahrziel', 'Zum gewählten Punkt im Gleis fahren.'],
  ['couple', 'Ankuppeln', 'Die angeklickte Wagengruppe aufnehmen.'],
  [
    'detach',
    'Abstellen',
    'Die gewählte Wagengruppe abkuppeln und stehen lassen.',
  ],
  [
    'pullOut',
    'Ausziehen',
    'Hinter das Rangiersignal oder bis vor Ra 10 ausziehen.',
  ],
  [
    'load',
    'Zum Beladen abstellen',
    'Die Wagen zum Beladen bereitstellen. Am Holzkran und an der Schütte bleibt die Lok angekuppelt. Mit ausgewählter Lok auf die gewünschte Schütte klicken. Jede Schütte kann jeweils einen Verband beladen.',
  ],
  [
    'unload',
    'Zum Entladen abstellen',
    'Die Wagen in die Ladezone stellen und abkuppeln; entladen wird nach fünf Minuten.',
  ],
  [
    'deslag',
    'Entschlacken',
    'Die einzelne Lok über der Schlackengrube entschlacken.',
  ],
  ['sand', 'Besanden', 'Den Sandbehälter der Lok am Sandturm füllen.'],
  ['water', 'Wasser nehmen', 'Die Lok am Wasserkran versorgen.'],
  ['coal', 'Bekohlen', 'Den Kohlevorrat an der Bekohlung ergänzen.'],
  [
    'smokebox',
    'Rauchkammer reinigen',
    'Am Rauchkammerplatz die Lösche entfernen.',
  ],
  [
    'repair',
    'Reparieren',
    'Die Lok im Lokschuppen reparieren und bei Bedarf warten.',
  ],
];

export function ShuntingIconLegend() {
  return (
    <>
      <h3>Symbole am Mauszeiger</h3>
      <LegendIntroduction />
      <ul
        className="hb-shunting-icons"
        aria-label="Symbole der Rangieraufträge"
      >
        {ACTIONS.map(([kind, title, description]) => (
          <li key={kind}>
            <span className="hb-shunting-icon">
              <PointerActionIcon kind={kind} size={19} />
            </span>
            <div>
              <b>{title}</b>
              <span>{description}</span>
            </div>
          </li>
        ))}
      </ul>
      <p>
        In der Schrittliste verschieben <b>↑</b> und <b>↓</b> einen Schritt;{' '}
        <b>✕</b> entfernt ihn.
      </p>
    </>
  );
}

function LegendIntroduction() {
  return (
    <p>
      <Crosshair size={16} aria-hidden="true" /> <b>Auf der Karte wählen</b>{' '}
      aktiviert die Schrittauswahl. Beim Überfahren eines gültigen Ziels zeigt
      das Symbol, welcher Schritt beim Klick entsteht. Die verfügbaren Dienste
      hängen von der Ausstattung des Bahnhofs ab.
    </p>
  );
}
