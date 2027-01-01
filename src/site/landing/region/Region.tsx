import { useEffect, useRef, useState } from 'react';
import type { BoardProps } from './Board';

type Board = (props: BoardProps) => React.JSX.Element;
type Ready = { Board: Board; plan: BoardProps['plan'] };

let pending: Promise<Ready> | undefined;
function load() {
  return (pending ??= import('./Board').then(({ Board, previewPlan }) => ({
    Board,
    plan: previewPlan(),
  })));
}

function useVisibility(
  host: React.RefObject<HTMLDivElement | null>,
  setVisible: (next: boolean) => void,
) {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, [host, setVisible]);
}
function useRegion() {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<Ready>();
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  useVisibility(host, setVisible);
  useEffect(() => {
    if (!visible || ready || failed) return;
    let active = true;
    load()
      .then((r) => {
        if (active) setReady(r);
      })
      .catch(() => {
        pending = undefined;
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [visible, ready, failed]);
  const retry = () => {
    setFailed(false);
    setVisible(true);
  };
  return { host, ready, visible, failed, retry };
}

function Heading({ name }: { name?: string }) {
  return (
    <div className="landing-section-heading">
      <p className="landing-kicker">Streckennetz · {name ?? 'Falkenried'}</p>
      <h2 id="region-title">
        Eine ganze Region <em>in Bewegung.</em>
      </h2>
      <p>
        Du führst einen Bahnhof. Zwischen den Orten fahren Reisezüge nach
        Fahrplan. Welche Güterzüge dazukommen, entscheidet der Bedarf der
        Betriebe.
      </p>
    </div>
  );
}
export function Region() {
  const { host, ready, visible, failed, retry } = useRegion();
  return (
    <section
      id="region"
      aria-labelledby="region-title"
      className="landing-region landing-width"
    >
      <Heading name={ready?.plan.name} />
      <div className="region-host" ref={host}>
        {ready ? (
          <ready.Board plan={ready.plan} visible={visible} />
        ) : (
          <div className="region-wait">
            {failed
              ? 'Der Streckenplan konnte nicht geladen werden.'
              : visible
                ? 'Der Fahrplan wird aufgestellt …'
                : 'Streckenkarte der Region'}
            {(failed || !visible) && (
              <button type="button" onClick={retry}>
                Karte laden
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
