import { UiGuide } from '../tutorial/UiGuide';
import { handbookGuide } from '../tutorial/interface-guides';
import { tutorialActive } from './scene';
import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import { InterlockingChapter } from '../handbook/InterlockingChapter';
import { VehicleChapter } from '../handbook/VehicleChapter';
import { EconomyChapter } from '../handbook/EconomyChapter';
import { OperationsChapter } from '../handbook/OperationsChapter';
import type { AppCtx } from './derive';

const CHAPTERS = [
  ['betrieb', 'Betrieb'],
  ['wirtschaft', 'Wirtschaft'],
  ['fahrzeuge', 'Fahrzeuge'],
  ['stellwerk', 'Stellwerk'],
] as const;
type Chapter = (typeof CHAPTERS)[number][0];

function ChapterContent({ ctx, chapter }: { ctx: AppCtx; chapter: Chapter }) {
  if (chapter === 'wirtschaft') return <EconomyChapter />;
  if (chapter === 'fahrzeuge') return <VehicleChapter state={ctx.state} />;
  if (chapter === 'betrieb') return <OperationsChapter />;
  return <InterlockingChapter />;
}

export function HandbookDialog({ ctx }: { ctx: AppCtx }) {
  const { chapter, setChapter, close, content } = useHandbookChapter(ctx);
  return (
    <Dialog
      label="Handbuch"
      title="Betriebshandbuch"
      className="handbook-dialog"
      size="large"
      onClose={close}
      overlay={tutorialActive() && <UiGuide pages={handbookGuide} />}
      toolbar={
        <div data-guide-area="handbook-chapters">
          <Tabs
            label="Kapitel des Handbuchs"
            items={CHAPTERS}
            value={chapter}
            onChange={setChapter}
          />
        </div>
      }
    >
      <div ref={content} className="handbook">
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
    target ? chapterOf(target) : 'betrieb',
  );
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const body = content.current?.parentElement;
    if (body) body.scrollTop = 0;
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
  return { chapter, setChapter, close, content };
}
