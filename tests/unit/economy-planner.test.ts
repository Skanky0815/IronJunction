import { describe, expect, it } from 'vitest';
import { analyse } from '../../src/review/economy-planner/analysis';
import { simulateDay } from '../../src/review/economy-planner/day';
import * as edit from '../../src/review/economy-planner/draft';
import {
  exportDraft,
  importDraft,
} from '../../src/review/economy-planner/draft-format';
import {
  loadLibrary,
  saveLibrary,
} from '../../src/review/economy-planner/draft-store';
import {
  chainShortages,
  requestMaximum,
} from '../../src/review/economy-planner/request';
import {
  countriesOf,
  tradesOf,
  trainRhythm,
} from '../../src/review/economy-planner/countries';
import { regionAt, sceneOf } from '../../src/review/economy-planner/regions';
import { lineId } from '../../src/review/economy-planner/model';
import {
  insertNewStop,
  insertStop,
} from '../../src/review/economy-planner/insert';
import { hasOldStates } from '../../src/review/economy-planner/new-states';
import { statesDraft } from '../../src/review/economy-planner/states-draft';
import { wagonFor, wagonPace } from '../../src/review/economy-planner/goods';
import {
  connectSupplier,
  shareEvenly,
} from '../../src/review/economy-planner/share';
import { NEED_IDS, NEEDS } from '../../src/review/economy-planner/needs';
import { TOWN_SIZES, TOWNS } from '../../src/review/economy-planner/towns';
import type { Draft } from '../../src/review/economy-planner/model';
import {
  goodsBalances,
  sectionLoads,
  stationLoads,
} from '../../src/review/economy-planner/traffic';
import { warningsOf } from '../../src/review/economy-planner/warnings';
import { stationLevels } from '../../src/levels/catalog';

function site(
  draft: Draft,
  template: string,
  station: string,
  name = template,
) {
  const next = edit.placeTemplate(draft, template, station);
  const { id } = next.sites.at(-1)!;
  return edit.updateSite(next, id, (s) => ({ ...s, id: name }));
}

function link(draft: Draft, port: string, from: string, to: string, t = 1000) {
  return edit.addFlow(draft, { site: from, port }, { site: to, port }, t);
}

function kinds(draft: Draft) {
  return warningsOf(draft.sites, analyse(draft)).map(
    (w) => `${w.kind}:${w.site ?? ''}`,
  );
}

function load(draft: Draft, from: string, to: string) {
  return sectionLoads(analyse(draft))
    .flatMap((s) => s.directions)
    .find((d) => d.from === from && d.to === to)!;
}

function coal(station: string) {
  let d = edit.emptyDraft('d', 'Kohle');
  d = site(d, 'zeche', station);
  d = edit.setPort(d, { site: 'zeche', port: 'Kohle' }, 'outputs', 60);
  d = site(d, 'bw', 'falkenried');
  d = site(d, 'bekohlung', 'westhafen');
  d = link(d, 'Kohle', 'zeche', 'bw', 10);
  return link(d, 'Kohle', 'zeche', 'bekohlung', 30);
}

function shortage() {
  let d = edit.emptyDraft('d', 'Mangel');
  d = site(d, 'zeche', 'rosenburg');
  d = site(d, 'bw', 'falkenried', 'a');
  d = site(d, 'bw', 'westhafen', 'b');
  const coalOf = (id: string) => ({ site: id, port: 'Kohle' });
  d = edit.setPort(d, coalOf('zeche'), 'outputs', 30);
  d = edit.setPort(d, coalOf('a'), 'inputs', 20);
  d = edit.setPort(d, coalOf('b'), 'inputs', 20);
  return link(link(d, 'Kohle', 'zeche', 'a', 20), 'Kohle', 'zeche', 'b', 20);
}

