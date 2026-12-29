import { useState } from 'react';
import { commodityName } from '../../shared/commodity-name';
import { moveSite, removeSite, setPort, updateSite } from './draft';
import { FlowList } from './FlowList';
import { COMMODITIES } from './goods';
import { SPARE_PARTS, siteStatus, type Direction, type Site } from './model';
import { NEED_IDS } from '../../shared/needs';
import { TownChoice } from './TownChoice';
import { STATUS_NAMES } from './names';
import { PortRow } from './PortRow';
import type { Planner } from './use-planner';

const TITLES: Record<Direction, string> = {
  inputs: 'Eingänge',
  outputs: 'Ausgänge',
};

function AddPort(props: {
  planner: Planner;
  site: Site;
  direction: Direction;
}) {
  const { planner, site, direction } = props;
  const ids = [
    ...(direction === 'inputs' ? NEED_IDS : []),
    ...COMMODITIES,
    SPARE_PARTS,
  ].filter((id) => !site[direction].some((p) => p.id === id));
  return (
    <select
      aria-label={`Ware bei ${TITLES[direction]} ergänzen`}
      value=""
      onChange={(e) => {
        const ref = { site: site.id, port: e.target.value };
        planner.update((d) => setPort(d, ref, direction, 5));
      }}
    >
      <option value="">Ware ergänzen …</option>
      {ids.map((id) => (
        <option key={id} value={id}>
          {commodityName(id)}
        </option>
      ))}
    </select>
  );
}

function Ports(props: { planner: Planner; site: Site; direction: Direction }) {
  const { planner, site, direction } = props;
  return (
    <section aria-label={TITLES[direction]}>
      <h3>{TITLES[direction]}</h3>
      {planner.analysis.ports
        .filter((p) => p.site.id === site.id && p.direction === direction)
        .map((p) => (
          <PortRow key={p.port.id} planner={planner} balance={p} />
        ))}
      <AddPort {...props} />
    </section>
  );
}

function SiteName({ planner, site }: { planner: Planner; site: Site }) {
  const [name, setName] = useState(site.name);
  return (
    <label>
      Name
      <input
        value={name}
        maxLength={60}
        onChange={(e) => {
          setName(e.target.value);
          const next = e.target.value.trim();
          if (next)
            planner.update((d) =>
              updateSite(d, site.id, (s) => ({ ...s, name: next })),
            );
        }}
      />
    </label>
  );
}

function SiteHead({ planner, site }: { planner: Planner; site: Site }) {
  const { stations } = planner.analysis.network;
  const lost = !stations.some((s) => s.id === site.station);
  return (
    <>
      <h2>{site.name}</h2>
      <p>{STATUS_NAMES[siteStatus(site)]}</p>
      <SiteName key={site.town} planner={planner} site={site} />
      <label>
        Station
        <select
          value={site.station}
          onChange={(e) => {
            const station = e.target.value;
            planner.update((d) => moveSite(d, site.id, station));
          }}
        >
          {lost && <option value={site.station}>Station fehlt</option>}
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

function OwnWarnings({ planner, id }: { planner: Planner; id: string }) {
  return planner.warnings
    .filter((w) => w.site === id)
    .map((w) => (
      <p key={w.text} className={w.hint ? 'note' : 'is-problem'}>
        {w.text}
      </p>
    ));
}

export function SitePanel({ planner, id }: { planner: Planner; id: string }) {
  const site = planner.draft.sites.find((s) => s.id === id);
  if (!site) return null;
  const flows = planner.analysis.flows.filter((f) =>
    [f.from.id, f.to.id].includes(id),
  );
  return (
    <>
      <SiteHead planner={planner} site={site} />
      <TownChoice planner={planner} site={site} />
      <Ports planner={planner} site={site} direction="inputs" />
      <Ports planner={planner} site={site} direction="outputs" />
      <OwnWarnings planner={planner} id={id} />
      <h3>Warenläufe</h3>
      <FlowList planner={planner} flows={flows} />
      <button
        onClick={() => {
          planner.update((d) => removeSite(d, id));
          planner.select(null);
        }}
      >
        Betrieb entfernen
      </button>
    </>
  );
}
