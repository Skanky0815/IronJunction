import { Section } from './Figure';

const BOXES: [string, string, string, string][] = [
  [
    'Fw',
    'Falkenried West',
    'W01, W02, W08, W12, W15–W17',
    'A (mit Va), Hs W, Q, Q1/Hs 1, Q2, Hs 2–5, Hs D',
  ],
  [
    'Fo',
    'Falkenried Ost',
    '3–6, 9, 13, 18',
    'F/Hs O, P, P1/Hs 1, P2, Hs 2–5, Hs G, N (mit Vn), Hs I, Hs S, Hs M',
  ],
];

function BoxTable() {
  return (
    <table className="hb-table">
      <thead>
        <tr>
          <th scope="col">Stellwerk</th>
          <th scope="col">Weichen</th>
          <th scope="col">Signale</th>
        </tr>
      </thead>
      <tbody>
        {BOXES.map(([id, name, points, signals]) => (
          <tr key={id}>
            <th scope="row">
              {id} · {name}
            </th>
            <td>{points}</td>
            <td>{signals}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function StationsSection() {
  return (
    <Section title="Die Stellwerke Fw und Fo">
      <BoxTable />
      <p>
        Fw und Fo führen zusätzlich den Streckenblock nach Westhafen bzw.
        Lindenau. Auf den Strecken liegen die Blockstellen Bkw (Westhafen) und
        Bk (Lindenau); sie arbeiten selbsttätig, lassen sich aber auch von Hand
        bedienen. Die örtlichen Handweichen W10/W14 im Bw, W19 am Sägewerk und
        W11 am Schotterwerk gehören zu keinem Stellwerk. Sie werden auch im
        Automatikbetrieb direkt am Gleis gestellt; Belegung und Reservierungen
        sperren das Umstellen.
      </p>
      <p>
        Doppeldrahtleitungen verbinden die Stellwerke mit Weichen und Signalen.
        Mehrere Leitungen teilen sich Führungen und Kanäle. Lange Leitungen
        haben seitliche Außenspannwerke; an Gleisquerungen laufen die Drähte in
        Schutzkanälen unter den Gleisen. Bei eingeschalteter Hebelhervorhebung
        kannst du den Leitungsweg zum zugehörigen Gerät verfolgen. Die Anlage
        wird über die Hebel bedient und braucht keine eigene Wartung.
      </p>
    </Section>
  );
}

const EXAMPLE = [
  'T 3 im Westkopf wählen, Zugfahrt einstellen und als Fahrziel Gleis 1 am Bahnsteig anklicken. Sie wartet vor Hs W.',
  'Über den Sprungbutton Stellwerk Fw öffnen: Weiche 1 gerade stellen und Weiche 5 nach Gleis 1 abzweigen lassen. Der Fahrstraßenknebel Hs W – 1 wird bedienbar.',
  'Den Knebel zur passenden Fahrstraße umlegen: Die Fahrstraße ist gesperrt, die Weichen sind verriegelt und die Nachbargleise als Flanke geschützt.',
  'Hs W ziehen. Die Lok fährt los und hält an der Halttafel. Züge aus Westhafen fahren genauso über A ein; dort genügt das Hauptsignal A.',
  'Nach dem Halt und vollständigen Räumen den Knebel in die Mittelstellung bringen, um die Fahrstraße aufzulösen.',
];

export function ExampleSection() {
  return (
    <Section title="Beispiel: T 3 als Zugfahrt an den Bahnsteig">
      <ol>
        {EXAMPLE.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p>
        Für eine Rangierfahrt genügt nach dem Sperren das Gleissperrsignal; das
        Hauptsignal bleibt auf Halt. Von Osten sind zwei Stellwerke beteiligt:
        In Fo gibst du mit N die Fahrt bis vor F frei. Für die Weiterfahrt
        stellst du die Weichen und ziehst erst Hs O, dann F. Richtung Lindenau
        sicherst du die Ausfahrt bis Hs I und anschließend den Weg von Hs I bis
        Bk2.
      </p>
    </Section>
  );
}

export function LimitsSection() {
  return (
    <Section title="Grenzen">
      <ul>
        <li>
          Freimeldelampen ersetzen die Beobachtung durch den Wärter, die es um
          1920 noch nicht gab.
        </li>
        <li>
          Blockfelder, mechanisches Verschlussregister und durchgehende
          Vorsignalketten sind nicht nachgebildet.
        </li>
        <li>
          Halttafel, Rangierhalttafel und Sperrsignalformen lehnen sich an
          spätere Vorbilder an.
        </li>
      </ul>
    </Section>
  );
}
