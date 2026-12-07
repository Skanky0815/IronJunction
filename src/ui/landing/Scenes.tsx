import { Expand } from 'lucide-react';
import station from '../../rendering/assets/promotion/bahnhof.webp';
import box from '../../rendering/assets/promotion/stellwerk.webp';
import signals from '../../rendering/assets/promotion/signale.webp';
import quarry from '../../rendering/assets/promotion/schotterwerk.webp';
import evening from '../../rendering/assets/promotion/abend.webp';

const scenes = [
  {
    image: station,
    title: 'Ein Halt in Falkenried',
    text: 'Personenzug, Bahnsteig und Empfangsgebäude — ein Blick auf das Herz des Bahnhofs.',
    alt: 'Personenzug mit preußischer T 11, Gepäck- und Abteilwagen am Bahnsteig vor dem Backsteinbahnhof Falkenried.',
  },
  {
    image: box,
    title: 'Hier laufen die Drähte zusammen',
    text: 'Das westliche Stellwerk mit mechanischen Drahtzügen direkt an der Gleisharfe.',
    alt: 'Stellwerk Falkenried West mit Ziegelfassade, Hebelraum, Spannwerken und Drahtzugkanälen neben den Gleisen.',
  },
  {
    image: signals,
    title: 'Klare Zeichen an der Strecke',
    text: 'Haupt- und Vorsignale an der Strecke nach Westhafen, aus einem flacheren Blickwinkel.',
    alt: 'Formhauptsignale, gelbe Vorsignalscheibe, Telegraphenleitung und Backstein-Blockstelle an der Strecke nach Westhafen.',
  },
  {
    image: quarry,
    title: 'Arbeit für die Rangierlok',
    text: 'Die T 3 steht mit offenen Güterwagen unter der Verladeanlage am Schotterwerk.',
    alt: 'T 3 und drei offene Güterwagen an der Verladeanlage vor den Gebäuden des Schotterwerks.',
  },
  {
    image: evening,
    title: 'Feierabend in Falkenried',
    text: 'Gegen 21 Uhr gehen die Lichter an: erleuchtete Fenster, Laternen am Bahnsteig. Dann heißt es Dienstende, und der nächste Tag beginnt im Herbstlicht.',
    alt: 'Bahnhof Falkenried am Abend mit erleuchteten Fenstern im Empfangsgebäude und warmen Lichtkegeln der Bahnsteiglaternen.',
  },
];

function SceneImage({ scene }: { scene: (typeof scenes)[number] }) {
  return (
    <a
      href={scene.image}
      target="_blank"
      rel="noopener"
      aria-label={`Bild vergrößern: ${scene.title}`}
    >
      <img
        src={scene.image}
        width="1200"
        height="630"
        loading="lazy"
        decoding="async"
        alt={scene.alt}
      />
      <span className="landing-scene-expand">
        <Expand size={16} aria-hidden="true" />
        Vergrößern
      </span>
    </a>
  );
}

function SceneCard({
  scene,
  index,
}: {
  scene: (typeof scenes)[number];
  index: number;
}) {
  return (
    <figure className="landing-scene-card">
      <SceneImage scene={scene} />
      <figcaption>
        <span className="landing-scene-number">0{index + 1}</span>
        <div>
          <h3>{scene.title}</h3>
          <p>{scene.text}</p>
        </div>
      </figcaption>
    </figure>
  );
}

function ScenesHeading() {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">EINBLICKE AUS DEM SPIEL</p>
      <h2 id="scenes-title">
        Ansichten aus
        <br />
        <em>der Simulation.</em>
      </h2>
      <p>
        Falkenried im aktuellen Entwicklungsstand: vom Personenzug am Bahnsteig
        über die Weichenstraße bis zur Verladung im Anschluss. Alle Aufnahmen
        stammen direkt aus der Spielwelt.
      </p>
    </div>
  );
}

export function Scenes() {
  return (
    <section
      id="einblicke"
      className="landing-scenes landing-width"
      aria-labelledby="scenes-title"
    >
      <ScenesHeading />
      <div className="landing-scenes-grid">
        {scenes.map((scene, index) => (
          <SceneCard key={scene.title} scene={scene} index={index} />
        ))}
      </div>
    </section>
  );
}
