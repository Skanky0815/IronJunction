import { LoadIcon } from '../common/WagonGoods';
import { commodityName } from '../../shared/commodity-name';
import { useState, type DragEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Vehicle } from '../../shared/types';
import { VehiclePortrait } from '../VehiclePortrait';
import { brakeEquipment } from '../../simulation/freight-brakes';
import { tonnes } from '../ledger/format';

function loadLabel(v: Vehicle) {
  if (v.kind === 'locomotive') return 'Lok, kalt im Zug';
  const load =
    v.load > 1e-6 ? `${tonnes(v.load)} ${commodityName(v.cargo)}` : 'leer';
  return (
    <>
      {v.load > 1e-6 && <LoadIcon vehicle={v} />}
      {v.destination ? `${load} → ${v.destination}` : load}
    </>
  );
}

export function useChoice(wagons: Vehicle[]) {
  const [chosen, setChosen] = useState(() =>
    wagons.filter((v) => v.load > 1e-6).map((v) => v.id),
  );
  const [brakemen, setBrakemen] = useState<string[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const toggle = (id: string) => {
    setBrakemen((list) => list.filter((x) => x !== id));
    setChosen((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  };
  return {
    drag,
    setDrag,
    brakemen,
    toggleBrake: (id: string) =>
      setBrakemen((list) =>
        list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
      ),
    ids: chosen.filter((id) => wagons.some((v) => v.id === id)),
    toggle,
    move: (from: string, to: string) =>
      setChosen((list) => moveTo(list, from, to)),
  };
}

function moveTo(ids: string[], from: string, to: string) {
  const index = ids.indexOf(to);
  if (index < 0 || from === to || !ids.includes(from)) return ids;
  const next = ids.filter((id) => id !== from);
  next.splice(index, 0, from);
  return next;
}

export type Choice = ReturnType<typeof useChoice>;
type CardProps = Choice & { v: Vehicle; index: number };

function MoveButtons({ v, index, ids, move }: CardProps) {
  return ([-1, 1] as const).map((step) => {
    const target = ids[index + step];
    const label = `${v.number} nach ${step < 0 ? 'vorn' : 'hinten'}`;
    const Arrow = step < 0 ? ArrowLeft : ArrowRight;
    return (
      <button
        key={step}
        type="button"
        className="secondary"
        title={label}
        aria-label={label}
        disabled={!target}
        onClick={() => move(v.id, target)}
      >
        <Arrow size={16} />
      </button>
    );
  });
}

type Drag = { from: string; to?: string };
function gripHandlers({ v, move, setDrag }: CardProps) {
  const target = (e: PointerEvent) =>
    document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-return-id]')?.dataset.returnId;
  return {
    onPointerDown(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrag({ from: v.id });
    },
    onPointerMove(e: PointerEvent) {
      if (e.currentTarget.hasPointerCapture(e.pointerId))
        setDrag({ from: v.id, to: target(e) });
    },
    onPointerUp(e: PointerEvent) {
      const to = target(e);
      if (to && e.currentTarget.hasPointerCapture(e.pointerId)) move(v.id, to);
      setDrag(null);
    },
    onLostPointerCapture: () => setDrag(null),
  };
}

function cardHandlers({ v, drag, setDrag, move }: CardProps) {
  return {
    draggable: true,
    onDragStart(e: DragEvent) {
      e.dataTransfer.setData('text/plain', v.id);
      e.dataTransfer.effectAllowed = 'move';
      setDrag({ from: v.id });
    },
    onDragOver(e: DragEvent) {
      if (!drag) return;
      e.preventDefault();
      if (drag.to !== v.id) setDrag({ ...drag, to: v.id });
    },
    onDrop(e: DragEvent) {
      e.preventDefault();
      if (drag) move(drag.from, v.id);
      setDrag(null);
    },
    onDragEnd: () => setDrag(null),
  };
}

function sortAttributes(p: CardProps) {
  const { v, index, drag } = p;
  const edge =
    drag?.to === v.id && drag.from !== v.id
      ? index < p.ids.indexOf(drag.from)
        ? 'before'
        : 'after'
      : undefined;
  return { 'data-return-id': v.id, 'data-edge': edge, ...cardHandlers(p) };
}

function Brake(p: CardProps) {
  const { v, brakemen, toggleBrake } = p;
  const weight = brakeEquipment(v).handWeight;
  if (!weight) return null;
  return (
    <label className="return-brake" title={`${weight} t Bremsgewicht`}>
      <input
        type="checkbox"
        aria-label={`Bremser auf ${v.number}`}
        checked={brakemen.includes(v.id)}
        onChange={() => toggleBrake(v.id)}
      />
      Bremser · {weight} t
    </label>
  );
}

export function ReturnPortrait(p: CardProps) {
  const { v, index, toggle } = p;
  const remove = `${v.number} aus der Rückfahrt nehmen`;
  return (
    <div className="transfer-portrait return-card" {...sortAttributes(p)}>
      <div className="return-card-drag" {...gripHandlers(p)}>
        <b>{index + 1}</b>
        <VehiclePortrait vehicle={v} caption={false} />
        <span>{v.number}</span>
      </div>
      <div className="return-moves">
        <MoveButtons {...p} />
      </div>
      <button
        type="button"
        title={remove}
        aria-label={remove}
        onClick={() => toggle(v.id)}
      >
        <X size={15} />
      </button>
      <Brake {...p} />
      <small>{loadLabel(v)}</small>
    </div>
  );
}

export function ReturnWagons(p: Choice & { wagons: Vehicle[] }) {
  const other = p.wagons.filter((v) => !p.ids.includes(v.id));
  if (!other.length) return null;
  return (
    <>
      <strong>Weitere Wagen am Bahnhof</strong>
      {other.map((v) => (
        <label key={v.id} className="return-wagon">
          <input
            type="checkbox"
            checked={false}
            onChange={() => p.toggle(v.id)}
          />
          {v.number} · {loadLabel(v)}
        </label>
      ))}
    </>
  );
}
