import type { Command, FreightTraffic, GameState } from '../../shared/types';
import { freightLabels } from '../../simulation/freight';
import { trainLabel } from '../../simulation/train-numbers';
import { serviceTrain } from '../../simulation/train-services';
import { AssignedLocomotive } from '../timetable/LocomotiveChoice';
import { useDebug } from '../common/debug';
import { clockMinutes } from '../app/derive';

type CommandFn = (c: Command) => void;

function FreightInterval({
  f,
  command,
}: {
  f: FreightTraffic;
  command: CommandFn;
}) {
  return (
    <label>
      Takt{' '}
      <select
        aria-label="Übergabetakt"
        value={f.interval}
        onChange={(e) =>
          command({
            type: 'freightSchedule',
            enabled: f.enabled,
            interval: Number(e.target.value),
          })
        }
      >
        {[300, 600, 900, 1800, 3600].map((value) => (
          <option key={value} value={value}>
            {value / 60} Betriebsminuten
          </option>
        ))}
      </select>
    </label>
  );
}

function FreightEnabled({
  f,
  command,
}: {
  f: FreightTraffic;
  command: CommandFn;
}) {
  return (
    <label>
      <input
        type="checkbox"
        checked={f.enabled}
        onChange={(e) =>
          command({
            type: 'freightSchedule',
            enabled: e.target.checked,
            interval: f.interval,
          })
        }
      />{' '}
      Wiederkehrende Übergaben
    </label>
  );
}

export function FreightSchedule({
  state,
  f,
  command,
}: {
  state: GameState;
  f: FreightTraffic;
  command: CommandFn;
}) {
  const debug = useDebug();
  return (
    <section className="traffic-schedule">
      <AssignedLocomotive state={state} command={command} service="freight" />
      {debug && <FreightEnabled f={f} command={command} />}
      {debug && <FreightInterval f={f} command={command} />}
      <p>
        Übergabe {f.visit} · {f.history.length} abgeholt
        {f.enabled && (
          <>
            <br />
            Nächste Übergabe {clockMinutes(f.nextDue)} Uhr
          </>
        )}
      </p>
    </section>
  );
}

export function FreightStatus({
  state,
  f,
}: {
  state: GameState;
  f: FreightTraffic;
}) {
  const train = trainLabel(serviceTrain(state, 'freight'));
  return (
    <div className="order-status" role="status">
      <span>
        <b>
          {train && `${train} · `}
          {freightLabels[f.phase]}
        </b>
        <small>
          {f.waitReason ||
            'Fahrweg gesichert; Stellwerksbedienung siehe Auswahl oben.'}
        </small>
      </span>
    </div>
  );
}