describe('Zuteilung und Bilanz', () => {
  it('verteilt 30 t auf zweimal 20 t Bedarf ohne doppelte Verrechnung', () => {
    const d = shortage();
    const result = analyse(d);
    expect(result.flows.map((f) => f.assigned)).toEqual([20, 10]);
    expect(goodsBalances(result).find((b) => b.commodity === 'Kohle')).toEqual({
      commodity: 'Kohle',
      supply: 30,
      demand: 40,
      assigned: 30,
      uncovered: 10,
      surplus: 0,
    });
    expect(kinds(d)).toEqual(
      expect.arrayContaining(['uncovered:b', 'bottleneck:zeche']),
    );
    expect(analyse(structuredClone(d))).toEqual(result);
  });

  it('markiert unverbundene Stationen und teilt ihnen nichts zu', () => {
    let d = edit.addStation(edit.emptyDraft('d', 'Insel'), 'Insel');
    const [{ id }] = d.stations;
    d = link(
      site(site(d, 'zeche', id), 'bw', 'falkenried'),
      'Kohle',
      'zeche',
      'bw',
    );
    expect(analyse(d).flows[0]).toMatchObject({ route: null, assigned: 0 });
    expect(kinds(d)).toContain('unreachable:bw');
    const portals = ['falkenried:westhafen'];
    const line = { a: id, b: 'falkenried', meters: 7000, portals };
    expect(edit.addLine(d, line)).toBe(d);
    d = edit.addLine(edit.releaseLine(d, 'falkenried~westhafen'), line);
    expect(analyse(d).flows[0]).toMatchObject({ assigned: 10, wagons: 1 });
    d = edit.removeStation(d, id);
    expect([d.sites.length, d.flows, d.lines]).toEqual([1, [], []]);
  });

  it('meldet eine Zuteilung innerhalb einer Station nicht als Streckenlauf', () => {
    let d = site(edit.emptyDraft('d', 'Ort'), 'zeche', 'westhafen');
    d = link(site(d, 'bekohlung', 'westhafen'), 'Kohle', 'zeche', 'bekohlung');
    const result = analyse(d);
    expect(result.flows[0]).toMatchObject({
      local: true,
      assigned: 30,
      wagons: 0,
    });
    expect(sectionLoads(result).every((s) => s.flows === 0)).toBe(true);
    expect(
      stationLoads(result).find((s) => s.station.id === 'westhafen'),
    ).toMatchObject({ local: 30, incoming: 0, outgoing: 0 });
  });
});

describe('Wege und Wagen', () => {
  it('führt Kohle nach dem Verschieben der Zeche über andere Abschnitte', () => {
    const before = coal('rosenburg');
    expect(load(before, 'rosenburg', 'westhafen')).toMatchObject({
      tonnes: 40,
      wagons: 3,
      empties: 0,
    });
    expect(load(before, 'westhafen', 'falkenried').tonnes).toBe(10);
    expect(load(before, 'westhafen', 'rosenburg').empties).toBe(3);
    const after = edit.moveSite(before, 'zeche', 'lindenau');
    expect(load(after, 'rosenburg', 'westhafen').tonnes).toBe(30);
    expect(load(after, 'lindenau', 'falkenried').tonnes).toBe(10);
    expect(load(after, 'westhafen', 'falkenried').tonnes).toBe(0);
  });

  it('rechnet mit der Nutzlast der gewählten Bauart', () => {
    const d = coal('rosenburg');
    const wagons = (draft: Draft) => analyse(draft).flows.map((f) => f.wagons);
    expect(wagons(d)).toEqual([1, 2]);
    expect(wagons({ ...d, wagons: { Kohle: 'bay313' } })).toEqual([1, 3]);
  });

  it('nutzt den gewählten Weg und meldet ihn nach einer Sperrung', () => {
    const d = coal('rosenburg');
    const { routes, flow } = analyse(d).flows[0];
    const other = routes[1].map((s) => s.line);
    const changed = edit.updateFlow(d, flow.id, { route: other });
    const lines = (draft: Draft) =>
      analyse(draft).flows[0].route!.map((s) => s.line);
    expect(lines(changed)).toEqual(other);
    const closed = edit.setLine(changed, other[0], { closed: true });
    expect(lines(closed)).not.toContain(other[0]);
    expect(kinds(closed)).toContain('route-lost:zeche');
  });

  it('schickt keine Güter über reine Personenverbindungen', () => {
    const d = link(
      site(
        site(edit.emptyDraft('d', 'P'), 'zeche', 'eichenfeld'),
        'bw',
        'kleinwalde',
      ),
      'Kohle',
      'zeche',
      'bw',
    );
    expect(
      analyse(d)
        .flows[0].routes.flat()
        .map((s) => s.line),
    ).not.toContain('eichenfeld~kleinwalde');
  });
});

describe('Portale', () => {
  const free = (draft: Draft) =>
    analyse(draft)
      .network.portals.filter((p) => !p.line)
      .map((p) => p.id);

  it('bietet nur Portale ohne durchgehende Strecke als frei an', () => {
    expect(free(edit.emptyDraft('d', 'P')).sort()).toEqual([
      'eichenfeld:falkenried',
      'eichenfeld:kleinwalde',
      'eichenfeld:rosenburg',
      'eichenfeld:westhafen',
    ]);
  });

  it('belegt jedes Portal höchstens einmal und gibt es wieder frei', () => {
    let d = edit.addStation(edit.emptyDraft('d', 'P'), 'Neu');
    const [{ id }] = d.stations;
    const line = {
      a: id,
      b: 'eichenfeld',
      meters: 5000,
      portals: ['eichenfeld:rosenburg'],
    };
    d = edit.addLine(d, line);
    expect(free(d)).not.toContain('eichenfeld:rosenburg');
    expect(edit.addLine(d, { ...line, a: 'oststadt' })).toBe(d);
    expect(edit.addLine(d, { ...line, a: 'oststadt', portals: [] })).toBe(d);
    d = edit.removeLine(d, `eichenfeld~${id}`);
    expect(free(d)).toContain('eichenfeld:rosenburg');
  });

  it('stellt eine gelöste Strecke nur mit freien Portalen wieder her', () => {
    const base = edit.emptyDraft('d', 'P');
    const released = edit.releaseLine(base, 'oststadt~rosenburg');
    expect(edit.restoreLine(released, 'oststadt~rosenburg')).toEqual(base);
    const used = edit.addLine(released, {
      a: 'rosenburg',
      b: 'eichenfeld',
      meters: 5000,
      portals: ['rosenburg:oststadt', 'eichenfeld:rosenburg'],
    });
    expect(used.lines).toHaveLength(1);
    expect(edit.restoreLine(used, 'oststadt~rosenburg')).toBe(used);
  });

  it('meldet ältere Entwurfsstrecken ohne Portal', () => {
    const d = edit.emptyDraft('d', 'P');
    d.released = ['oststadt~rosenburg'];
    d.lines = [{ a: 'oststadt', b: 'rosenburg', meters: 5000 }];
    expect(kinds(d)).toContain('portal:');
  });
});

