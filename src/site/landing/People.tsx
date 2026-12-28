import { AlbrechtQuote } from './AlbrechtQuote';
import { HARBOUR_GREETINGS } from '../../levels/westhafen/greetings';
import type { CharacterId } from '../../shared/characters';
import { CHARACTERS } from '../../shared/characters';
import { portraitOf } from '../../ui/radio/portraits';

type Person = [CharacterId, string, string];

const staff: Person[] = [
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
    'fritz-mertens',
    'Wagen angekuppelt. Ick bin wieder uff der Bühne.',
    'Rangierer Fritz Mertens',
  ],
];

function harbourPerson(
  id: keyof typeof HARBOUR_GREETINGS,
  situation: 'parked' | 'supply' | 'working',
): Person {
  return [
    id,
    HARBOUR_GREETINGS[id][situation]![1],
    CHARACTERS[id].name + ' am Westhafen',
  ];
}

const harbour: Person[] = [
  [
    'gustav-martens',
    'Westhafen. Block wieder frei. Hier am Kai ist es weniger übersichtlich.',
    'Fahrdienstleiter mit Schnurrbart am Telefon vor dem Hafen',
  ],
  harbourPerson('grete-aalbers', 'parked'),
  harbourPerson('hein-timm', 'parked'),
  harbourPerson('lotte-wiese', 'supply'),
  harbourPerson('bruno-fast', 'working'),
  harbourPerson('johann-bahr', 'parked'),
  harbourPerson('minna-seidel', 'supply'),
];

function PersonCard([id, quote, alt]: Person) {
  const { name, role } = CHARACTERS[id];
  return (
    <article key={id} className="landing-person">
      <img
        src={portraitOf(id)}
        alt={alt}
        width="78"
        height="104"
        loading="lazy"
      />
      <div>
        <h4>{name}</h4>
        <p className="landing-person-role">{role}</p>
        <blockquote>„{quote}“</blockquote>
      </div>
    </article>
  );
}

export function People() {
  return (
    <section
      id="personal"
      className="landing-people landing-width"
      aria-labelledby="people-title"
    >
      <p className="landing-kicker">PERSONAL & BETRIEBE</p>
      <h2 id="people-title">
        Die Stimmen <em>im Betriebsfunk.</em>
      </h2>
      <AlbrechtQuote>
        Wenn Frau Aalbers am Fischschuppen nach einem Kühlwagen fragt, lassen
        Sie sie nicht warten. Der Hering richtet sich nicht nach dem Fahrplan.
      </AlbrechtQuote>
      <p className="landing-people-intro">
        Vom Führerstand bis zum Westhafen hat jeder seine eigene Art, sich im
        Betriebsfunk zu melden. Auf Wunsch sprechen alle Hochdeutsch.
      </p>
      <PeopleGrid />
    </section>
  );
}

function PeopleGrid() {
  return (
    <div className="landing-people-grid">
      <div>
        <h3>In und um Falkenried</h3>
        {staff.map(PersonCard)}
      </div>
      <div>
        <h3>Am Westhafen</h3>
        {harbour.map(PersonCard)}
      </div>
    </div>
  );
}
