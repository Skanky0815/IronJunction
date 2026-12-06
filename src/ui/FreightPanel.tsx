import { FreightBrakes } from './freight/FreightBrakes';
import { ReleaseRoute } from './RouteOperations';
import type {
  Command,
  Consist,
  FreightTraffic,
  GameState,
} from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import {
  serviceLines,
  serviceLocomotiveShort,
} from '../simulation/train-services';
import { useState } from 'react';
import { locomotiveShort } from '../simulation/locomotive-classes';
import { LocomotiveSelect } from './timetable/LocomotiveChoice';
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

function ShowLocomotiveButton({
  state,
  driver,
  controls,
}: Omit<PanelProps, 'command'> & { driver: Consist | undefined }) {
  return (
    <button
      className="secondary full"
      disabled={!!driver?.offstage}
      onClick={() => {
        const p = vehiclePoses(state).find(
          (p) => p.id === state.freight?.locomotiveId,
        );
        if (p) controls.current?.focus(p);
      }}
    >
      {driver?.offstage
        ? `${serviceLocomotiveShort(state, 'freight')} außerhalb · Lindenau`
        : `${serviceLocomotiveShort(state, 'freight')} anzeigen`}
    </button>
  );
}

function FreightComplete({
  state,
  f,
  command,
}: Pick<PanelProps, 'state' | 'command'> & { f: FreightTraffic }) {
  const wait = Math.ceil(Math.max(0, f.availableAt - state.time) / 60);
  return (
    <>
      <p className="panel-description">
        Der Wagenzug ist nach Lindenau abgefahren; die Ladung ist dort verbucht.
        Fordere die nächste Übergabe an, wenn du Wagen brauchst oder beladene
        Wagen abholen lassen willst.
      </p>
      <button
        className="primary full"
        disabled={wait > 0}
        onClick={() => command({ type: 'requestFreight' })}
      >
        {wait > 0
          ? `Lok wird in Lindenau vorbereitet · ${wait} min`
          : 'Nächste Übergabe anfordern'}
      </button>
    </>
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
      <FreightStatus state={state} f={f} />
      <FreightBrakes state={state} />
      {state.interlockingMode === 'manual' && driver && (
        <DriverRoute state={state} driver={driver} command={command} />
      )}
      <ShowLocomotiveButton state={state} driver={driver} controls={controls} />
      <p className="subtle">
        Die Übergabelok wartet bei belegten oder festgelegten Fahrwegen und bei
        Haltanforderungen. Zum Rangieren bleiben ihre Hauptsignale auf Hp 0.
      </p>
      <IncomingWagons state={state} f={f} />
      {f.phase === 'waiting' && (
        <ReadyTrainCandidates state={state} command={command} />
      )}
      {f.phase === 'complete' && (
        <FreightComplete state={state} f={f} command={command} />
      )}
    </>
  );
}

function RequestFreight({ command }: Pick<PanelProps, 'command'>) {
  const [model, setModel] = useState(serviceLines.freight.locomotive.model);
  const loco = locomotiveShort({ model });
  return (
    <>
      <section className="traffic-schedule">
        <LocomotiveSelect service="freight" value={model} onChange={setModel} />
      </section>
      <button
        className="primary full"
        onClick={() =>
          command({ type: 'requestFreight', locomotiveModel: model })
        }
      >
        Übergabezug {loco} anfordern
      </button>
      <p className="subtle">
        Für die Einfahrt ein geeignetes Bahnhofsgleis freihalten, zum Umfahren
        des Pw zwei weitere Gleise und beide Bahnhofsköpfe. Die T3 kann
        währenddessen im Lokschuppen warten. Wagenaufträge findest du unter
        „Aufträge“.
      </p>
    </>
  );
}

function FreightIntro({ state }: { state: GameState }) {
  const loco = serviceLocomotiveShort(state, 'freight');
  const manual = state.interlockingMode === 'manual';
  return (
    <>
      <span className="type-pill">STRECKENDIENST · LINDENAU</span>
      <h2>Übergabe mit {loco}</h2>
      <p className="panel-description">
        Die Übergabe bringt auf Anforderung die für offene Transporte benötigten
        Wagen sowie gekaufte Fahrzeuge. Die Bremsprüfung bestimmt geeignete
        Bremsvarianten. Deine T3 verteilt die Wagen und stellt den Abholzug
        zusammen. Hinfahrt und Rückfahrt laufen als eigene Züge mit gerader bzw.
        ungerader Nummer.
      </p>
      <p className="subtle">
        {manual
          ? 'Manuelles Stellwerk: Die Übergabelok fordert Fahrwege an. Du stellst Weichen und Signalhebel. Der Lokführer fährt auf gesichertem Weg selbstständig weiter.'
          : 'Automatisches Stellwerk: Benötigte Weichen und Fahrstraßen werden automatisch bedient. Haltanforderungen bleiben wirksam.'}
      </p>
    </>
  );
}

export function FreightPanel({ state, command, controls }: PanelProps) {
  const f = state.freight;
  return (
    <div className="panel-content freight-panel">
      <FreightIntro state={state} />
      {!f ? (
        <RequestFreight command={command} />
      ) : (
        <ActiveFreight {...{ state, command, controls, f }} />
      )}
    </div>
  );
}