describe('Warenketten', () => {
  it('bildet eine verzweigte Holzkette mit Schreinerei ab', () => {
    let d = edit.emptyDraft('d', 'Holz');
    d = site(d, 'forst', 'kleinwalde');
    d = site(d, 'saegewerk', 'falkenried');
    d = site(d, 'schreinerei', 'lindenau');
    d = site(d, 'holzhandel', 'grossstadt');
    d = link(d, 'Rundholz', 'forst', 'saegewerk');
    expect(kinds(d)).toEqual(
      expect.arrayContaining([
        'uncovered:schreinerei',
        'surplus:saegewerk',
        'surplus:schreinerei',
      ]),
    );
    d = link(d, 'Schnittholz', 'saegewerk', 'schreinerei');
    d = link(d, 'Schnittholz', 'saegewerk', 'holzhandel');
    expect(analyse(d).flows.map((f) => f.assigned)).toEqual([24, 8, 8]);
    expect(kinds(d)).not.toContain('uncovered:schreinerei');
  });

  it('zeigt bei der Konservenfabrik beide Eingänge und fehlende Freigaben', () => {
    let d = edit.emptyDraft('d', 'Konserven');
    d = site(d, 'fisch', 'westhafen');
    d = site(d, 'konserven', 'rosenburg');
    d = site(d, 'export', 'westhafen');
    d = link(d, 'Seefisch', 'fisch', 'konserven');
    d = link(d, 'Konserven', 'konserven', 'export');
    expect(kinds(d)).toEqual(
      expect.arrayContaining(['missing-supplier:konserven', 'release:']),
    );
    d = link(
      site(d, 'huettenwerk', 'oststadt'),
      'Weißblech',
      'huettenwerk',
      'konserven',
    );
    expect(kinds(d)).not.toContain('uncovered:konserven');
    expect(analyse(d).flows.map((f) => f.assigned)).toEqual([10, 12, 2]);
  });

  it('trennt Ersatzteile von Stückgut und verlangt für Höfe eine Landrampe', () => {
    let d = site(edit.emptyDraft('d', 'Hof'), 'acker', 'kleinwalde');
    d = site(d, 'maschinen', 'rosenburg');
    d = site(d, 'abfertigung', 'grossstadt');
    expect(kinds(d)).toContain('ramp:acker');
    expect(kinds(site(d, 'landrampe', 'kleinwalde'))).not.toContain(
      'ramp:acker',
    );
    d = link(d, 'Ersatzteile', 'maschinen', 'acker');
    expect(analyse(d).flows[0]).toMatchObject({
      commodity: 'Stückgut',
      assigned: 0.5,
    });
    const mixed = edit.addFlow(
      d,
      { site: 'abfertigung', port: 'Stückgut' },
      { site: 'acker', port: 'Ersatzteile' },
      1,
    );
    expect(mixed).toBe(d);
  });
});

describe('Ausgangszustand', () => {
  it('leitet Stationen, Betriebe und Warenläufe aus den Leveldaten ab', () => {
    const levels = JSON.stringify(stationLevels.map((l) => l.sites));
    const d = edit.baseDraft('d', 'Bestand');
    const result = analyse(d);
    const local = stationLevels.flatMap((l) =>
      l.sites.filter((s) => !s.external).map((s) => `${l.id}/${s.id}`),
    );
    expect(d.sites.map((s) => s.id)).toEqual(expect.arrayContaining(local));
    expect(result.flows.length).toBeGreaterThan(0);
    for (const f of result.flows) {
      expect(f.existing).toBe(true);
      expect(f.assigned).toBe(f.flow.amount);
    }
    edit.updateSite(d, d.sites[0].id, (s) => ({ ...s, name: 'x' }));
    d.sites[0].inputs[0].amount = 999;
    expect(edit.baseDraft('e', 'Neu').sites[0].inputs[0].amount).not.toBe(999);
    expect(JSON.stringify(stationLevels.map((l) => l.sites))).toBe(levels);
  });

  it('entfernt mit einem Betrieb seine Läufe und stellt ihn wieder her', () => {
    const d = edit.baseDraft('d', 'Bestand');
    const without = edit.removeSite(d, 'falkenried/saw');
    expect(
      without.flows.some((f) =>
        [f.from.site, f.to.site].includes('falkenried/saw'),
      ),
    ).toBe(false);
    const back = edit.restoreSite(without, 'falkenried/saw');
    expect(back.sites.at(-1)).toEqual(
      d.sites.find((s) => s.id === 'falkenried/saw'),
    );
  });
});

