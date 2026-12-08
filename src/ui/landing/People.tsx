import type { CharacterId } from '../../shared/characters';
import { CHARACTERS } from '../../shared/characters';
import { portraitOf } from '../radio/portraits';

const PEOPLE: [CharacterId, string, string][] = [
  [
    'otto-krueger',
    'Ick hol erst die beiden Leeren. Die vollen rühr ick noch nich an.',
    'Lokführer mit Schirmmütze lehnt aus dem Führerstand',
  ],
  [
    'willi-boettcher',
    'Noch mehr Stämme? Erst muss hier was raus.',
    'Lachender Sägewerksmeister mit Schnurrbart am Holzstapel',
  ],
  [
    'emil-kroll',
    'Ein Wagen unter den Auslauf. Den zweiten erst, wenn der erste voll ist.',
    'Vorarbeiter mit Schiebermütze zeigt auf den Schotterberg',
  ],
  [
    'paul-ebert',
    'Zwei Kisten für den Müller. Die dritte steht daneben, gehört aber nicht dazu.',
    'Schreiber mit Weste liest einen Frachtzettel im Güterschuppen',
  ],
  [
    'maenne-schulze',
    'Kohle nehm ick gern. Aber nich mehr, als in den Bansen passt.',
    'Bekohlungswärter wischt sich das Gesicht vor dem Kohlenkran',
  ],
  [
    'friedrich-lehmann',
    'Hier Lindenau. Der Block ist wieder frei. Wollte nur, dass du Bescheid weißt.',
    'Älterer Fahrdienstleiter mit Bart am Stellhebel',
  ],
  [
    'gustav-martens',
    'Westhafen. Block wieder frei. Hier am Kai ist es weniger übersichtlich.',
    'Fahrdienstleiter mit Schnurrbart am Telefon vor dem Hafen',
  ],
  [
    'albrecht-von-hagen',
    'Der Begleitwagen hat seinen Platz. Nur offenbar nicht in Ihrem Zug.',
    'Ernster Beamter mit Brille vor einem Backsteingebäude',
  ],
];

function PersonCard([id, quote, alt]: (typeof PEOPLE)[number]) {
  const { name, role } = CHARACTERS[id];
  return (
    <article key={id} className="landing-person">
      <img src={portraitOf(id)} alt={alt} loading="lazy" />
      <div>
        <h3>{name}</h3>
        <p className="landing-person-role">{role}</p>
        <blockquote>„{quote}“</blockquote>
      </div>
    </article>
  );
}

export function People() {
  return (
    <section
      className="landing-people landing-width"
      aria-labelledby="people-title"
    >
      <p className="landing-kicker">DIE MENSCHEN HINTER DEM BETRIEB</p>
      <h2 id="people-title">
        Die Gesichter <em>aus Falkenried.</em>
      </h2>
      <p className="landing-people-intro">
        Im Funk melden sich feste Personen: Lokführer, Betriebe, Nachbarbahnhöfe
        und die Bahnaufsicht. Jede mit Gesicht und eigenem Ton, auf Wunsch auch
        in Hochdeutsch.
      </p>
      <div className="landing-people-grid">{PEOPLE.map(PersonCard)}</div>
    </section>
  );
}
