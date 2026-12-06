import { loadingOptions } from './loading-options';
import { PickToggle } from './PickToggle';
import { useState } from 'react';
import type { GameState, ShuntStep } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import {
  destinations,
  detachGroups,
  parkedGroups,
  stepTitle,
} from './shunting-options';

type Kind = ShuntStep['kind'];
const KINDS: [Kind, string][] = [
  ['couple', 'Wagen ankuppeln'],
  ['drive', 'Fahren zu'],
  ['detach', 'Wagen abstellen'],
  ['load', 'Beladen'],
  ['unload', 'Entladen'],
];
type DraftProps = {
  state: GameState;
  loco: string;
  draft: ShuntStep[];
  onDraft: (d: ShuntStep[]) => void;
};

function choices({ state, loco, draft }: DraftProps, kind: Kind) {
  if (kind === 'load' || kind === 'unload')
    return loadingOptions(state, loco, draft, kind);
  if (kind === 'drive') return destinations(state);
  if (kind === 'couple') return parkedGroups(state);
  return detachGroups(state, loco, draft);
}

function build(props: DraftProps, kind: Kind, id: string): ShuntStep | null {
  const found = choices(props, kind).find((x) => x.id === id);
  if (!found) return null;
  if ('step' in found) return found.step;
  if ('wagonIds' in found)
    return kind === 'couple' || kind === 'detach'
      ? { kind, wagonIds: found.wagonIds, label: found.label }
      : null;
  const { edgeId, distance, label } = found;
  return { kind: 'drive', edgeId, distance, label };
}

function KindSelect({
  kind,
  onKind,
  kinds,
}: {
  kind: Kind;
  onKind: (k: Kind) => void;
  kinds: typeof KINDS;
}) {
  return (
    <select
      aria-label="Schrittart"
      value={kind}
      onChange={(e) => onKind(e.target.value as Kind)}
    >
      {kinds.map(([id, label]) => (
        <option key={id} value={id}>
          {label}
        </option>
      ))}
    </select>
  );
}

function ChoiceSelect({
  options,
  value,
  onValue,
}: {
  options: { id: string; label: string }[];
  value: string;
  onValue: (v: string) => void;
}) {
  return (
    <select
      aria-label="Ziel des Schritts"
      value={value}
      onChange={(e) => onValue(e.target.value)}
    >
      <option value="">Bitte wählen</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function AddStep(props: DraftProps) {
  const [kind, setKind] = useState<Kind>('couple');
  const [choice, setChoice] = useState('');
  const add = () => {
    const step = build(props, kind, choice);
    if (step) props.onDraft([...props.draft, step]);
    setChoice('');
    if (kind === 'load' || kind === 'unload') setKind('drive');
  };
  return (
    <div className="shunting-add">
      <KindSelect
        kind={kind}
        kinds={availableKinds(props)}
        onKind={(k) => (setKind(k), setChoice(''))}
      />
      <ChoiceSelect
        options={choices(props, kind)}
        value={choice}
        onValue={setChoice}
      />
      <AddButton disabled={!build(props, kind, choice)} onClick={add} />
    </div>
  );
}

function move(draft: ShuntStep[], i: number, by: number) {
  const next = [...draft];
  [next[i], next[i + by]] = [next[i + by], next[i]];
  return next;
}

function RowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function DraftRow({
  draft,
  onDraft,
  i,
}: Pick<DraftProps, 'draft' | 'onDraft'> & { i: number }) {
  const title = stepTitle(draft[i]);
  const buttons: [string, string, boolean, () => ShuntStep[]][] = [
    ['↑', 'nach oben', i === 0, () => move(draft, i, -1)],
    ['↓', 'nach unten', i === draft.length - 1, () => move(draft, i, 1)],
    ['✕', 'entfernen', false, () => draft.filter((_, j) => j !== i)],
  ];
  return (
    <li>
      <span>{title}</span>
      {buttons.map(([icon, what, disabled, next]) => (
        <RowButton
          key={what}
          label={`${title} ${what}`}
          disabled={disabled}
          onClick={() => onDraft(next())}
        >
          {icon}
        </RowButton>
      ))}
    </li>
  );
}

function DraftList({ draft, onDraft }: Pick<DraftProps, 'draft' | 'onDraft'>) {
  if (!draft.length)
    return (
      <p className="subtle">
        Noch keine Schritte. Wagen ankuppeln, fahren, be- oder entladen und
        abstellen.
      </p>
    );
  return (
    <ol className="shunting-steps" aria-label="Geplante Schritte">
      {draft.map((step, i) => (
        <DraftRow
          key={`${i}-${step.label}`}
          draft={draft}
          onDraft={onDraft}
          i={i}
        />
      ))}
    </ol>
  );
}

type EditorProps = {
  ctx: AppCtx;
  loco: string;
  initial: ShuntStep[];
  onClose: () => void;
};

export function ShuntingEditor({ ctx, loco, initial, onClose }: EditorProps) {
  const [draft, setDraft] = useState(initial);
  const apply = () => {
    ctx.command({ type: 'planShunting', locomotiveId: loco, steps: draft });
    onClose();
  };
  return (
    <div className="shunting-editor">
      <DraftList draft={draft} onDraft={setDraft} />
      <AddStep state={ctx.state} loco={loco} draft={draft} onDraft={setDraft} />
      <PickToggle ctx={ctx} loco={loco} onPicked={setDraft} />
      <div className="button-row">
        <button
          type="button"
          className="primary"
          disabled={!draft.length}
          onClick={apply}
        >
          Auftrag übernehmen
        </button>
        <button type="button" className="secondary" onClick={onClose}>
          Verwerfen
        </button>
      </div>
    </div>
  );
}

function availableKinds(props: DraftProps) {
  return KINDS.filter(
    ([kind]) =>
      (kind !== 'load' && kind !== 'unload') || choices(props, kind).length > 0,
  );
}

function AddButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="secondary"
      disabled={disabled}
      onClick={onClick}
    >
      Hinzufügen
    </button>
  );
}
