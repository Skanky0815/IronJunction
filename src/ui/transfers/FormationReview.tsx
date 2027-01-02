import { dutyOfTrain } from '../../simulation/district-duty';
import { BookOpen, Play, Wrench } from 'lucide-react';
import { FormationResult, FormationCost } from './FormationResult';
import { transferReason, routeReason } from '../../simulation/transfer-depart';
import { transferStaged } from '../../simulation/transfer-staging';
import { useState } from 'react';
import type { AppCtx } from '../app/derive';
import type { Consist } from '../../shared/types';
import { transferFormation } from '../../simulation/transfer-formation';
import { stationById } from '../../simulation/neighbour-stock';
import { FormationDetails } from './FormationDetails';
import { LineForecast } from './LineForecast';

type Props = {
  ctx: AppCtx;
  consist: Consist;
  neighbourId: string;
  onClose: () => void;
};

export function FormationReview(props: Props) {
  const { ctx, consist, neighbourId } = props;
  const trip = ctx.state.transfers.trips.find(
    (t) => t.consistId === consist.id,
  );
  const [brakemen, setBrakemen] = useState(
    () => trip?.formation.brakemen ?? [],
  );
  const report = transferFormation(ctx.state, consist, neighbourId, brakemen);
  const confirm = () => {
    confirmReview(props, report);
    props.onClose();
  };
  const correct = () => {
    correctReview(props);
    props.onClose();
  };
  return (
    <ReviewContent
      {...props}
      report={report}
      brakemen={brakemen}
      setBrakemen={setBrakemen}
      confirm={confirm}
      correct={correct}
    />
  );
}

type ContentProps = Props & {
  report: ReturnType<typeof transferFormation>;
  brakemen: string[];
  setBrakemen: (ids: string[]) => void;
  confirm: () => void;
  correct: () => void;
};

function ReviewContent(p: ContentProps) {
  const station = stationById(p.ctx.state.network, p.neighbourId)!;
  const reason = reviewReason(p);
  const busy = !!reason;
  return (
    <fieldset className="transfer-review" aria-label="Zugbildungsprüfung">
      <legend>Zugbildung nach {station.name}</legend>
      <FormationDetails {...p} />
      <FormationResult report={p.report} />
      <LineForecast
        state={p.ctx.state}
        consist={p.consist}
        neighbourId={p.neighbourId}
        inbound={false}
        brakemen={p.report.brakemen}
      />
      {reason && <p role="status">{reason}</p>}
      <div className="transfer-review-footer">
        <FormationCost report={p.report} />
        <ReviewButtons {...p} busy={busy} />
        <button
          className="transfer-handbook-link"
          onClick={() => openFormationHandbook(p.ctx)}
        >
          <BookOpen size={14} /> Zugbildungsregeln im Handbuch
        </button>
      </div>
    </fieldset>
  );
}

function openFormationHandbook(ctx: AppCtx) {
  ctx.ui.panels.setServiceDialog(null);
  ctx.ui.panels.setHandbookSection('zugbildung');
  ctx.ui.panels.setHandbook(true);
}

function ReviewButtons(p: ContentProps & { busy: boolean }) {
  const train = dutyOfTrain(p.ctx.state, p.consist) ? 'Dg' : 'Übergabe';
  const action =
    p.ctx.state.interlockingMode === 'manual' ? 'anmelden' : 'starten';
  return (
    <div className="button-row transfer-review-buttons">
      <button className="secondary" onClick={p.correct}>
        <Wrench size={14} /> Zug korrigieren
      </button>
      <button className="secondary" onClick={p.onClose}>
        Abbrechen
      </button>
      <button className="primary" disabled={p.busy} onClick={p.confirm}>
        <Play size={14} />
        {p.report.fine
          ? `${train} trotz Verstößen ${action} (−${p.report.fine + p.report.crewCost} M)`
          : p.report.crewCost
            ? `${train} ${action} (−${p.report.crewCost} M)`
            : `${train} ${action}`}
      </button>
    </div>
  );
}

function confirmReview(p: Props, report: ReturnType<typeof transferFormation>) {
  const trip = p.ctx.state.transfers.trips.find(
    (t) => t.consistId === p.consist.id,
  );
  const formation = {
    key: report.key,
    brakemen: report.brakemen,
    acceptViolations: report.fine > 0,
  };
  p.ctx.command(
    trip
      ? {
          type: 'confirmTransferFormation',
          locomotiveId: trip.locomotiveId,
          formation,
        }
      : {
          type: 'departTransfer',
          consistId: p.consist.id,
          neighbourId: p.neighbourId,
          formation,
        },
  );
}
function correctReview(p: Props) {
  const trip = p.ctx.state.transfers.trips.find(
    (t) => t.consistId === p.consist.id,
  );
  if (trip)
    p.ctx.command({ type: 'cancelTransfer', locomotiveId: trip.locomotiveId });
  p.ctx.ui.panels.setServiceDialog(null);
  p.ctx.ui.select({
    kind: 'vehicle',
    id: p.consist.vehicleIds.find(
      (id) => p.ctx.state.vehicles[id].kind === 'locomotive',
    )!,
  });
}

function reviewReason(p: Props) {
  const trip = p.ctx.state.transfers.trips.find(
    (t) => t.consistId === p.consist.id,
  );
  if (trip)
    return p.consist.speed !== 0 ||
      p.consist.journey ||
      p.consist.target !== null
      ? 'Zuerst vollständig anhalten.'
      : null;
  if (!transferStaged(p.ctx.state, p.consist))
    return 'Den Zug auf einem Übergabegleis anhalten und auf Rangierfahrt stellen.';
  return (
    routeReason(p.ctx.state, p.consist, p.neighbourId) ??
    transferReason(p.ctx.state, p.consist, p.neighbourId)
  );
}
