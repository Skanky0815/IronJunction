import { tutorialActive } from '../../test-levels/requested';

export function KleinwaldeTimetable() {
  const tutorial = tutorialActive();
  return (
    <section className="train-log">
      <Times tutorial={tutorial} />
      <p className="subtle">
        Die Richtzeiten geben eine Orientierung. Die Abfahrt richtet sich nach
        dem Ende der Rangierarbeit und der Freigabe am Signal P.
      </p>
    </section>
  );
}

function TimesHeader() {
  return (
    <thead>
      <tr>
        <th>Richtzeit</th>
        <th>Fahrt</th>
        <th>Gleis</th>
        <th>Zug</th>
      </tr>
    </thead>
  );
}

function Times({ tutorial }: { tutorial: boolean }) {
  return (
    <table
      aria-label="Fahrplan Kleinwalde"
      data-guide-area="kleinwalde-timetable"
    >
      <TimesHeader />
      <tbody>
        <tr>
          <td>08:03</td>
          <td>Ankunft aus Lindenau</td>
          <td>1 · Bahnsteig</td>
          <td>Personenzug mit Güterwagen</td>
        </tr>
        <tr>
          <td>08:30</td>
          <td>Abfahrt nach Lindenau</td>
          <td>1 · Bahnsteig</td>
          <td>{tutorial ? 'Personenzug' : 'T 11'}</td>
        </tr>
      </tbody>
    </table>
  );
}
