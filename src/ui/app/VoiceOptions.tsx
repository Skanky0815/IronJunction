import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';

export function VoiceOptions({ ctx }: { ctx: AppCtx }) {
  const v = ctx.ui.view;
  return (
    <section className="options-section" aria-label="Funk">
      <h3>Funk</h3>
      <div className="view-options-toggles">
        <ViewToggle
          label="Regionale Sprachfärbung im Funk"
          text="Regionale Sprachfärbung"
          checked={v.regionalVoice}
          onToggle={() => v.setRegionalVoice(!v.regionalVoice)}
        />
      </div>
      <p>
        Persönliche Funksprüche klingen nach der Gegend der Karte, in Falkenried
        leicht berlin-brandenburgisch. Ausgeschaltet sprechen alle Hochdeutsch.
        Absender, Zug, Gleis und Zeiten bleiben gleich.
      </p>
    </section>
  );
}
