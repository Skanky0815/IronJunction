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

export function SoundOptions() {
  return (
    <OptionsSection title="Lautstärke">
      <VolumeSlider
        group="interlocking"
        title="Stellwerk"
        hint="Nur im Handbetrieb: Hebel und Kurbel hörst du bei geöffnetem Stellwerk, die Klingel auch bei geschlossenem."
      />
      <VolumeSlider
        group="loco"
        title="Züge und Schranken"
        hint="Dampfloks, Rollen und Bremsen, Bahnsteiggeräusche, Schaffnerpfiff und Schrankenglocken. Folgt der Kamera: nah laut und hell, fern leise und dumpf, links und rechts im Stereobild."
      />
      <VolumeSlider
        group="industry"
        title="Industrie &amp; Gewerbe"
        hint="Geräusche der Betriebe, Ladearbeiten am Wagen, Hafenwasser und Türen im Betriebsfenster."
      />
      <VolumeSlider
        group="nature"
        title="Umgebung &amp; Natur"
        hint="Wind, Tierlaute, Fuhrwerke und Hafen. Die Kirchturmuhr schlägt zur vollen Stunde."
      />
    </OptionsSection>
  );
}
