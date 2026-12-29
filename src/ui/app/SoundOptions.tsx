import { useId } from 'react';
import { LOUDEST, type SoundGroup } from '../sound/sound-level';
import { useVolume } from '../sound/sound-option';
import { OptionsSection } from './OptionsSection';

type VolumeProps = { group: SoundGroup; title: string; hint: string };

function VolumeSlider({ group, title, hint }: VolumeProps) {
  const { level, setLevel, sample } = useVolume(group);
  const id = useId();
  return (
    <div className="volume-choice">
      <label htmlFor={id}>{title}</label>
      <input
        id={id}
        type="range"
        min={0}
        max={LOUDEST}
        step={5}
        value={level}
        aria-valuetext={level ? `${level} %` : 'Aus'}
        onChange={(e) => setLevel(e.currentTarget.valueAsNumber)}
        onPointerUp={sample}
        onKeyUp={(e) => e.key !== 'Tab' && sample()}
      />
      <output htmlFor={id}>{level ? `${level} %` : 'Aus'}</output>
      <p>{hint}</p>
    </div>
  );
}

const choices: VolumeProps[] = [
  {
    group: 'interlocking',
    title: 'Stellwerk',
    hint: 'Nur im Handbetrieb: Hebel und Kurbel hörst du bei geöffnetem Stellwerk, die Klingel auch bei geschlossenem.',
  },
  {
    group: 'office',
    title: 'Büro & Meldungen',
    hint: 'Kassenbuch, Stempel, Schreibfeder, Telegraph und die Uhr im geöffneten Stellwerk.',
  },
  {
    group: 'loco',
    title: 'Züge und Schranken',
    hint: 'Dampfloks, Führerstand, Bahnbetriebswerk, Rollen und Bremsen, Bahnsteiggeräusche, Schaffnerpfiff, Weichen, Formsignale und Schranken samt Glocken. Folgt der Kamera: nah laut und hell, fern leise und dumpf, links und rechts im Stereobild.',
  },
  {
    group: 'industry',
    title: 'Industrie & Gewerbe',
    hint: 'Geräusche der Betriebe, Ladearbeiten am Wagen, Hafenwasser und Türen im Betriebsfenster.',
  },
  {
    group: 'nature',
    title: 'Umgebung & Natur',
    hint: 'Wind, Tierlaute, Ortsleben, Hafen und Kirchenglocken.',
  },
];
export function SoundOptions() {
  return (
    <OptionsSection title="Lautstärke">
      {choices.map((choice) => (
        <VolumeSlider key={choice.group} {...choice} />
      ))}
    </OptionsSection>
  );
}
