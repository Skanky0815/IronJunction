import type { Commodity } from '../../shared/types';
import type { Analysis, FlowResult } from './analysis';
import { isNeed, NEED_IDS, type GoodsId, type Need } from '../../shared/needs';
import { rounded, type Line, type StationNode } from './model';

export type GoodsLoad = {
  commodity: Commodity;
  tonnes: number;
  wagons: number;
};
export type DirectionLoad = {
  from: string;
  to: string;
  goods: GoodsLoad[];
  tonnes: number;
  wagons: number;
  empties: number;
};
export type SectionLoad = {
  line: Line;
  directions: DirectionLoad[];
  flows: number;
  collected: number;
  distributed: number;
};
export type StationLoad = {
  station: StationNode;
  incoming: number;
  outgoing: number;
  local: number;
  wagonsIn: number;
  wagonsOut: number;
};

const sum = (values: number[]) => rounded(values.reduce((a, b) => a + b, 0));
const active = (flows: FlowResult[]) => flows.filter((f) => f.assigned > 0);

function passes(f: FlowResult, line: string, from: string) {
  return !!f.route?.some((s) => s.line === line && s.from === from);
}

function goodsOf(flows: FlowResult[]): GoodsLoad[] {
  return [...new Set(flows.map((f) => f.commodity))].map((commodity) => {
    const own = flows.filter((f) => f.commodity === commodity);
    return {
      commodity,
      tonnes: sum(own.map((f) => f.assigned)),
      wagons: sum(own.map((f) => f.wagons)),
    };
  });
}

function direction(
  flows: FlowResult[],
  line: Line,
  from: string,
  to: string,
): DirectionLoad {
  const loaded = flows.filter((f) => passes(f, line.id, from));
  const returning = flows.filter((f) => passes(f, line.id, to));
  return {
    from,
    to,
    goods: goodsOf(loaded),
    tonnes: sum(loaded.map((f) => f.assigned)),
    wagons: sum(loaded.map((f) => f.wagons)),
    empties: sum(returning.map((f) => f.wagons)),
  };
}

export function sectionLoads(analysis: Analysis): SectionLoad[] {
  const flows = active(analysis.flows).filter((f) => !f.local);
  return analysis.network.lines.map((line) => {
    const own = flows.filter((f) => f.route?.some((s) => s.line === line.id));
    const at = (index: number) =>
      sum(
        own
          .filter((f) => f.route?.at(index)?.line === line.id)
          .map((f) => f.assigned),
      );
    return {
      line,
      directions: [
        direction(own, line, line.a, line.b),
        direction(own, line, line.b, line.a),
      ],
      flows: own.length,
      collected: at(0),
      distributed: at(-1),
    };
  });
}

export function stationLoads(analysis: Analysis): StationLoad[] {
  const flows = active(analysis.flows);
  const rail = flows.filter((f) => !f.local);
  return analysis.network.stations.map((station) => {
    const arriving = rail.filter((f) => f.to.station === station.id);
    const leaving = rail.filter((f) => f.from.station === station.id);
    const local = flows.filter((f) => f.local && f.to.station === station.id);
    return {
      station,
      incoming: sum(arriving.map((f) => f.assigned)),
      outgoing: sum(leaving.map((f) => f.assigned)),
      local: sum(local.map((f) => f.assigned)),
      wagonsIn: sum(arriving.map((f) => f.wagons)),
      wagonsOut: sum(leaving.map((f) => f.wagons)),
    };
  });
}

export type GoodsBalance = {
  commodity: GoodsId;
  supply: number;
  demand: number;
  assigned: number;
  uncovered: number;
  surplus: number;
};

function needBalance(need: Need, analysis: Analysis): GoodsBalance {
  const own = analysis.ports.filter((p) => p.port.id === need);
  return {
    commodity: need,
    supply: 0,
    demand: sum(own.map((p) => p.port.amount)),
    assigned: sum(own.map((p) => p.assigned)),
    uncovered: sum(own.map((p) => p.open)),
    surplus: 0,
  };
}

function goodsBalance(commodity: Commodity, analysis: Analysis): GoodsBalance {
  const own = analysis.ports.filter(
    (p) => p.port.commodity === commodity && !isNeed(p.port.id),
  );
  const side = (direction: 'inputs' | 'outputs') =>
    own.filter((p) => p.direction === direction);
  const towns = analysis.flows.filter(
    (f) => f.commodity === commodity && isNeed(f.flow.to.port),
  );
  return {
    commodity,
    supply: sum(side('outputs').map((p) => p.port.amount)),
    demand: sum([
      ...side('inputs').map((p) => p.port.amount),
      ...towns.map((f) => f.assigned),
    ]),
    assigned: sum(side('outputs').map((p) => p.assigned)),
    uncovered: sum(side('inputs').map((p) => p.open)),
    surplus: sum(side('outputs').map((p) => p.open)),
  };
}

export function goodsBalances(analysis: Analysis): GoodsBalance[] {
  const used = new Set(analysis.ports.map((p) => p.port.id));
  const goods = new Set(
    analysis.ports
      .filter((p) => !isNeed(p.port.id))
      .map((p) => p.port.commodity),
  );
  return [
    ...NEED_IDS.filter((n) => used.has(n)).map((n) => needBalance(n, analysis)),
    ...[...goods].map((c) => goodsBalance(c, analysis)),
  ];
}
