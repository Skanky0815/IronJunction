import { VariantButtons } from '../common/VariantButtons';
import { SOUND_LEVELS } from '../sound/sound-level';
import type { AppCtx } from './derive';
import { OptionsSection } from './OptionsSection';

const LABELS = ['Aus', 'Leise', 'Normal', 'Laut'];

export function SoundOptions({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <OptionsSection title="Ton">
      <div className="options-choice">
        <span>Stellwerk</span>
        <VariantButtons
          label="Lautstärke im Stellwerk"
          labels={LABELS}
          value={SOUND_LEVELS.indexOf(v.sound)}
          onChange={(i) => v.setSound(SOUND_LEVELS[i])}
        />
        <p>
          Nur im Handbetrieb: Hebel und Kurbel hörst du bei geöffnetem
          Stellwerk, die Klingel auch bei geschlossenem.
        </p>
      </div>
    </OptionsSection>
  );
}
