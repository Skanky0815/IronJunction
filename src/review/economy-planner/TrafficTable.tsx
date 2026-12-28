import { commodityName } from '../../shared/commodity-name';
import { tonnes } from '../../ui/ledger/format';
import { LINE_NAMES } from './names';
import type { DirectionLoad, SectionLoad } from './traffic';
import type { Planner } from './use-planner';

function task({ line, flows, collected, distributed }: SectionLoad) {
  if (line.kind === 'main') return `bündelt ${flows} Warenläufe`;
  return `sammelt ${tonnes(collected)}, verteilt ${tonnes(distributed)}`;
}

function Direction(props: {
  load: DirectionLoad;
  name: (id: string) => string;
}) {
  const { load, name } = props;
  const goods = load.goods.map(
    (g) => `${commodityName(g.commodity)} ${tonnes(g.tonnes)}`,
  );
  return (
    <p data-testid={`load-${load.from}-${load.to}`}>
      Nach {name(load.to)}: {tonnes(load.tonnes)}, ≈ {load.wagons} beladen, ≈{' '}
      {load.empties} leer
      {goods.length > 0 && <small>{goods.join(' · ')}</small>}
    </p>
  );
}

export function SectionSummary(props: {
  planner: Planner;
  section: SectionLoad;
}) {
  const { planner, section } = props;
  const { line, directions, flows } = section;
  const name = (id: string) =>
    planner.analysis.network.stations.find((s) => s.id === id)!.name;
  return (
    <section className="traffic-section">
      <h3>
        <button
          className="link"
          onClick={() => planner.select({ kind: 'line', id: line.id })}
        >
          {name(line.a)} – {name(line.b)}
        </button>
        <small>{LINE_NAMES[line.kind]}</small>
      </h3>
      {flows > 0 && <p>{task(section)}</p>}
      {directions.map((load) => (
        <Direction key={load.from} load={load} name={name} />
      ))}
    </section>
  );
}

function StationHeads() {
  return (
    <thead>
      <tr>
        <th>Station</th>
        <th>Eingang</th>
        <th>Ausgang</th>
        <th>örtlich</th>
      </tr>
    </thead>
  );
}

function Stations({ planner }: { planner: Planner }) {
  const shown = planner.stations.filter((s) => planner.inScope(s.station.id));
  return (
    <table>
      <StationHeads />
      <tbody>
        {shown.map((s) => (
          <tr key={s.station.id}>
            <th scope="row">{s.station.name}</th>
            <td>
              {tonnes(s.incoming)}
              <small>≈ {s.wagonsIn} Wg.</small>
            </td>
            <td>
              {tonnes(s.outgoing)}
              <small>≈ {s.wagonsOut} Wg.</small>
            </td>
            <td>{tonnes(s.local)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function TrafficTable({ planner }: { planner: Planner }) {
  const used = planner.scene.sections.filter((s) => s.flows > 0);
  return (
    <>
      <p className="note">
        Schätzung je Tag. Wagen sind je Warenlauf aufgerundet. Leerwagen
        entsprechen dem vollen Rücklauf ohne Rückfracht.
      </p>
      <h2>Stationen</h2>
      <Stations planner={planner} />
      <h2>Strecken</h2>
      {used.map((s) => (
        <SectionSummary key={s.line.id} planner={planner} section={s} />
      ))}
      {!used.length && <p>Kein Güterverkehr auf den Strecken.</p>}
    </>
  );
}
