import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';

export function VoiceOptions({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <section
      className="options-section"
      aria-label="Sprache der Betriebsmeldungen"
    >
      <h3>Betriebsmeldungen</h3>
      <div className="view-options-toggles">
        <ViewToggle
          label="Regionale Sprachfärbung in Meldungen"
          text="Regionale Sprachfärbung"
          checked={v.regionalVoice}
          onToggle={() => v.setRegionalVoice(!v.regionalVoice)}
        />
      </div>
      <p>
        Die Beteiligten sprechen in der Mundart ihrer Region. Schaltest du die
        Sprachfärbung aus, sprechen alle Hochdeutsch. Absender, Zug, Gleis und
        Zeiten bleiben gleich.
      </p>
    </section>
  );
}
