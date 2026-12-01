import { ReleaseRoute } from './RouteOperations';
import type {
  Command,
  Consist,
  FreightTraffic,
  GameState,
} from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import type { MapControls } from '../rendering/WorldView';
import { FreightSchedule, FreightStatus } from './freight/FreightSchedule';
import { IncomingWagons, ReadyTrainCandidates } from './freight/FreightWagons';

type CommandFn = (c: Command) => void;
type PanelProps = {
  state: GameState;
  command: CommandFn;
  controls: { current: MapControls | null };
};

type DriverProps = { state: GameState; driver: Consist; command: CommandFn };

function NextDestination({ state, driver, command }: DriverProps) {
  return (
    <>
      <p>Nächstes Fahrziel: {state.network.edges[driver.plan!.edgeId].name}</p>
      <button
        className="primary full"
        aria-label={`Fahrstraße für ${driver.id} festlegen`}
        onClick={() => command({ type: 'setRoute', consistId: driver.id })}
      >
        Fahrstraße festlegen
      </button>
    </>
  );
}

function DriverRoute({ state, driver, command }: DriverProps) {
  const route = state.reservations.find((r) => r.consistId === driver.id);
  return (
    <section className="manual-driver-route">
      {driver.plan && !driver.journey && (
        <NextDestination state={state} driver={driver} command={command} />
      )}
      {route && (
        <ReleaseRoute
          autoStart={!!driver?.journey}
          route={route}
          command={command}
        />
      )}
    </section>
  );
}

function ShowG8Button({
  state,
  driver,
  controls,
}: Omit<PanelProps, 'command'> & { driver: Consist | undefined }) {
  return (
    <button
      className="secondary full"
      disabled={!!driver?.offstage}
      onClick={() => {
        const p = vehiclePoses(state).find((p) => p.id === 'g8-01')!;
        controls.current?.focus(p);
      }}
    >
      {driver?.offstage ? 'G 8.1 außerhalb · Lindenau' : 'G 8.1 anzeigen'}
    </button>
  );
}

function FreightComplete() {
  return (
    <p className="panel-description">
      Der gemeldete Wagenzug ist mit der G 8.1 nach Lindenau abgefahren. Die
      nächste Übergabe bringt neue Wagenaufträge. Alle Fahrzeugidentitäten
      bleiben erhalten.
    </p>
  );
}

function ActiveFreight({
  state,
  command,
  controls,
  f,
}: PanelProps & { f: FreightTraffic }) {
  const driver = state.consists.find((c) => c.id === f.consistId);
  return (
    <>
      <FreightSchedule state={state} f={f} command={command} />
      <FreightStatus f={f} />
      {state.interlockingMode === 'manual' && driver && (
        <DriverRoute state={state} driver={driver} command={command} />
      )}
      <ShowG8Button state={state} driver={driver} controls={controls} />
      <p className="subtle">
        Die G 8.1 wartet bei belegten oder festgelegten Fahrwegen und bei
        Haltanforderungen. Zum Rangieren bleiben ihre Hauptsignale auf Hp 0.
      </p>
      <IncomingWagons state={state} f={f} />
      {f.phase === 'waiting' && (
        <ReadyTrainCandidates state={state} command={command} />
      )}
      {f.phase === 'complete' && <FreightComplete />}
    </>
  );
}

function RequestFreight({ command }: { command: CommandFn }) {
  return (
    <>
      <button
        className="primary full"
        onClick={() => command({ type: 'requestFreight' })}
      >
        Übergabezug G 8.1 anfordern
      </button>
      <p className="subtle">
        Übergabe III freihalten. Zum Umsetzen braucht die G 8.1 die Westzufahrt
        und Gleis 1. Die T3 kann währenddessen im Lokschuppen warten.
        Wagenaufträge findest du unter „Aufträge“.
      </p>
    </>
  );
}

function FreightIntro({ manual }: { manual: boolean }) {
  return (
    <>
      <span className="type-pill">STRECKENDIENST · LINDENAU</span>
      <h2>Übergabe mit G 8.1</h2>
      <p className="panel-description">
        Die G 8.1 bringt sechs Leerwagen auf Übergabe III. Deine T3 verteilt die
        Wagen und stellt den Abholzug zusammen. Danach übernimmt die G 8.1
        wieder den Streckendienst.
      </p>
      <p className="subtle">
        {manual
          ? 'Manuelles Stellwerk: Die G8.1 fordert Fahrwege an. Du stellst Weichen und Signalhebel. Der Lokführer fährt auf gesichertem Weg selbstständig weiter.'
          : 'Automatisches Stellwerk: Benötigte Weichen und Fahrstraßen werden automatisch bedient. Haltanforderungen bleiben wirksam.'}
      </p>
    </>
  );
}

export function FreightPanel({ state, command, controls }: PanelProps) {
  const f = state.freight;
  return (
    <div className="panel-content freight-panel">
      <FreightIntro manual={state.interlockingMode === 'manual'} />
      {!f ? (
        <RequestFreight command={command} />
      ) : (
        <ActiveFreight {...{ state, command, controls, f }} />
      )}
    </div>
  );
}
