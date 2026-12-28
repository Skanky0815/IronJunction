import type { HTMLAttributes } from 'react';
import { RailwayEmblem } from '../../ui/common/RailwayEmblem';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import { CARD_WIDTH } from './map-geometry';
import { hasLevel } from './portals';
import { ProblemMark } from './ProblemMark';
import { siteStatus, type Site } from './model';
import { STATION_NAMES, STATUS_NAMES } from './names';
import type { StationLoad } from './traffic';
import type { StartDrag } from './use-drag';
import type { Planner } from './use-planner';

type Props = {
  planner: Planner;
  load: StationLoad;
  start: StartDrag;
  target: string | null;
  height: number;
  grip: HTMLAttributes<HTMLElement>;
};

function SiteChip(props: { planner: Planner; site: Site; start: StartDrag }) {
  const { planner, site, start } = props;
  const { selection, select, warnings } = planner;
  const status = siteStatus(site);
  const problems = warnings.filter((w) => w.site === site.id && !w.hint);
  return (
    <button
      className={`site-chip is-${status}`}
      data-site={site.id}
      aria-pressed={selection?.kind === 'site' && selection.id === site.id}
      title={`${site.name} · ${STATUS_NAMES[status]}`}
      onPointerDown={start({ kind: 'site', id: site.id, name: site.name })}
      onClick={() => select({ kind: 'site', id: site.id })}
    >
      <CommodityIcon id={site.icon} size={15} preview />
      <span>{site.name}</span>
      {problems.length > 0 && <ProblemMark problems={problems} />}
    </button>
  );
}

function Head({ planner, load, grip }: Props) {
  const { station } = load;
  const { selection, select } = planner;
  const free = planner.analysis.network.portals.filter(
    (p) => p.station === station.id && !p.line,
  ).length;
  return (
    <button
      title={hasLevel(station.id) ? `${free} freie Portale` : undefined}
      className="station-head"
      aria-pressed={
        selection?.kind === 'station' && selection.id === station.id
      }
      onClick={() => select({ kind: 'station', id: station.id })}
      {...grip}
    >
      {station.administration && (
        <RailwayEmblem region={station.administration} />
      )}
      <strong>{station.name}</strong>
      {!planner.draft.standalone && (
        <small>{free ? `${free} frei` : STATION_NAMES[station.kind]}</small>
      )}
    </button>
  );
}

export function StationCard(props: Props) {
  const { planner, load, start, target, height } = props;
  const { station } = load;
  const sites = planner.draft.sites.filter((s) => s.station === station.id);
  return (
    <section
      className={`station-card is-${station.kind} ${target === station.id ? 'is-target' : ''}`}
      data-station={station.id}
      data-railway={station.administration ?? undefined}
      aria-label={station.name}
      style={{
        left: station.x - CARD_WIDTH / 2,
        top: station.y - height / 2,
        width: CARD_WIDTH,
        height,
      }}
    >
      <Head {...props} />
      {sites.map((site) => (
        <SiteChip key={site.id} planner={planner} site={site} start={start} />
      ))}
      {load.local > 0 && (
        <p className="local-goods">örtlich {tonnes(load.local)}/Tag</p>
      )}
      {!sites.length && <p className="local-goods">kein Betrieb</p>}
    </section>
  );
}