function memory(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  } as Storage;
}

describe('Maximalmenge anfordern', () => {
  const short = (d: Draft, id: string, port: string) => {
    const target = d.sites.find((s) => s.id === id)!;
    return chainShortages(analyse(d), target, port).map((s) => [
      s.site.id,
      s.port.id,
      s.missing,
      s.suppliers.map((o) => o.id),
    ]);
  };
  const amounts = (d: Draft) =>
    d.flows.map((f) => [f.from.site, f.to.site, f.amount]);

  function wood(tonnes: number) {
    let d = edit.emptyDraft('d', 'Holz');
    d = site(d, 'holzhandel', 'falkenried');
    d = site(d, 'saegewerk', 'falkenried');
    d = site(d, 'forst', 'lindenau');
    return edit.setPort(
      d,
      { site: 'forst', port: 'Rundholz' },
      'outputs',
      tonnes,
    );
  }

  it('legt die Kette bis zum Erzeuger nur im nötigen Umfang an', () => {
    let d = wood(30);
    d = edit.setPort(
      d,
      { site: 'holzhandel', port: 'Schnittholz' },
      'inputs',
      9,
    );
    const sites = structuredClone(d.sites);
    d = requestMaximum(d, 'holzhandel', 'Schnittholz');
    expect(amounts(d)).toEqual([
      ['saegewerk', 'holzhandel', 9],
      ['forst', 'saegewerk', 12],
    ]);
    expect(short(d, 'holzhandel', 'Schnittholz')).toEqual([]);
    expect(d.sites).toEqual(sites);
    expect(requestMaximum(d, 'holzhandel', 'Schnittholz')).toEqual(d);
  });

  it('warnt am Erzeuger und deckt den Rest, sobald er mehr liefert', () => {
    let d = wood(10);
    d = requestMaximum(d, 'saegewerk', 'Rundholz');
    expect(short(d, 'saegewerk', 'Rundholz')).toEqual([
      ['saegewerk', 'Rundholz', 14, ['forst']],
    ]);
    expect(kinds(d)).toContain('bottleneck:forst');
    const text = warningsOf(d.sites, analyse(d)).find(
      (w) => w.kind === 'bottleneck',
    )!.text;
    expect(text).toContain('es fehlen 14 t');
    d = edit.setPort(d, { site: 'forst', port: 'Rundholz' }, 'outputs', 30);
    expect(short(d, 'saegewerk', 'Rundholz')).toEqual([]);
    expect(kinds(d)).not.toContain('bottleneck:forst');
  });

  it('lässt älteren Warenläufen den Vorrang und nutzt weitere Erzeuger', () => {
    let d = site(coal('rosenburg'), 'bekohlung', 'falkenried', 'neu');
    d = requestMaximum(d, 'neu', 'Kohle');
    expect(analyse(d).flows.map((f) => f.assigned)).toEqual([10, 30, 20]);
    expect(short(d, 'neu', 'Kohle')).toEqual([['neu', 'Kohle', 10, ['zeche']]]);
    d = requestMaximum(site(d, 'zeche', 'lindenau', 'zweite'), 'neu', 'Kohle');
    expect(analyse(d).flows.map((f) => f.assigned)).toEqual([10, 30, 20, 10]);
    expect(short(d, 'neu', 'Kohle')).toEqual([]);
    expect(kinds(d)).not.toContain('bottleneck:zeche');
  });

  it('fordert nur die gewählte Ware an', () => {
    let d = edit.emptyDraft('d', 'Konserven');
    d = site(d, 'konserven', 'westhafen');
    d = site(d, 'fisch', 'westhafen');
    d = site(d, 'huettenwerk', 'rosenburg');
    d = requestMaximum(d, 'konserven', 'Seefisch');
    expect(amounts(d)).toEqual([['fisch', 'konserven', 10]]);
    expect(short(d, 'konserven', 'Seefisch')).toEqual([]);
    expect(short(d, 'konserven', 'Weißblech')).toHaveLength(1);
    d = requestMaximum(d, 'konserven', 'Weißblech');
    expect(amounts(d)).toEqual([
      ['fisch', 'konserven', 10],
      ['huettenwerk', 'konserven', 2],
    ]);
  });

  it('meldet einen Eingang ohne Lieferant', () => {
    const d = site(edit.emptyDraft('d', 'P'), 'bw', 'falkenried');
    expect(requestMaximum(d, 'bw', 'Kohle')).toEqual(d);
    expect(short(d, 'bw', 'Kohle')).toEqual([['bw', 'Kohle', 10, []]]);
  });
});

