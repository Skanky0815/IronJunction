import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { clockMinutes } from '../../../ui/app/derive';
import { GoodsLabel } from '../../../ui/common/WagonGoods';
import { AlbrechtQuote } from '../AlbrechtQuote';
import { RailMap } from './RailMap';
import { Controls, useClock, type Clock } from './Clock';
import { StationDetail, TrainDetail } from './Detail';
import {
  arrival,
  departure,
  journeys,
  playable,
  region,
  type Plan,
  type Run,
} from './plan';
import { tonnes } from './production';
export { previewPlan } from './plan';

export type BoardProps = { plan: Plan; visible: boolean };

function useSelection(clock: Clock) {
  const [station, pick] = useState(region.distribution.hub);
  const [selected, select] = useState<Run>();
  const [example, story] = useState(false);
  const clear = () => {
    if (example) clock.seek(clock.time);
    story(false);
    select(undefined);
  };
  const choose = (id: string) => {
    clear();
    pick(id);
  };
  const show = (run: Run, at: number) => {
    clear();
    select(run);
    clock.seek(at);
  };
  const train = (id: string) => {
    if (id === 'timber') return clock.seek(arrival(clock.plan.mill.run));
    const run = clock.plan.runs.find((r) => r.id === id);
    if (run) show(run, clock.time);
  };
  const begin = () => {
    choose('falkenried');
    story(true);
    clock.seek(clock.plan.mill.shortage);
  };
  return { station, choose, selected, example, clear, show, train, begin };
}

type Focus = ReturnType<typeof useSelection>;
type PanelProps = { clock: Clock; focus: Focus };

type Timber = Plan['mill'];

function Inventory({ mill, done }: { mill: Timber; done: boolean }) {
  const { before, after } = mill;
  return (
    <dl>
      <div>
        <dt>
          <GoodsLabel id="Schnittholz" /> ohne Nachschub
        </dt>
        <dd>{tonnes(before)}</dd>
      </div>
      {done && (
        <div>
          <dt>Mit Lieferung</dt>
          <dd>{tonnes(after)}</dd>
        </div>
      )}
    </dl>
  );
}

function MillAction({ clock }: { clock: Clock }) {
  const { run, finish, shortage } = clock.plan.mill;
  const done = clock.time >= finish;
  if (clock.time < departure(run))
    return (
      <button className="region-action" onClick={clock.supply}>
        Rundholz aus Lindenau holen
      </button>
    );
  return (
    <button
      className="region-action"
      onClick={() => clock.seek(done ? shortage : finish)}
    >
      {done
        ? 'Noch einmal vergleichen'
        : 'Zum nächsten Schnitt · ' + clockMinutes(finish)}
    </button>
  );
}

function MillTrip({ clock }: { clock: Clock }) {
  const { run, load, mark, finish, after, before } = clock.plan.mill;
  if (clock.time < departure(run)) return null;
  if (clock.time >= finish)
    return (
      <p>
        Die Säge läuft wieder. Für die nächste Übergabe nach Westhafen liegen{' '}
        {tonnes(after - before)} mehr bereit.
      </p>
    );
  return (
    <p>
      Ein {mark} bringt {tonnes(load)} Rundholz aus Lindenau. Abfahrt um{' '}
      {clockMinutes(departure(run))} Uhr, Ankunft in Falkenried um{' '}
      {clockMinutes(arrival(run))} Uhr.
    </p>
  );
}

function Mill({ clock, focus }: PanelProps) {
  const mill = clock.plan.mill;
  return (
    <>
      <button className="region-back" onClick={focus.clear}>
        <ArrowLeft size={15} /> Zum Fahrplan
      </button>
      <h3>Das Sägewerk</h3>
      <p>
        Angenommen, morgens liegen nur noch {tonnes(mill.input)} Rundholz
        bereit. Um {clockMinutes(mill.shortage)} Uhr ist der letzte Schnitt
        fertig. Ohne Nachschub steht die Säge still.
      </p>
      <Inventory mill={mill} done={clock.time >= mill.finish} />
      <MillTrip clock={clock} />
      <MillAction clock={clock} />
    </>
  );
}

function Details({ clock, focus }: PanelProps) {
  const { time, plan, seek } = clock;
  const { selected, station, example, clear, show } = focus;
  if (example) return <Mill {...{ clock, focus }} />;
  if (selected)
    return <TrainDetail run={selected} time={time} back={clear} seek={seek} />;
  return <StationDetail {...{ plan, time, show }} id={station} />;
}

function MapPanel({ clock, focus }: PanelProps) {
  const { plan, time } = clock;
  const { station, selected, example, choose, train } = focus;
  const runs = example ? [...plan.runs, plan.mill.run] : plan.runs;
  const trains = journeys(runs, time);
  return (
    <div className="region-map">
      {example ? (
        <div className="region-story-clock">
          <time>{clockMinutes(time)}</time>Beispiel · Holzfahrt
        </div>
      ) : (
        <Controls {...clock} />
      )}
      <RailMap
        station={station}
        selected={example ? plan.mill.run : selected}
        pick={choose}
        train={train}
        trains={trains}
      />
    </div>
  );
}

function Guide({ plan, focus }: { plan: Plan; focus: Focus }) {
  const show = () => {
    if (focus.example) focus.clear();
    else focus.begin();
    document
      .getElementById('region-desk')
      ?.scrollIntoView?.({ block: 'start' });
  };
  return (
    <>
      <p className="region-note">
        {Object.keys(region.places).length} Orte · {playable.length} spielbare
        Bahnhöfe · {plan.passengers} Reisezugfahrten am Tag. Die Karte zeigt den
        Fahrplan und die bei Dienstbeginn erwarteten Güterzüge.
      </p>
      <div className="region-story">
        <AlbrechtQuote>
          Die Lok kann warten. Die Säge auch. Aber wer sagt dem Hafen, dass die
          Bretter heute nicht kommen?
        </AlbrechtQuote>
        <button className="region-action" onClick={show}>
          {focus.example
            ? 'Zurück zum Fahrplan'
            : 'Was, wenn das Holz ausbleibt?'}{' '}
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  );
}

export function Board({ plan, visible }: BoardProps) {
  const clock = useClock(plan, visible);
  const focus = useSelection(clock);
  return (
    <>
      <div id="region-desk" className="region-desk">
        <MapPanel {...{ clock, focus }} />
        <div className="region-panel">
          <Details {...{ clock, focus }} />
        </div>
      </div>
      <Guide {...{ plan, focus }} />
    </>
  );
}
