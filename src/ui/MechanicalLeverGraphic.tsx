import { useRef, type CSSProperties } from 'react';
import { useLeverMotion, useLeverScale } from './mechanical-lever/hooks';
import { LeverDrum, LeverStand } from './mechanical-lever/LeverFrame';
import { LeverMotion } from './mechanical-lever/LeverMotion';
import './mechanical-lever/mechanical-lever.css';

type Props = {
  color: string;
  reversed: boolean;
  label?: string;
};

export function MechanicalLeverGraphic({ color, reversed, label = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const moving = useLeverMotion(reversed);
  useLeverScale(ref);
  return (
    <div
      ref={ref}
      className="mechanical-lever-art"
      aria-hidden="true"
      data-reversed={reversed}
      data-moving={moving}
      style={{ '--lever-paint': color } as CSSProperties}
    >
      <div className="mechanical-lever-model">
        <LeverStand />
        <LeverDrum />
        <LeverMotion label={label} />
        <span className="mechanical-lever-hub" />
      </div>
    </div>
  );
}