describe('mehrere Lieferanten', () => {
  function sawmill(supplies: number[]) {
    let d = site(edit.emptyDraft('d', 'P'), 'saegewerk', 'falkenried', 'ziel');
    supplies.forEach((amount, i) => {
      const id = `forst${i}`;
      d = site(d, 'forst', 'lindenau', id);
      d = edit.setPort(d, { site: id, port: 'Rundholz' }, 'outputs', amount);
    });
    return edit.setPort(d, wood('ziel'), 'inputs', 24);
  }
  const wood = (id: string) => ({ site: id, port: 'Rundholz' });
  const loads = (d: Draft) =>
    Object.fromEntries(analyse(d).flows.map((f) => [f.from.id, f.assigned]));

  it('fordert die Maximalmenge bei mehreren Forsten an', () => {
    const d = requestMaximum(sawmill([10, 10, 10]), 'ziel', 'Rundholz');
    expect(loads(d)).toEqual({ forst0: 10, forst1: 10, forst2: 4 });
    expect(kinds(d).filter((k) => k.startsWith('bottleneck'))).toEqual([]);
    const short = requestMaximum(sawmill([10, 10]), 'ziel', 'Rundholz');
    expect(loads(short)).toEqual({ forst0: 10, forst1: 10 });
    expect(kinds(short)).toContain('uncovered:ziel');
  });

  it('teilt einen gedeckten Bedarf beim Zuordnen neu auf', () => {
    let d = sawmill([30, 30, 4]);
    d = connectSupplier(d, wood('forst0'), wood('ziel'));
    expect(loads(d)).toEqual({ forst0: 24 });
    d = connectSupplier(d, wood('forst1'), wood('ziel'));
    expect(loads(d)).toEqual({ forst0: 12, forst1: 12 });
    d = connectSupplier(d, wood('forst2'), wood('ziel'));
    expect(loads(d)).toEqual({ forst0: 10, forst1: 10, forst2: 4 });
    expect(shareEvenly(d, wood('ziel'))).toEqual(d);
  });
});

describe('Städte', () => {
  function city() {
    let d = site(
      edit.emptyDraft('d', 'Stadt'),
      'ort-stadt',
      'falkenried',
      'stadt-klein',
    );
    d = site(d, 'muehle', 'lindenau');
    d = site(d, 'fisch', 'westhafen');
    d = edit.setPort(d, { site: 'muehle', port: 'Mehl' }, 'outputs', 3);
    return edit.updateSite(d, 'muehle', (s) => ({ ...s, inputs: [] }));
  }

  it('deckt eine Kategorie mit jeder passenden Ware', () => {
    let d = city();
    const fish = { site: 'fisch', port: 'Seefisch' };
    const fuel = { site: 'stadt-klein', port: 'Brennstoff' };
    expect(edit.addFlow(d, fish, fuel, 5).flows).toEqual([]);
    d = requestMaximum(d, 'stadt-klein', 'Lebensmittel');
    const result = analyse(d);
    expect(
      result.flows.map((f) => [f.commodity, f.flow.to.port, f.assigned]),
    ).toEqual([['Seefisch', 'Lebensmittel', 12]]);
    d = edit.setPort(d, { site: 'fisch', port: 'Seefisch' }, 'outputs', 1);
    d = requestMaximum(d, 'stadt-klein', 'Lebensmittel');
    expect(analyse(d).flows.map((f) => [f.commodity, f.assigned])).toEqual([
      ['Seefisch', 1],
      ['Mehl', 3],
    ]);
    expect(kinds(d)).toEqual(
      expect.arrayContaining(['bottleneck:fisch', 'uncovered:stadt-klein']),
    );
    const balance = goodsBalances(analyse(d));
    expect(balance.find((b) => b.commodity === 'Lebensmittel')).toMatchObject({
      demand: 12,
      assigned: 4,
      uncovered: 8,
    });
    expect(balance.find((b) => b.commodity === 'Mehl')).toMatchObject({
      supply: 3,
      demand: 3,
      uncovered: 0,
    });
    const { goods } = simulateDay(d.sites, analyse(d));
    expect(goods.find((g) => g.commodity === 'Mehl')).toMatchObject({
      produced: 3,
      used: 3,
      left: 0,
    });
    expect(goods.find((g) => g.commodity === 'Lebensmittel')?.missing).toBe(8);
    expect(importDraft(exportDraft(d))).toEqual(d);
  });

  it('gibt Städten je Kategorie mindestens einen Wagen am Tag', () => {
    const d = edit.emptyDraft('d', 'P');
    for (const size of TOWN_SIZES)
      for (const need of NEED_IDS) {
        const { payload } = wagonFor(d, NEEDS[need].icon)!;
        const full = TOWNS[size].needs[need] >= payload;
        expect([size, need, full]).toEqual([size, need, size !== 'dorf']);
      }
    expect(wagonPace(30, 15)).toBe('≈ 2 Wagen/Tag');
    expect(wagonPace(3, 12)).toBe('≈ 1 Wagen alle 4 Tage');
  });

  it('setzt beim Wechsel der Größe die Richtwerte neu', () => {
    const d = city();
    const village = edit.setTown(d, 'stadt-klein', 'dorf').sites[0];
    expect([village.name, village.town]).toEqual(['Dorf', 'dorf']);
    expect(village.inputs.map((p) => p.amount)).toEqual([3, 5, 3, 2]);
    const named = edit.updateSite(d, 'stadt-klein', (s) => ({
      ...s,
      name: 'Ahlen',
    }));
    expect(edit.setTown(named, 'stadt-klein', 'dorf').sites[0].name).toBe(
      'Ahlen',
    );
  });
});

