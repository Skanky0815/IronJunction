import { useState } from 'react';
import { navigationFor } from './navigation';
import type { AppCtx } from './derive';
import { openTransfer } from '../transfers/open-transfer';
import { TrainLog } from '../timetable/TrainLog';
import { DistrictTimetable } from '../timetable/DistrictTimetable';
import { Tabs } from '../common/Tabs';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  const [network, setNetwork] = useState(false);
  const { timetable } = navigationFor(ctx.state);
  if (!timetable) return null;
  const d = ctx.state.district;
  return (
    <>
      {d && (
        <Tabs
          label="Fahrplanansicht"
          items={[
            ['local', 'Zugmeldebuch'],
            ['network', 'Zugläufe im Netz'],
          ]}
          value={network ? 'network' : 'local'}
          onChange={(key) => setNetwork(key === 'network')}
        />
      )}
      {network && d ? (
        <DistrictTimetable district={d} />
      ) : (
        <TrainLog
          state={ctx.state}
          command={ctx.command}
          openDraft={(id) => openTransfer(ctx, id)}
        />
      )}
    </>
  );
}
