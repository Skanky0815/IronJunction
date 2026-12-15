import { useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { guidePlacement } from './guide-placement';
import { portraitOf } from '../radio/portraits';

export type GuidePage = { area: string; title: string; text: string };

function anchorBounds(targets: HTMLElement[]) {
  const rects = targets.map((target) => target.getBoundingClientRect());
  return {
    left: Math.min(...rects.map((rect) => rect.left)),
    right: Math.max(...rects.map((rect) => rect.right)),
    top: Math.min(...rects.map((rect) => rect.top)),
    bottom: Math.max(...rects.map((rect) => rect.bottom)),
  };
}

function guideBounds(card: HTMLElement) {
  const parent = card.offsetParent ?? card.closest('.radio-log');
  if (!parent) return null;
  const rect = parent.getBoundingClientRect();
  if (parent.matches('.radio-log') && rect.left >= 350)
    return {
      outside: true,
      origin: { left: 0, top: 0 },
      viewport: {
        left: 0,
        top: rect.top,
        right: rect.left,
        bottom: Math.min(rect.bottom, window.innerHeight),
      },
    };
  return {
    outside: false,
    origin: rect,
    viewport: {
      left: Math.max(0, rect.left),
      top: Math.max(0, rect.top),
      right: Math.min(rect.right, window.innerWidth),
      bottom: Math.min(rect.bottom, window.innerHeight),
    },
  };
}

function positionGuide(card: HTMLElement, targets: HTMLElement[]) {
  const bounds = guideBounds(card);
  if (!bounds) return;
  const { viewport, origin, outside } = bounds;
  card.dataset.outside = String(outside);
  if (outside) card.style.maxWidth = `${viewport.right - 24}px`;
  else card.style.removeProperty('max-width');
  const { left, top } = guidePlacement(
    anchorBounds(targets),
    viewport,
    card.getBoundingClientRect(),
  );
  card.style.left = `${left - origin.left}px`;
  card.style.top = `${top - origin.top}px`;
  card.dataset.anchored = 'true';
}

function trackGuide(card: HTMLElement, targets: HTMLElement[]) {
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => positionGuide(card, targets));
  };
  const observer =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(update);
  [card, ...targets].forEach((element) => observer?.observe(element));
  if (card.offsetParent) observer?.observe(card.offsetParent);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, true);
  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update, true);
  };
}

function useGuideArea(area: string) {
  const card = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(`[data-guide-area="${area}"]`),
    );
    const [target] = targets;
    if (!target || !card.current) return;
    targets.forEach((element) => element.classList.add('lesson-area'));
    target.scrollIntoView?.({ block: 'center', inline: 'nearest' });
    positionGuide(card.current, targets);
    const stop = trackGuide(card.current, targets);
    return () => {
      stop();
      targets.forEach((element) => element.classList.remove('lesson-area'));
    };
  }, [area]);
  return card;
}

function GuideHeading({ onClose }: { onClose: () => void }) {
  return (
    <div className="ui-guide-heading">
      <span>Albrecht von Hagen</span>
      <button
        type="button"
        className="icon-button compact"
        aria-label="Erklärung schließen"
        onClick={onClose}
      >
        <X size={16} />
      </button>
    </div>
  );
}

type GuideContentProps = {
  page: GuidePage;
  last: boolean;
  onNext: () => void;
  onClose: () => void;
};

function GuideContent({ page, last, onNext, onClose }: GuideContentProps) {
  const card = useGuideArea(page.area);
  return (
    <aside ref={card} className="ui-guide" aria-label="Albrechts Erklärung">
      <img src={portraitOf('albrecht-von-hagen')} alt="" />
      <div>
        <GuideHeading onClose={onClose} />
        <div aria-live="polite">
          <strong>{page.title}</strong>
          <p>{page.text}</p>
        </div>
        <button
          type="button"
          className="secondary compact"
          onClick={last ? onClose : onNext}
        >
          {last ? 'Verstanden' : 'Weiter'}
        </button>
      </div>
    </aside>
  );
}

export function UiGuide({
  pages,
  onClose,
}: {
  pages: GuidePage[];
  onClose?: () => void;
}) {
  const [index, setIndex] = useState<number | null>(0);
  if (index === null)
    return (
      <button
        type="button"
        className="ui-guide-reopen secondary compact"
        onClick={() => setIndex(0)}
      >
        Erklärung anzeigen
      </button>
    );
  return (
    <GuideContent
      page={pages[index]}
      last={index === pages.length - 1}
      onNext={() => setIndex(index + 1)}
      onClose={onClose ?? (() => setIndex(null))}
    />
  );
}