describe('Tagessimulation', () => {
  const run = (d: Draft) => simulateDay(d.sites, analyse(d));
  const of = (d: Draft, id: string) =>
    run(d).sites.find((s) => s.site.id === id)!;

  it('kürzt die Produktion über mehrere Stufen nach dem knappsten Eingang', () => {
    let d = edit.emptyDraft('d', 'Holz');
    d = site(d, 'schreinerei', 'falkenried');
    d = site(d, 'saegewerk', 'falkenried');
    d = site(d, 'forst', 'lindenau');
    d = edit.setPort(d, { site: 'forst', port: 'Rundholz' }, 'outputs', 6);
    d = edit.setPort(
      d,
      { site: 'saegewerk', port: 'Schnittholz' },
      'outputs',
      8,
    );
    d = link(d, 'Rundholz', 'forst', 'saegewerk');
    d = link(d, 'Schnittholz', 'saegewerk', 'schreinerei');
    expect(of(d, 'saegewerk').factor).toBe(0.25);
    expect(of(d, 'schreinerei').outputs.map((o) => o.produced)).toEqual([
      1, 0.5,
    ]);
    const wood = run(d).goods.find((g) => g.commodity === 'Schnittholz');
    expect(wood).toMatchObject({ produced: 2, used: 2, missing: 6, left: 0 });
  });

  it('hält einen Betrieb ohne Pflichteingang an und lässt den Rest liegen', () => {
    let d = edit.emptyDraft('d', 'Konserven');
    d = site(d, 'fisch', 'westhafen');
    d = site(d, 'konserven', 'westhafen');
    d = link(d, 'Seefisch', 'fisch', 'konserven');
    const { factor, limits, inputs } = of(d, 'konserven');
    expect([factor, limits.map((p) => p.id)]).toEqual([0, ['Weißblech']]);
    expect(inputs[0]).toMatchObject({ delivered: 10, used: 0, left: 10 });
    expect(of(d, 'fisch').outputs[0]).toMatchObject({ shipped: 10, left: 35 });
  });

  it('hält je Ware die Menge und lässt den Bestand unverändert laufen', () => {
    for (const d of [edit.baseDraft('b', 'Bestand'), shortage()]) {
      for (const g of run(d).goods)
        expect(g.used + g.left).toBeCloseTo(g.produced, 5);
    }
    const shed = of(edit.baseDraft('b', 'Bestand'), 'lindenau/gegenbetrieb');
    expect(shed.factor).toBe(1);
    const saw = { site: 'falkenried/saw', port: 'Stückgut' };
    const base = edit.baseDraft('b', 'Bestand');
    const d = {
      ...base,
      flows: base.flows.filter(
        (f) => f.to.site !== saw.site || f.to.port !== saw.port,
      ),
    };
    expect(of(d, saw.site)).toMatchObject({ factor: 1, limits: [] });
  });
});

describe('Bahnverwaltungen', () => {
  const of = (d: Draft, id: string) =>
    analyse(d).network.stations.find((s) => s.id === id)?.administration;

  it('belegt Stationen aus den Leveldaten vor und lässt sie ändern', () => {
    let d = edit.addStation(edit.baseDraft('d', 'P'), 'Neu');
    const [{ id }] = d.stations;
    for (const level of stationLevels)
      expect(of(d, level.id)).toBe(level.menu.region);
    expect(of(d, id)).toBeNull();
    const { flows } = analyse(d);
    d = edit.setAdministration(d, id, 'bayern');
    d = edit.setAdministration(d, 'lindenau', 'sachsen');
    expect([of(d, id), of(d, 'lindenau')]).toEqual(['bayern', 'sachsen']);
    expect(analyse(d).flows).toEqual(flows);
    expect(of(edit.setAdministration(d, id, null), id)).toBeNull();
    expect(edit.removeStation(d, id).administrations).toEqual({
      lindenau: 'sachsen',
    });
  });
});

