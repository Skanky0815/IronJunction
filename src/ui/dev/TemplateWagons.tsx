import { useState, type DragEvent } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { wagonClasses } from '../../simulation/wagon-classes';
import { finishedWagon } from '../../simulation/finished-vehicles';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import {
  previewVehicle,
  wagonClassByKey,
} from '../../simulation/service-formation';
import { VehiclePortrait } from '../VehiclePortrait';
import { moveWagon, swapWagons } from './train-template-store';

const choices = wagonClasses.filter(finishedWagon);
const metres = (n: number) =>
  `${n.toLocaleString('de-DE', { maximumFractionDigits: 1 })} m`;

type Props = {
  locomotive: string;
  wagons: string[];
  onChange: (wagons: string[]) => void;
};
type Drag = { from: number | null; setFrom: (i: number | null) => void };

function LocoCard({ model }: { model: string }) {
  const c = locomotiveClass(model);
  if (!c) return null;
  return (
    <li className="transfer-portrait template-card is-loco">
      <VehiclePortrait vehicle={previewVehicle(c.model, 0)} caption={false} />
      <span>{c.short}</span>
    </li>
  );
}

function dropHandlers(p: Props, drag: Drag, index: number) {
  return {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData('text/plain', String(index));
      e.dataTransfer.effectAllowed = 'move';
      drag.setFrom(index);
    },
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDragEnd: () => drag.setFrom(null),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      const from = drag.from ?? Number(e.dataTransfer.getData('text/plain'));
      p.onChange(swapWagons(p.wagons, from, index));
      drag.setFrom(null);
    },
  };
}

function CardButtons(p: Props & { index: number; label: string }) {
  const move = (by: -1 | 1) => p.onChange(moveWagon(p.wagons, p.index, by));
  return (
    <div className="template-card-actions">
      <button aria-label={`${p.label} nach vorn`} onClick={() => move(-1)}>
        <ArrowLeft size={13} />
      </button>
      <button aria-label={`${p.label} nach hinten`} onClick={() => move(1)}>
        <ArrowRight size={13} />
      </button>
      <button
        aria-label={`${p.label} entfernen`}
        onClick={() => p.onChange(p.wagons.filter((_, i) => i !== p.index))}
      >
        <X size={13} />
      </button>
    </div>
  );
}

function WagonCard(p: Props & { index: number; drag: Drag }) {
  const c = wagonClassByKey(p.wagons[p.index]);
  const label = c ? `${c.mark} · ${c.name}` : p.wagons[p.index];
  const dragging = p.drag.from === p.index;
  return (
    <li
      className={`transfer-portrait template-card${dragging ? ' is-dragging' : ''}`}
      title={`${label} · zum Tauschen auf einen anderen Wagen ziehen`}
      {...dropHandlers(p, p.drag, p.index)}
    >
      {c && (
        <VehiclePortrait
          vehicle={previewVehicle(c.model, p.index + 1)}
          caption={false}
        />
      )}
      <span>
        {p.index + 1}. {c?.mark ?? p.wagons[p.index]}
        {c && <small> · {metres(c.length)}</small>}
      </span>
      <CardButtons {...p} label={label} />
    </li>
  );
}

function AddWagon(p: Props) {
  const [key, setKey] = useState(choices[0]?.key ?? '');
  return (
    <div className="template-add">
      <label>
        Wagen hinzufügen
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {choices.map((c) => (
            <option key={c.key} value={c.key}>
              {c.mark} · {c.name}
            </option>
          ))}
        </select>
      </label>
      <button onClick={() => p.onChange([...p.wagons, key])}>Anhängen</button>
    </div>
  );
}

export function TemplateWagons(p: Props) {
  const [from, setFrom] = useState<number | null>(null);
  return (
    <fieldset className="template-wagons">
      <legend>Zugverband ab Lok · Wagen zum Tauschen aufeinander ziehen</legend>
      <ol className="transfer-portraits template-strip" aria-label="Wagenfolge">
        <LocoCard model={p.locomotive} />
        {p.wagons.map((_, index) => (
          <WagonCard
            key={index}
            {...p}
            index={index}
            drag={{ from, setFrom }}
          />
        ))}
      </ol>
      <AddWagon {...p} />
    </fieldset>
  );
}

export { metres };
