import {
  ArrowRight,
  GitBranch,
  MousePointer2,
  Navigation,
  X,
} from 'lucide-react';
import type { AppCtx } from './derive';

function HelpSteps() {
  return (
    <div className="help-steps">
      <div>
        <MousePointer2 />
        <b>Auswählen</b>
        <p>Klicke auf Fahrzeuge, Gleise oder die hellen Weichensymbole.</p>
      </div>
      <div>
        <GitBranch />
        <b>Fahrweg stellen</b>
        <p>
          W01 führt in die Gleisharfe, W02 zur Wagengruppe auf Gleis 2. Stelle
          beide Weichen im Inspektor.
        </p>
      </div>
      <div>
        <Navigation />
        <b>Fahren & kuppeln</b>
        <p>
          Wähle die Lok und setze das Ziel hinter die Wagen. Nach dem Halt
          kannst du ankuppeln.
        </p>
      </div>
    </div>
  );
}

function HelpContent({ ctx }: { ctx: AppCtx }) {
  const { panels, nav } = ctx.ui;
  return (
    <>
      <span className="eyebrow">DEINE ERSTE RANGIERFAHRT</span>
      <h2>Jeder Wagen hat seinen Weg.</h2>
      <p>
        Falkenried ist dein kleiner Rangierbahnhof. Die Simulation bewegt jedes
        Fahrzeug auf dem tatsächlichen Gleisnetz.
      </p>
      <HelpSteps />
      <p className="subtle">
        Karte mit gedrückter Maustaste verschieben, mit dem Mausrad zoomen. Mit
        „Richtung wechseln“ wird aus Schieben ein Ziehen. Ein lokaler Spielstand
        bleibt nach dem Schließen des Browsers erhalten.
      </p>
      <button
        className="primary full"
        onClick={() => {
          panels.setHelp(false);
          nav.setTab('handbuch');
        }}
      >
        Rangieranleitung öffnen
        <ArrowRight size={16} />
      </button>
    </>
  );
}

export function HelpModal({ ctx }: { ctx: AppCtx }) {
  const close = () => ctx.ui.panels.setHelp(false);
  return (
    <div className="modal-backdrop" onClick={close}>
      <section
        className="help-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Bedienhilfe"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close icon-button"
          data-shortcut="close"
          aria-keyshortcuts="Escape"
          aria-label="Hilfe schließen"
          onClick={close}
        >
          <X size={20} />
        </button>
        <HelpContent ctx={ctx} />
      </section>
    </div>
  );
}