describe('Entwürfe speichern', () => {
  it('erhält einen Entwurf beim JSON-Rundlauf mit gleicher Bilanz', () => {
    let d = edit.addStation(coal('rosenburg'), 'Zechenheim');
    d = edit.releaseLine(d, 'lindenau~rosenburg');
    d = edit.addLine(d, {
      a: d.stations[0].id,
      b: 'rosenburg',
      meters: 4000,
      portals: ['rosenburg:lindenau'],
    });
    expect(d.lines).toHaveLength(1);
    d = edit.placeStation(d, 'rosenburg', { x: 500, y: 200 });
    d = edit.setLine(d, 'rosenburg~westhafen', { kind: 'branch' });
    d = edit.setAdministration(d, d.stations[0].id, 'sachsen');
    d = { ...d, wagons: { Kohle: 'ommk' } };
    const copy = importDraft(exportDraft(d));
    expect(copy).toEqual(d);
    expect(analyse(copy)).toEqual(analyse(d));
    const base = edit.baseDraft('b', 'Bestand');
    expect(importDraft(exportDraft(base))).toEqual(base);
  });

  it('liest Entwürfe ohne Bahnverwaltungen und weist unbekannte ab', () => {
    const file = JSON.parse(exportDraft(coal('rosenburg')));
    delete file.draft.administrations;
    expect(importDraft(JSON.stringify(file))).toEqual(coal('rosenburg'));
    file.draft.administrations = { rosenburg: 'atlantis' };
    expect(() => importDraft(JSON.stringify(file))).toThrow('Bahnverwaltung');
  });

  it('weist fremde, neuere und fehlerhafte Dateien ab', () => {
    const file = JSON.parse(exportDraft(coal('rosenburg')));
    const read = (change: (f: typeof file) => void) => {
      const next = structuredClone(file);
      change(next);
      return () => importDraft(JSON.stringify(next));
    };
    expect(() => importDraft('{')).toThrow('kein gültiges JSON');
    expect(read((f) => (f.format = 'x'))).toThrow('kein Entwurf');
    expect(read((f) => (f.version = 2))).toThrow('Entwurfsversion 2');
    expect(read((f) => (f.draft.flows[0].amount = -1))).toThrow('Menge');
    expect(
      read((f) => (f.draft.sites[0].outputs[0].commodity = 'Gold')),
    ).toThrow('unbekannte Ware');
    expect(read((f) => f.draft.sites.pop())).toThrow('ohne passenden Betrieb');
  });

  it('lädt mehrere Entwürfe und sichert unlesbare Daten', () => {
    const storage = memory();
    const library = {
      drafts: [coal('rosenburg'), { ...shortage(), id: 'zwei' }],
      current: 'zwei',
    };
    expect(saveLibrary(storage, library)).toBe(true);
    expect(loadLibrary(storage)).toEqual(library);
    storage.setItem('ironjunction.wirtschaftsplaner', '{"version":9}');
    expect(loadLibrary(storage).problem).toContain('nicht lesbar');
    expect(storage.getItem('ironjunction.wirtschaftsplaner.unlesbar')).toBe(
      '{"version":9}',
    );
  });
});

