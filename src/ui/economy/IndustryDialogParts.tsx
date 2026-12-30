import { useId } from 'react';
import type { ReactNode } from 'react';
import { Crosshair } from 'lucide-react';
import type { GameState, IndustryId } from '../../shared/types';
import { SubHeading } from '../common/DetailHeading';
import { industry } from '../../simulation/industries';

export function IndustryTitle({
  state,
  id,
  onFocus,
}: {
  state: GameState;
  id: IndustryId;
  onFocus?: () => void;
}) {
  const name = industry(id, state).name;
  return (
    <span className="industry-title">
      {name}
      {onFocus && (
        <button
          type="button"
          className="icon-button compact"
          aria-label={`Karte auf ${name} richten`}
          title="Auf der Karte zeigen"
          onClick={onFocus}
        >
          <Crosshair size={16} />
        </button>
      )}
    </span>
  );
}

const FLOW: Record<'input' | 'process' | 'output', [string, string]> = {
  input: [
    'Eingang',
    'Lager der angelieferten Rohstoffe. Gestreift: unterwegs. Strich: Mindestbestand, darunter fehlt Nachschub.',
  ],
  process: [
    'Verarbeitung',
    'Fortschritt des laufenden Durchgangs. Er läuft nur in der Arbeitszeit und mit genug Rohstoff.',
  ],
  output: [
    'Ausgang',
    'Lager der Erzeugnisse. Gestreift: für Transporte reserviert. Strich: ab dieser Menge steht Ware zur Abholung.',
  ],
};

export function BarHint({
  part,
  children,
}: {
  part: keyof typeof FLOW;
  children: ReactNode;
}) {
  const tip = useId();
  return (
    <div className="bar-hint" tabIndex={0} aria-describedby={tip}>
      {children}
      <span role="tooltip" id={tip} className="flow-tip">
        {FLOW[part][1]}
      </span>
    </div>
  );
}

export function FlowTitle({ part }: { part: keyof typeof FLOW }) {
  const tip = useId();
  const [title, text] = FLOW[part];
  return (
    <SubHeading className="flow-title" tabIndex={0} aria-describedby={tip}>
      {title}
      <span role="tooltip" id={tip} className="flow-tip">
        {text}
      </span>
    </SubHeading>
  );
}
