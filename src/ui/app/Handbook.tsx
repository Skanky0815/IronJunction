import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import { Dialog } from '../common/Dialog';
import { handbookOnStart, setHandbookOnStart } from './handbook-start';
import { Tabs } from '../common/Tabs';
import { InterlockingChapter } from '../handbook/InterlockingChapter';
import { VehicleChapter } from '../handbook/VehicleChapter';
import { FirstSteps } from '../handbook/FirstSteps';
import { StatusChapter } from '../handbook/StatusChapter';
import { OperationsChapter } from '../handbook/OperationsChapter';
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
        className="primary full"
        onClick={() => {
          ctx.ui.panels.setHandbook(false);
          ctx.ui.select({ kind: 'vehicle', id: 'lok-01' });
        }}
      >
        <TrainFront size={15} />
        Mit der T 3 loslegen
      </button>
      <StartToggle />
    </>
  );
}

function StartToggle() {
  const [show, setShow] = useState(handbookOnStart);
  return (
    <label className="handbook-start">
      <input
        type="checkbox"
        checked={show}
        onChange={(e) => {
          setShow(e.target.checked);
          setHandbookOnStart(e.target.checked);
        }}
      />
      Handbuch beim Spielstart öffnen
    </label>
  );
}

const CHAPTERS = [
  ['start', 'Erste Schritte'],
  ['betrieb', 'Betrieb'],
  ['fahrzeuge', 'Fahrzeuge'],
  ['stellwerk', 'Stellwerk'],
  ['stand', 'Stand'],
] as const;
type Chapter = (typeof CHAPTERS)[number][0];

function ChapterContent({ ctx, chapter }: { ctx: AppCtx; chapter: Chapter }) {
  if (chapter === 'start') return <StartChapter ctx={ctx} />;
  if (chapter === 'fahrzeuge') return <VehicleChapter state={ctx.state} />;
  if (chapter === 'stand') return <StatusChapter />;
  if (chapter === 'betrieb') return <OperationsChapter />;
  return <InterlockingChapter />;
}

export function HandbookDialog({ ctx }: { ctx: AppCtx }) {
  const [chapter, setChapter] = useState<Chapter>('start');
  return (
    <Dialog
      label="Handbuch"
      title="Betriebshandbuch"
      className="handbook-dialog"
      size="large"
      onClose={() => ctx.ui.panels.setHandbook(false)}
      toolbar={
        <Tabs
          label="Kapitel des Handbuchs"
          items={CHAPTERS}
          value={chapter}
          onChange={setChapter}
        />
      }
    >
      <div className="handbook">
        <ChapterContent ctx={ctx} chapter={chapter} />
      </div>
    </Dialog>
  );
}