describe('Länderentwurf', () => {
  const draft = statesDraft('l', 'Länder');
  const analysis = analyse(draft);

  it('steht ohne Levelstationen und übersteht das Speichern', () => {
    expect(analysis.network.stations).toHaveLength(102);
    expect(analysis.network.portals).toEqual([]);
    expect(importDraft(exportDraft(draft))).toEqual(draft);
  });

  it('deckt jeden Bedarf und lässt alle Betriebe voll laufen', () => {
    const open = analysis.ports.filter(
      (p) => p.direction === 'inputs' && p.open > 0,
    );
    expect(open).toEqual([]);
    const { sites } = simulateDay(draft.sites, analysis);
    expect(sites.filter((s) => s.factor < 1)).toEqual([]);
  });

  it('gleicht Lieferungen und Bezüge der Länder aus', () => {
    const countries = countriesOf(draft, analysis);
    expect(countries).toHaveLength(8);
    const sum = (side: 'exports' | 'imports') =>
      countries.flatMap((c) => c[side]).reduce((all, t) => all + t.tonnes, 0);
    expect(sum('exports')).toBeCloseTo(sum('imports'), 3);
    const trades = tradesOf(draft, analysis);
    expect(trades.every((t) => t.from !== t.to)).toBe(true);
    const top = countries.map((c) => [c.railway, c.exports[0].commodity]);
    expect(Object.fromEntries(top)).toMatchObject({
      preussen: 'Kohle',
      bayern: 'Bier',
      baden: 'Schnittholz',
      mecklenburg: 'Seefisch',
    });
  });

  const scene = (open: string | null, d = draft, a = analysis) =>
    sceneOf(d, open, stationLoads(a), sectionLoads(a));

  it('zeigt erst die Länder und beim Öffnen alle Orte mit Anschlüssen', () => {
    const map = scene(null);
    expect(map.nodes).toHaveLength(10);
    expect(map.sections).toHaveLength(13);
    const saxony = scene('ort-Dresden');
    const border = saxony.nodes.filter((n) => n.border).map((n) => n.id);
    expect(border.sort()).toEqual(['ort-Berlin', 'ort-München']);
    expect(saxony.nodes).toHaveLength(15);
    expect(saxony.sections).toHaveLength(14);
  });

  it('erkennt ältere Länder-Entwürfe', () => {
    expect(hasOldStates(draft)).toBe(false);
    expect(hasOldStates({ ...draft, regions: undefined })).toBe(true);
    expect(hasOldStates(edit.baseDraft('b', 'Bestand'))).toBe(false);
  });

  const link = (a: string, b: string) => lineId(`ort-${a}`, `ort-${b}`);
  const lineIds = (d = draft) => d.lines.map((l) => lineId(l.a, l.b));

  it('führt Strecken über Zwischenstationen und lässt jeden Lauf ankommen', () => {
    expect(lineIds()).toEqual(
      expect.arrayContaining([
        link('Berlin', 'Burg (Spreewald)'),
        link('Burg (Spreewald)', 'Cottbus'),
        link('Cottbus', 'Moritzburg'),
      ]),
    );
    expect(lineIds()).not.toContain(link('Berlin', 'Cottbus'));
    expect(analysis.flows.filter((f) => !f.route)).toEqual([]);
  });

  it('fügt vorhandene und neue Orte in eine Strecke ein', () => {
    const id = link('Berlin', 'Eberswalde');
    const moved = insertStop(draft, id, 'ort-Chorin');
    expect(lineIds(moved)).not.toContain(id);
    expect(lineIds(moved)).toEqual(
      expect.arrayContaining([
        link('Berlin', 'Chorin'),
        link('Chorin', 'Eberswalde'),
      ]),
    );
    expect(moved.lines).toHaveLength(draft.lines.length);
    expect(analyse(moved).flows.filter((f) => !f.route)).toEqual([]);
    const added = insertNewStop(draft, id, 'Bernau');
    expect(added.lines).toHaveLength(draft.lines.length + 1);
    expect(regionAt(added, added.stations.at(-1)!.id)?.hub).toBe('ort-Berlin');
    expect(insertStop(draft, id, 'ort-Dresden')).toBe(draft);
  });

  it('behält einen festen Laufweg beim Einfügen bei', () => {
    const id = link('Berlin', 'Eberswalde');
    const flow = analysis.flows.find((f) =>
      f.route?.some((s) => s.line === id),
    )!;
    const route = flow.route!.map((s) => s.line);
    const fixed = edit.updateFlow(draft, flow.flow.id, { route });
    const added = insertNewStop(fixed, id, 'Bernau');
    const result = analyse(added).flows.find(
      (f) => f.flow.id === flow.flow.id,
    )!;
    expect(result.route?.map((s) => s.line)).toEqual(
      added.flows.find((f) => f.id === flow.flow.id)!.route,
    );
    expect(result.route).toHaveLength(route.length + 1);
  });

  it('übernimmt Änderungen aus dem Landesnetz in die Länderbilanz', () => {
    const mine = draft.sites.find(
      (s) => s.station === 'ort-Zwickau' && s.icon === 'Kohle' && s.outputs[0],
    )!;
    const coal = { site: mine.id, port: 'Kohle' };
    const less = edit.setPort(draft, coal, 'outputs', 600);
    const saxony = countriesOf(less, analyse(less)).find(
      (c) => c.railway === 'sachsen',
    )!;
    expect(saxony.exports.map((t) => t.commodity)).not.toContain('Kohle');
  });

  it('ordnet neue Orte dem geöffneten Land zu und schützt die Hauptstadt', () => {
    const d = edit.addStation(draft, 'Neudorf', 'ort-Dresden');
    const { id } = d.stations.at(-1)!;
    expect(regionAt(d, id)?.hub).toBe('ort-Dresden');
    expect(d.administrations[id]).toBe('sachsen');
    expect(regionAt(edit.removeStation(d, id), id)).toBeUndefined();
    expect(edit.removeStation(d, 'ort-Dresden')).toBe(d);
  });

  it('nennt den Takt der Ganzzüge', () => {
    expect([51, 20, 10, 9, 0.5].map(trainRhythm)).toEqual([
      '3 je Tag',
      '1 je Tag',
      '1 je Tag',
      'alle 2 Tage',
      'einzelne Wagen',
    ]);
  });
});
