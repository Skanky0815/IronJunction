import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Point } from './model';
import type { Warning } from './warnings';

const WIDTH = 300;

function ProblemTip({ at, problems }: { at: Point; problems: Warning[] }) {
  const left = Math.min(at.x, window.innerWidth - WIDTH - 10);
  const low = at.y > window.innerHeight / 2;
  const place = low
    ? { left, bottom: window.innerHeight - at.y + 12 }
    : { left, top: at.y + 16 };
  return createPortal(
    <ul
      className="problem-tip"
      role="tooltip"
      style={{ ...place, width: WIDTH }}
    >
      {problems.map((w) => (
        <li key={w.text}>{w.text}</li>
      ))}
    </ul>,
    document.body,
  );
}

export function ProblemMark({ problems }: { problems: Warning[] }) {
  const [at, setAt] = useState<Point | null>(null);
  return (
    <b
      className="problem-mark"
      role="img"
      title=""
      aria-label={problems.map((w) => w.text).join('. ')}
      onPointerEnter={(e) => setAt({ x: e.clientX, y: e.clientY })}
      onPointerLeave={() => setAt(null)}
      onPointerDown={() => setAt(null)}
    >
      !{at && <ProblemTip at={at} problems={problems} />}
    </b>
  );
}
