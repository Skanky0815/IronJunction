import { isDistributor } from '../../levels/regions';
import { TransferBook } from '../timetable/TransferBook';
import { runFeatures } from '../../simulation/operating-runs';
import { useState } from 'react';
import { navigationFor } from './navigation';
import type { AppCtx } from './derive';
import { openTransfer } from '../transfers/open-transfer';
import { TrainLog } from '../timetable/TrainLog';
import { DistrictTimetable } from '../timetable/DistrictTimetable';
import { Tabs } from '../common/Tabs';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  const [tab, setTab] = useState('local');
  const book = isDistributor(ctx.state) || !!ctx.state.region?.dispatch;
  if (!navigationFor(ctx.state).timetable) return null;
  const showNetwork = hasNetwork(ctx);
  return (
    <>
      {showNetwork && (
        <Tabs
          label="Fahrplanansicht"
          items={[
            ['local', 'Zugmeldebuch'],
            ['network', 'Zugläufe im Netz'],
            ...(book ? [['book', 'Übergabebuch'] as const] : []),
          ]}
          value={tab}
          onChange={setTab}
        />
      )}
      {tab === 'book' && book ? (
        <TransferBook ctx={ctx} />
      ) : tab === 'network' && showNetwork ? (
        <DistrictTimetable state={ctx.state} />
      ) : (
        <LocalLog ctx={ctx} />
      )}
    </>
  );
}

function hasNetwork({ state }: AppCtx) {
  return !!state.levelId && (!!state.region || !runFeatures(state).manual);
}
function LocalLog({ ctx }: { ctx: AppCtx }) {
  return (
    <TrainLog
      state={ctx.state}
      command={ctx.command}
      openDraft={(id) => openTransfer(ctx, id)}
    />
  );
}
