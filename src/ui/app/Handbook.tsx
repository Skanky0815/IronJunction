import { useState } from 'react';
import { TrainFront, X } from 'lucide-react';
import { InterlockingChapter } from '../handbook/InterlockingChapter';
import { VehicleChapter } from '../handbook/VehicleChapter';
import { FirstSteps } from '../handbook/FirstSteps';
import type { AppCtx } from './derive';

function HandbookSteps() {
  return (
    <ol>
      <li>
        Stellwerk Falkenried West öffnen: W01 auf Gleisharfe und W02 auf Gleis 2
        stellen. Danach Lok auswählen.
      </li>
      <li>
        „Fahrziel setzen“ wählen, auf Gleis 2 hinter die Wagen klicken. Die Lok
        fährt bei freiem Fahrweg los und hält vor der Wagengruppe.
      </li>
      <li>
        Nach dem Halt „Ankuppeln“ und anschließend „Richtung wechseln“ wählen.
        Nun zieht die Lok die Wagen zurück.
      </li>
      <li>
        Über W02 und W01 hinaus bis in die westliche Zufahrt fahren. Der letzte
        Wagen muss die Weichen räumen.
      </li>
      <li>
        W02 auf Fortsetzung stellen und W08 auf Gleis 3 belassen. Richtung
        wechseln und die Wagen hineinschieben.
      </li>
      <li>
        In der Verbandliste hinter dem dritten Wagen trennen. Die abgestellten
        Wagen bleiben im Gleis.
      </li>
    </ol>
  );
}

function StartChapter({ ctx }: { ctx: AppCtx }) {
  return (
    <>
      <FirstSteps />
      <h3>Deine erste Wagengruppe</h3>
      <HandbookSteps />
      <p>
        Die Lok beschleunigt und bremst selbstständig. Fahrstraßen verriegeln
        Weichen bis hinter den letzten Wagen. Im Automatikmodus lösen sie sich
        danach selbst auf, im manuellen Modus bleiben sie gesperrt, bis du sie
        zurücklegst. „Anhalten“ löst eine Betriebsbremsung aus. Liegt ein Ziel
        hinter der Lok, wechselt sie selbst die Fahrtrichtung; fährt sie gerade,
        hält sie vorher mit Betriebsbremsung an.
      </p>
      <button
        className="secondary full"
        onClick={() => {
          ctx.ui.panels.setHandbook(false);
          ctx.ui.select({ kind: 'vehicle', id: 'lok-01' });
        }}
      >
        <TrainFront size={15} />
        Lokomotive auswählen
      </button>
    </>
  );
}

const CHAPTERS = [
  ['start', 'Erste Schritte'],
  ['fahrzeuge', 'Fahrzeuge'],
  ['stellwerk', 'Stellwerk'],
] as const;
type Chapter = (typeof CHAPTERS)[number][0];

function ChapterContent({ ctx, chapter }: { ctx: AppCtx; chapter: Chapter }) {
  if (chapter === 'start') return <StartChapter ctx={ctx} />;
  if (chapter === 'fahrzeuge') return <VehicleChapter state={ctx.state} />;
  return <InterlockingChapter />;
}

function Handbook({ ctx }: { ctx: AppCtx }) {
  const [chapter, setChapter] = useState<Chapter>('start');
  return (
    <div className="handbook">
      <nav className="hb-chapters" aria-label="Kapitel des Handbuchs">
        {CHAPTERS.map(([id, label]) => (
          <button
            key={id}
            className={chapter === id ? 'selected' : ''}
            aria-pressed={chapter === id}
            onClick={() => setChapter(id)}
          >
            {label}
          </button>
        ))}
      </nav>
      <ChapterContent ctx={ctx} chapter={chapter} />
    </div>
  );
}

export function HandbookDialog({ ctx }: { ctx: AppCtx }) {
  const close = () => ctx.ui.panels.setHandbook(false);
  return (
    <div className="modal-backdrop" onClick={close}>
      <section
        className="handbook-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Handbuch"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <span className="eyebrow">BETRIEBSHANDBUCH</span>
          <button
            autoFocus
            className="icon-button"
            data-shortcut="close"
            aria-keyshortcuts="Escape"
            aria-label="Handbuch schließen"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <Handbook ctx={ctx} />
      </section>
    </div>
  );
}
