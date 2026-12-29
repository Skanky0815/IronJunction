import { useChangeSound } from '../sound/useSounds';
import { useState } from 'react';
import type { WagonNeed } from '../../shared/types';
import { WagonNeedFields } from './WagonNeedFields';
import { clock } from '../../simulation/special-trains';
import {
  DAY,
  dayOf,
  SERVICE_END,
  SERVICE_START,
  timeOfDay,
} from '../../simulation/service-day';
import {
  transferDraft,
  validTransferDraft,
} from '../../simulation/transfer-drafts';
import type { AppCtx } from '../app/derive';

type Props = { ctx: AppCtx; locomotiveId: string; neighbourId: string };

function seconds(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 3600 + minutes * 60;
}

function defaultTime(now: number) {
  return clock(
    Math.min(SERVICE_END - 60, Math.max(SERVICE_START, timeOfDay(now))),
  );
}

function useDraftForm({ ctx, locomotiveId, neighbourId }: Props) {
  const saved = transferDraft(ctx.state, locomotiveId);
  const [departure, setDeparture] = useState(
    saved ? clock(saved.departure) : defaultTime(ctx.state.time),
  );
  const [returnTime, setReturnTime] = useState(
    saved?.returnDeparture != null ? clock(saved.returnDeparture) : '',
  );
  const [need, setNeed] = useState<WagonNeed | undefined>(saved?.need);
  const today = dayOf(ctx.state.time) * DAY;
  const draft = {
    locomotiveId,
    neighbourId,
    departure: today + seconds(departure),
    returnDeparture: returnTime ? today + seconds(returnTime) : null,
    ...(returnTime && need ? { need } : {}),
  };
  return {
    saved,
    departure,
    setDeparture,
    returnTime,
    setReturnTime,
    need,
    setNeed,
    draft,
  };
}

function DraftButtons({
  ctx,
  form,
}: Pick<Props, 'ctx'> & { form: ReturnType<typeof useDraftForm> }) {
  const { draft, saved } = form;
  const discard = () =>
    ctx.command({
      type: 'discardTransferDraft',
      locomotiveId: draft.locomotiveId,
    });
  return (
    <>
      <button
        type="button"
        className="secondary"
        disabled={!validTransferDraft(ctx.state, draft)}
        onClick={() => ctx.command({ type: 'saveTransferDraft', draft })}
      >
        Entwurf speichern
      </button>
      {saved && (
        <button type="button" className="secondary" onClick={discard}>
          Entwurf löschen
        </button>
      )}
    </>
  );
}

function ClockField({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}) {
  return (
    <label className="transfer-form-field">
      <span>{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}

export function TransferDraftForm(p: Props) {
  const form = useDraftForm(p);
  useChangeSound(
    JSON.stringify(form.saved),
    'pen',
    !!form.saved,
    p.locomotiveId,
  );
  return (
    <fieldset className="transfer-plan">
      <legend>Einmalige Fahrt planen</legend>
      <div className="transfer-plan-times">
        <ClockField
          label="Sollabfahrt"
          value={form.departure}
          change={form.setDeparture}
        />
        <ClockField
          label="Sollabfahrt zurück"
          value={form.returnTime}
          change={form.setReturnTime}
        />
      </div>
      {form.returnTime && <DraftWagonNeed props={p} form={form} />}
      <div className="button-row">
        <DraftButtons ctx={p.ctx} form={form} />
      </div>
    </fieldset>
  );
}

function DraftWagonNeed({
  props,
  form,
}: {
  props: Props;
  form: ReturnType<typeof useDraftForm>;
}) {
  return (
    <fieldset className="transfer-plan-need">
      <legend>Wagenbedarf für die Rückfahrt</legend>
      <WagonNeedFields
        ctx={props.ctx}
        neighbourId={props.neighbourId}
        value={form.need}
        change={form.setNeed}
      />
    </fieldset>
  );
}
