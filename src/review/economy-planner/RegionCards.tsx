import type { HTMLAttributes } from 'react';
import { railways } from '../../shared/railways';
import { commodityName } from '../../shared/commodity-name';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { RailwayEmblem } from '../../ui/common/RailwayEmblem';
import { tonnes } from '../../ui/ledger/format';
import { CARD_WIDTH } from './map-geometry';
import type { Region } from './model';
import { regionExports, type SceneNode } from './regions';
import type { Planner } from './use-planner';

const SHOWN_GOODS = 3;
export const REGION_ROWS = SHOWN_GOODS + 3;
export const BORDER_ROWS = 1;

type Props = {
  planner: Planner;
  node: SceneNode;
  height: number;
  target: boolean;
};

function Badge({ planner, hub }: { planner: Planner; hub: string }) {
  const railway = planner.draft.administrations[hub];
  return railway ? (
    <span title={railways[railway]}>
      <RailwayEmblem region={railway} />
    </span>
  ) : null;
}

function Exports({ planner, region }: { planner: Planner; region: Region }) {
  const goods = regionExports(planner.analysis, region).slice(0, SHOWN_GOODS);
  return goods.map((g) => (
    <p key={g.commodity} className="region-goods">
      <CommodityIcon id={g.commodity} size={15} preview />
      {commodityName(g.commodity)}
      <span>{tonnes(g.tonnes)}</span>
    </p>
  ));
}

function frame({ node, height, target, planner }: Props) {
  return {
    'data-station': node.id,
    'data-railway': planner.draft.administrations[node.id],
    className: `station-card is-region ${target ? 'is-target' : ''}`,
    style: {
      left: node.x - CARD_WIDTH / 2,
      top: node.y - height / 2,
      width: CARD_WIDTH,
      height,
    },
  };
}

export function RegionCard(
  props: Props & { region: Region; grip: HTMLAttributes<HTMLElement> },
) {
  const { planner, node, region, grip } = props;
  const { stations } = region;
  const count = stations.length;
  return (
    <section {...frame(props)} aria-label={node.name}>
      <div
        className="station-head"
        title="Klicken zum Öffnen, ziehen zum Verschieben"
        {...grip}
      >
        <Badge planner={planner} hub={node.id} />
        <strong>{node.name}</strong>
      </div>
      <button
        className="region-open"
        aria-label={`Netz von ${node.name} öffnen`}
        onClick={() => planner.openRegion(region.hub)}
      >
        <span>
          {count} {count === 1 ? 'Ort' : 'Orte'}, liefert:
        </span>
        <Exports planner={planner} region={region} />
        <b>Netz öffnen →</b>
      </button>
    </section>
  );
}

export function BorderCard(props: Props) {
  const { planner, node } = props;
  const { region } = node;
  return (
    <section
      {...frame(props)}
      className="station-card is-border"
      aria-label={`Anschluss ${node.name}`}
    >
      <div className="station-head">
        <Badge planner={planner} hub={node.id} />
        <strong>{node.name}</strong>
      </div>
      <button
        className="region-open"
        aria-label={`Netz von ${node.name} öffnen`}
        disabled={!region}
        onClick={() => region && planner.openRegion(region.hub)}
      >
        <span>Anschluss</span>
      </button>
    </section>
  );
}
