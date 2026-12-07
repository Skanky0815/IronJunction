import { useEffect, useRef, useState } from 'react';
import { mountWagonPortrait } from '../../rendering/g10-portrait';
import {
  formationIllustration,
  formationLabels,
  type FormationExampleVehicle,
} from './formation-illustration';
import './formation-examples.css';

type Example = {
  title: string;
  caption: string;
  vehicles: FormationExampleVehicle[];
};
const POSITION: Example[] = [
  {
    title: 'Richtig: Pwg direkt hinter der Lok',
    caption:
      'Der Pwg folgt unmittelbar auf die Lok. Bei Schlepptenderloks folgt er auf den Tender.',
    vehicles: ['t3', 'pwg', 'g'],
  },
  {
    title: 'Falsch: Güterwagen zwischen Lok und Pwg',
    caption: 'Den Pwg vor den Güterwagen einreihen.',
    vehicles: ['t3', 'g', 'pwg'],
  },
];
const BRAKES: Example[] = [
  {
    title: 'Gut verteilt: besetzte Bremswagen im Zug',
    caption:
      'Zwischen den besetzten Bremswagen liegen vier ungebremste Achsen, dahinter sechs.',
    vehicles: ['t3', 'pwg', 'g', 'g', 'braked', 'g', 'g', 'g'],
  },
  {
    title: 'Schlecht verteilt: alle Bremser vorn',
    caption:
      'Hinter der letzten besetzten Bremse folgen zehn ungebremste Achsen. Einen Bremswagen weiter hinten einreihen.',
    vehicles: ['t3', 'pwg', 'braked', 'g', 'g', 'g', 'g', 'g'],
  },
];

export function FormationExamples({ kind }: { kind: 'position' | 'brakes' }) {
  return (
    <div className="hb-formation-examples">
      {(kind === 'position' ? POSITION : BRAKES).map((example) => (
        <FormationExample key={example.title} example={example} />
      ))}
      {kind === 'brakes' && (
        <p className="subtle">
          „Besetzt“ kennzeichnet eine angerechnete Handbremse. Die Bilder
          erklären die Verteilung; das erforderliche Bremsgewicht und den
          Zugschluss zusätzlich prüfen. Lange Züge lassen sich seitlich
          verschieben.
        </p>
      )}
    </div>
  );
}

function FormationExample({ example }: { example: Example }) {
  const { host, failed } = useFormationPortrait(example);
  return (
    <figure className="hb-formation-example">
      <b>{example.title}</b>
      <div
        className="hb-formation-scroll"
        tabIndex={0}
        role="group"
        aria-label={example.title}
      >
        <div
          className={`hb-formation-train ${example.vehicles.length > 3 ? 'hb-formation-long' : ''}`}
        >
          <div
            className="hb-formation-image"
            ref={host}
            role="img"
            aria-label={`${example.title}: ${example.vehicles.map((type) => (type === 'braked' ? 'G mit besetzter Handbremse' : type)).join(' → ')}`}
          >
            {failed && 'Seitenansicht konnte nicht geladen werden.'}
          </div>
          <FormationLabels vehicles={example.vehicles} />
        </div>
      </div>
      <figcaption>{example.caption}</figcaption>
    </figure>
  );
}

function useFormationPortrait(example: Example) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const { parts, length } = formationIllustration(example.vehicles);
    return mountWagonPortrait(
      host.current!,
      parts,
      [],
      () => setFailed(true),
      length,
    );
  }, [example]);
  return { host, failed };
}

function FormationLabels({
  vehicles,
}: {
  vehicles: FormationExampleVehicle[];
}) {
  const models = formationLabels(vehicles);
  return (
    <div className="hb-formation-labels">
      {models.map((model, index) => (
        <span key={index} style={{ flex: model.length }}>
          {model.label}
          {model.served && <strong>Besetzt</strong>}
        </span>
      ))}
    </div>
  );
}
