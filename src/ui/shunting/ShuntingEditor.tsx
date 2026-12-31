import { formationTracks } from '../../simulation/level-shunting';
import { CircleHelp } from 'lucide-react';
import { PickToggle } from './PickToggle';
import { useState } from 'react';
import type { GameState, ShuntStep } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { detachGroups, stepTitle } from './shunting-options';

type DraftProps = {
  state: GameState;
  loco: string;
  draft: ShuntStep[];
  onDraft: (d: ShuntStep[]) => void;
};

function detachStep(props: DraftProps, id: string): ShuntStep | null {
  const found = detachGroups(props.state, props.loco, props.draft).find(
    (x) => x.id === id,
  );
  return found
    ? { kind: 'detach', wagonIds: found.wagonIds, label: found.label }
    : null;
}

function GroupSelect({
  groups,
  value,
  onValue,
}: {
  groups: { id: string; label: string }[];
  value: string;
  onValue: (v: string) => void;
}) {
  return (
    <select
      aria-label="Wagen abstellen"
      value={value}
      onChange={(e) => onValue(e.target.value)}
    >
      <option value="">Wagen abstellen …</option>
      {groups.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function DetachStep(props: DraftProps) {
  const [choice, setChoice] = useState('');
  const groups = detachGroups(props.state, props.loco, props.draft);
  const step = detachStep(props, choice);
  if (!groups.length) return null;
  const add = () => {
    if (step) props.onDraft([...props.draft, step]);
    setChoice('');
  };
  return (
    <div className="shunting-add">
      <GroupSelect groups={groups} value={choice} onValue={setChoice} />
      <button
        type="button"
        className="secondary compact"
        disabled={!step}
        onClick={add}
      >
        Abstellen hinzufügen
      </button>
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
      className="icon-button secondary compact"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function DraftRow({
  state,
  draft,
  onDraft,
  i,
}: Pick<DraftProps, 'state' | 'draft' | 'onDraft'> & { i: number }) {
  const title = stepTitle(draft[i], state.network, state);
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

function ShuntingHelp({ ctx }: { ctx: AppCtx }) {
  const open = () => {
    ctx.ui.panels.setHandbookSection('rangierauftraege');
    ctx.ui.panels.setHandbook(true);
  };
  return (
    <button type="button" className="shunting-help" onClick={open}>
      <CircleHelp size={14} />
      Rangieraufträge im Handbuch
    </button>
  );
}

function DraftList({
  state,
  draft,
  onDraft,
}: Pick<DraftProps, 'state' | 'draft' | 'onDraft'>) {
  if (!draft.length) return <p className="subtle">Noch keine Schritte.</p>;
  return (
    <ol className="shunting-steps" aria-label="Geplante Schritte">
      {draft.map((step, i) => (
        <DraftRow
          key={`${i}-${step.label}`}
          state={state}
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
  pickRequest?: number;
  onClose: () => void;
};

export function ShuntingEditor(props: EditorProps) {
  const { ctx, loco, initial, pickRequest, onClose } = props;
  const [draft, setDraft] = useState(initial);
  const apply = () => {
    ctx.command({ type: 'planShunting', locomotiveId: loco, steps: draft });
    onClose();
  };
  return (
    <div className="shunting-editor">
      {!draft.length && <DispatchButtons {...props} />}
      <DraftList state={ctx.state} draft={draft} onDraft={setDraft} />
      <PickToggle
        ctx={ctx}
        loco={loco}
        draft={draft}
        request={pickRequest}
        onPicked={setDraft}
      />
      <ShuntingHelp ctx={ctx} />
      <DetachStep
        state={ctx.state}
        loco={loco}
        draft={draft}
        onDraft={setDraft}
      />
      <EditorButtons ready={!!draft.length} onApply={apply} onClose={onClose} />
    </div>
  );
}

function DispatchButtons({ ctx, loco, onClose }: EditorProps) {
  const plan = (goal: 'deliver' | 'form') => {
    ctx.command({ type: 'dispatchShunting', locomotiveId: loco, goal });
    onClose();
  };
  return (
    <div className="button-row" aria-label="Automatisch planen">
      <button
        type="button"
        className="secondary compact"
        onClick={() => plan('deliver')}
      >
        Zustellung planen
      </button>
      {formationTracks(ctx.state).length > 0 && (
        <button
          type="button"
          className="secondary compact"
          onClick={() => plan('form')}
        >
          Zug bilden
        </button>
      )}
    </div>
  );
}

function EditorButtons({
  ready,
  onApply,
  onClose,
}: {
  ready: boolean;
  onApply: () => void;
  onClose: () => void;
}) {
  return (
    <div className="button-row">
      <button
        type="button"
        className="primary compact"
        data-guide="shunting-apply"
        disabled={!ready}
        onClick={onApply}
      >
        Auftrag übernehmen
      </button>
      <button type="button" className="secondary compact" onClick={onClose}>
        Verwerfen
      </button>
    </div>
  );
}
