import { useEffect, useRef, useState } from 'react';
import type { Command } from '../../shared/types';
import type { LineId } from '../../simulation/line-blocks';
import './block-crank.css';

type Props = {
  id: LineId;
  neighbour: string;
  line: { direction: 'inbound' | 'outbound'; state: string };
  command: (command: Command) => void;
};

export function useBlockCrank(direction: string) {
  const previous = useRef(direction);
  const [turning, setTurning] = useState(false);
  useEffect(() => {
    if (previous.current === direction) return;
    previous.current = direction;
    setTurning(true);
    const timer = window.setTimeout(() => setTurning(false), 1400);
    return () => window.clearTimeout(timer);
  }, [direction]);
  return turning;
}

export function BlockPermissionControl({
  id,
  neighbour,
  line,
  command,
}: Props) {
  const turning = useBlockCrank(line.direction);
  const direction = line.direction === 'outbound' ? 'inbound' : 'outbound';
  return (
    <button
      type="button"
      className="line-permission"
      data-guide={`permission-${direction}`}
      data-cranking={turning}
      aria-label={`Erlaubnis für ${direction === 'outbound' ? 'Ausfahrt nach' : 'Einfahrt aus'} ${neighbour} anfragen`}
      title="Kurbeln: Erlaubnis beim Nachbarbahnhof anfragen (nur bei freier Strecke)"
      disabled={line.state !== 'free' || turning}
      onClick={() =>
        command({ type: 'requestLinePermission', lineId: id, direction })
      }
    >
      <span
        className="block-apparatus-knob block-permission-knob"
        aria-hidden="true"
      />
      <BlockCrank />
    </button>
  );
}

export function BlockCrank() {
  return (
    <span className="block-crank-mount" aria-hidden="true">
      <span className="block-crank-arm">
        <span className="block-crank-grip" />
      </span>
    </span>
  );
}
