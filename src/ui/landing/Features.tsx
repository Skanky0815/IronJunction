import {
  ArrowLeftRight,
  Building2,
  CalendarClock,
  Rotate3D,
  TrainFront,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const features = [
  {
    icon: ArrowLeftRight,
    title: 'Rangierabläufe planen.',
    label: 'RANGIEREN & LADUNG',
    text: 'Wagen ankuppeln, Betriebe bedienen und Güter be- oder entladen. Plane ganze Rangierabläufe, während deine Lok die Wagen am Schotterwerk einzeln unter den Auslauf stellt.',
  },
  {
    icon: Building2,
    title: 'Fahrstraßen sichern.',
    label: 'MECHANISCHE STELLWERKE',
    text: 'Weichen stellen, Fahrstraßen festlegen und Formsignale freigeben. Bediene den Bahnhof selbst oder überlasse die Stellwerke der Automatik.',
  },
  {
    icon: TrainFront,
    title: 'Historische Bauarten einsetzen.',
    label: 'HISTORISCHE FAHRZEUGE',
    text: 'Preußische Dampfloks, Abteilwagen und Güterwagen bilden deine Züge. Stöbere im Fahrzeugkatalog und stelle den passenden Fuhrpark für deinen Betrieb zusammen.',
  },
  {
    icon: CalendarClock,
    title: 'Zugverkehr koordinieren.',
    label: 'GÜTER- & PERSONENVERKEHR',
    text: 'Regelmäßige Übergaben bringen neue Wagen und holen fertige Züge ab. Personenzüge halten am Bahnsteig und begegnen sich nach Fahrplan.',
  },
  {
    icon: Wrench,
    title: 'Lokomotiven versorgen.',
    label: 'LOKDIENSTE & BETRIEB',
    text: 'Wasser fassen, Kohle ergänzen und die Lok instand halten. Vorräte, Aufträge und das Kassenbuch gehören genauso zum Alltag wie der nächste Rangierauftrag.',
  },
  {
    icon: Rotate3D,
    title: 'Anlagen im Detail betrachten.',
    label: 'DREHBARE 3D-SPIELWELT',
    text: 'Drehe und neige die Kamera oder geh ganz nah an Zungen, Drahtzüge und Lokomotiven heran. Entdecke die Details einer historischen Eisenbahnminiatur.',
  },
];

function Feature({
  item,
  index,
}: {
  item: { icon: LucideIcon; title: string; label: string; text: string };
  index: number;
}) {
  const Icon = item.icon;
  return (
    <article className="landing-feature">
      <div className="landing-feature-top">
        <Icon size={25} strokeWidth={1.4} aria-hidden="true" />
        <span>0{index + 1}</span>
      </div>
      <p className="landing-kicker">{item.label}</p>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </article>
  );
}

function FeatureHeading() {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">BETRIEBLICHER UMFANG</p>
      <h2 id="features-title">
        Rangierdienst,
        <br />
        <em>Stellwerk und Fahrplan.</em>
      </h2>
      <p>
        In Rail & Freight führst du den Betrieb eines preußischen Bahnhofs um
        1920. Zug- und Rangierfahrten, Signalabhängigkeiten und die Bedienung
        der Anschlüsse bestimmen den Betriebsablauf.
      </p>
    </div>
  );
}

export function Features() {
  return (
    <section
      id="spiel"
      className="landing-features landing-width"
      aria-labelledby="features-title"
    >
      <FeatureHeading />
      <div className="landing-feature-grid">
        {features.map((item, index) => (
          <Feature key={item.label} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}
