import { ArrowRight } from 'lucide-react';
import station from '../../rendering/assets/promotion/bahnhof.webp';
import box from '../../rendering/assets/promotion/stellwerk.webp';
import quarry from '../../rendering/assets/promotion/schotterwerk.webp';

const duties = [
  {
    image: station,
    title: 'Die T 11 kommt an',
    text: 'Der nächste Personenzug ist angekündigt. Reicht die Zeit noch, um mit der T 3 die Übergabegleise zu räumen?',
    link: 'Zum Betriebsfunk',
    href: '#betriebsfunk',
  },
  {
    image: box,
    title: 'Einfahrt nach Falkenried',
    text: 'Im Stellwerk West legst du die Fahrstraße zum Bahnsteig fest. Du kannst die Stellwerke auch der Automatik überlassen.',
    link: 'Hebelbank ausprobieren',
    href: '#signale',
  },
  {
    image: quarry,
    title: 'Schotter für Westhafen',
    text: 'Die T 3 stellt einen offenen Wagen nach dem anderen unter den Auslauf. Welche Wagen können mit der nächsten Übergabe abfahren?',
    link: 'Zum Warenverkehr',
    href: '#warenverkehr',
  },
];

function Duty({ item }: { item: (typeof duties)[number] }) {
  return (
    <article className="landing-feature">
      <img src={item.image} alt="" width="1200" height="630" loading="lazy" />
      <h3>{item.title}</h3>
      <p>{item.text}</p>
      <a href={item.href}>
        {item.link} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

export function Features() {
  return (
    <section
      id="spiel"
      className="landing-features landing-width"
      aria-labelledby="features-title"
    >
      <div className="landing-section-heading">
        <p className="landing-kicker">FALKENRIED · BETRIEBSFÜHRUNG</p>
        <h2 id="features-title">
          Ein Bahnhof. <em>Deine Verantwortung.</em>
        </h2>
        <p>
          In Falkenried teilen sich Personenzüge, Güterzüge und die Rangierlok
          dieselben Gleise. Du entscheidest, wer zuerst fährt.
        </p>
      </div>
      <div className="landing-feature-grid">
        {duties.map((item) => (
          <Duty key={item.href} item={item} />
        ))}
      </div>
    </section>
  );
}
