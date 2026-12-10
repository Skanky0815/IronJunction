import { useId } from 'react';
import type { ReactNode } from 'react';
import { Building2, Crosshair, Factory, Warehouse } from 'lucide-react';
import type { IndustryId } from '../../shared/types';
import { industry } from '../../simulation/industries';

export function IndustryIcon({ id }: { id: IndustryId }) {
  const Icon = industry(id).external
    ? Building2
    : id === 'bw'
      ? Warehouse
      : Factory;
  return <Icon size={14} aria-hidden="true" />;
}

export function IndustryTitle({
  id,
  onFocus,
}: {
  id: IndustryId;
  onFocus?: () => void;
}) {
  const name = industry(id).name;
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
    'EINGANG',
    'Lager der angelieferten Rohstoffe. Gestreift: unterwegs. Strich: Mindestbestand, darunter fehlt Nachschub.',
  ],
  process: [
    'VERARBEITUNG',
    'Fortschritt des laufenden Durchgangs. Er läuft nur in der Arbeitszeit und mit genug Rohstoff.',
  ],
  output: [
    'AUSGANG',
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
    <div
      className="section-title flow-title"
      tabIndex={0}
      aria-describedby={tip}
    >
      {title}
      <span role="tooltip" id={tip} className="flow-tip">
        {text}
      </span>
    </div>
  );
}
