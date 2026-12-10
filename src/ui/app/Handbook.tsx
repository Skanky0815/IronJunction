import { StartOptions } from './StartOptions';
import { useEffect, useState } from 'react';
import { TrainFront } from 'lucide-react';
import { Dialog } from '../common/Dialog';
import { handbookOnStart, setHandbookOnStart } from './handbook-start';
import { Tabs } from '../common/Tabs';
import { InterlockingChapter } from '../handbook/InterlockingChapter';
import { VehicleChapter } from '../handbook/VehicleChapter';
import { FirstSteps } from '../handbook/FirstSteps';
import { OperationsChapter } from '../handbook/OperationsChapter';
import type { AppCtx } from './derive';

function HandbookSteps() {
  return (
    <ol>
      <li>
        Stellwerk Falkenried West öffnen: W01 auf Gleisharfe und W02 auf Gleis 3
        stellen. Danach Lok auswählen.
      </li>
      <li>
        „Fahrziel setzen“ wählen, auf Gleis 3 hinter die Wagen klicken. Die Lok
        fährt bei freiem Fahrweg los und hält vor der Wagengruppe.
      </li>
      <li>
        Nach dem Halt mit K ankuppeln und ein Ziel in der westlichen Zufahrt
        setzen. Die Lok wechselt die Richtung und zieht die Wagen zurück.
      </li>
      <li>
        Über W02 und W01 hinaus bis in die westliche Zufahrt fahren. Der letzte
        Wagen muss die Weichen räumen.
      </li>
      <li>
        W02 auf Fortsetzung stellen und W08 auf Gleis 4 belassen. Richtung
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
      <FirstSteps>
        <StartOptions ctx={ctx} />
      </FirstSteps>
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
] as const;
type Chapter = (typeof CHAPTERS)[number][0];

function ChapterContent({ ctx, chapter }: { ctx: AppCtx; chapter: Chapter }) {
  if (chapter === 'start') return <StartChapter ctx={ctx} />;
  if (chapter === 'fahrzeuge') return <VehicleChapter state={ctx.state} />;
  if (chapter === 'betrieb') return <OperationsChapter />;
  return <InterlockingChapter />;
}

export function HandbookDialog({ ctx }: { ctx: AppCtx }) {
  const { chapter, setChapter, close } = useHandbookChapter(ctx);
  return (
    <Dialog
      label="Handbuch"
      title="Betriebshandbuch"
      className="handbook-dialog"
      size="large"
      onClose={close}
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

const SECTION_CHAPTERS: Record<string, Chapter> = {
  rangierauftraege: 'fahrzeuge',
};

const chapterOf = (target: string) => SECTION_CHAPTERS[target] ?? 'betrieb';

function useHandbookChapter(ctx: AppCtx) {
  const target = ctx.ui.panels.handbookSection;
  const [chapter, setChapter] = useState<Chapter>(
    target ? chapterOf(target) : 'start',
  );
  useEffect(() => {
    if (!target || chapter !== chapterOf(target)) return;
    const section = document.getElementById(
      target,
    ) as HTMLDetailsElement | null;
    if (section) {
      section.open = true;
      section.scrollIntoView?.({ block: 'start' });
    }
  }, [target, chapter]);
  const close = () => {
    ctx.ui.panels.setHandbookSection(null);
    ctx.ui.panels.setHandbook(false);
  };
  return { chapter, setChapter, close };
}
