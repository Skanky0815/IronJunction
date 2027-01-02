import { FISCHWAGEN } from '../../src/shared/fischwagen-geometry';
import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { CashbookPanel } from '../../src/ui/ledger/CashbookDialog';
import { offers } from '../../src/simulation/procurement';
import { catalogFamilies } from '../../src/ui/ledger/catalog-search';
import { renderWithGame } from './harness';

function open() {
  const game = renderWithGame((ctx) => <CashbookPanel ctx={ctx} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Beschaffung' }));
  return game;
}

function search(text: string) {
  fireEvent.change(screen.getByLabelText('Fahrzeuge suchen'), {
    target: { value: text },
  });
}

describe('Fahrzeugkatalog der Beschaffung', () => {
  it('zeigt nur die gewählte Kategorie und Varianten erst nach Auswahl', () => {
    open();
    const catalog = screen.getByRole('region', {
      name: 'Fahrzeugkatalog Beschaffung',
    });
    expect(catalog.textContent).toContain('G 8.1 · Schlepptenderlok');
    expect(catalog.textContent).toContain('T 16.1 · Tenderlok');
    expect(catalog.textContent).not.toContain('Abteilwagen');
    expect(
      within(catalog).queryAllByRole('button', { name: / kaufen$/ }),
    ).toHaveLength(0);
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    expect(catalog.textContent).not.toContain('Schlepptenderlok');
  });

  it('findet Varianten über alle Kategorien und meldet leere Treffer', () => {
    open();
    search('bc3 · i 14');
    const variants = screen.getAllByRole('button', { name: / kaufen$/ });
    expect(variants).toHaveLength(1);
    expect(variants[0].getAttribute('aria-label')).toMatch(/^BC3 · /);
    search('kein solches fahrzeug');
    expect(
      screen.getByText('Keine passenden Fahrzeuge gefunden.'),
    ).toBeTruthy();
  });

  it('findet die Mallet auch mit dem x der Tastatur', () => {
    open();
    search('Gt 2x4/4');
    expect(
      screen.getByRole('button', {
        name: 'Gt 2×4/4 · Tenderlok Gt 2×4/4 kaufen',
      }),
    ).toBeTruthy();
  });

  it('ordnet einen Variantentreffer seiner Familie zu und lässt die übrigen Varianten weg', () => {
    const families = catalogFamilies(
      offers(),
      'locomotive',
      'C3 · Abteilwagen III',
    );
    expect(families).toHaveLength(1);
    expect(families[0].title).toBe('C3');
    expect(families[0].offers.map((o) => o.label)).toEqual([
      'C3 · Abteilwagen III. Klasse',
    ]);
  });

  it('zeigt Bild und Daten einer Ausführung im Popup, bei Loks mit Zuglast', () => {
    open();
    search('G 8.1');
    fireEvent.click(
      screen.getByRole('button', { name: 'Details zu Preußische G 8.1' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
    expect(dialog.textContent).toMatch(/Zuglast im Spiel.*etwa \d/);
    expect(dialog.querySelector('img, svg, canvas')).not.toBeNull();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Fahrzeugdetails schließen' }),
    );
    search('Omk');
    fireEvent.click(
      screen.getByRole('button', { name: /^Omk\s+.*A1/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /^Details zu Omk · A1$/ }),
    );
    const wagon = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
    expect(wagon.textContent).toContain('Ladegewicht');
    expect(wagon.textContent).toContain('Waren im Spiel');
    const goods = wagon.querySelector('.catalog-goods [aria-label="Rundholz"]');
    expect(goods?.parentElement?.textContent).toBe('bis 12 t');
  });
});

it('filtert nach Wappen, übernimmt die Verwaltung und löst den Filter', () => {
  const { latest } = open();
  const badges = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(badges.getByRole('button', { name: 'Bayern' }));
  expect(
    badges.getByRole('button', { name: 'Bayern' }).getAttribute('aria-pressed'),
  ).toBe('true');
  expect(
    screen.getByRole('button', { name: /^S 3\/6 · Schlepptenderlok/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: /^R 3\/3 · Tenderlok R 3\/3/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: /^D XI · Tenderlok D XI/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', { name: /^Bayerische PtL 2\/2/ }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole('tab', { name: 'Lokomotiven' })
      .getAttribute('aria-selected'),
  ).toBe('true');
  fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
  expect(
    screen
      .getByRole('tab', { name: 'Güterwagen' })
      .getAttribute('aria-selected'),
  ).toBe('true');
  expect(
    screen.queryByRole('button', { name: /Preußischer Rungenwagen/ }),
  ).toBeNull();
  search('BC3 · I 14');
  expect(screen.getByText('Keine passenden Fahrzeuge gefunden.')).toBeTruthy();
  search('Omk');
  fireEvent.click(
    screen.getByRole('button', { name: /^Omk\s+.*A1/, expanded: false }),
  );
  fireEvent.click(screen.getByRole('button', { name: /^Omk .* kaufen$/ }));
  expect(latest.state.purchases[0].administration).toBe('bayern');
  fireEvent.click(badges.getByRole('button', { name: 'Alle' }));
  search('BC3 · I 14');
  expect(screen.getByRole('button', { name: /^BC3 .* kaufen$/ })).toBeTruthy();
});

it('unterscheidet den eisernen A6 vom A1 und bestellt ihn bei Sachsen', () => {
  const { latest } = open();
  search('Omk');
  expect(
    screen.getByRole('button', { name: /^Omk\s+.*A1/, expanded: false }),
  ).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', {
      name: /^Omk\[u\]\s+.*A6/,
      expanded: false,
    }),
  );
  fireEvent.change(
    screen.getByRole('combobox', {
      name: 'Verwaltung für Omk[u] · A6',
    }),
    { target: { value: 'sachsen' } },
  );
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Omk[u] · A6 kaufen',
    }),
  );
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'sachsen',
    model: offers().find((o) => o.label.startsWith('Omk[u]'))!.model,
  });
});

it.each([
  ['Pwg · Packwagen für Güterzüge', 'preussen'],
  ['Pg · Pwg Bay 06 · Blatt 243.1', 'bayern'],
])('bestellt %s in der gemeinsamen Pwg-Familie', (model, administration) => {
  const { latest } = open();
  fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
  fireEvent.click(
    screen.getByRole('button', {
      name: /^Pwg\s*2 Varianten/,
      expanded: false,
    }),
  );
  fireEvent.click(
    screen.getByRole('button', {
      name:
        (administration === 'bayern' ? 'Pwg · Blatt 243.1' : model) + ' kaufen',
    }),
  );
  expect(latest.state.purchases).toContainEqual(
    expect.objectContaining({ model, administration }),
  );
});

it('bietet beide Verschlagwagen unabhängig von der Verwaltung an', () => {
  open();
  search('Verschlagwagen');
  const filter = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(filter.getByRole('button', { name: 'Bayern' }));
  expect(
    screen.getByRole('button', { name: /^V\s+.*2 Varianten/ }),
  ).toBeTruthy();
  expect(
    screen.getByRole('button', {
      name: /^Details zu V · A8.*ohne Bremserhaus/,
    }),
  ).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', {
      name: /^Details zu V · A8.*mit Bremserhaus/,
    }),
  );
  const dialog = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
  expect(dialog.textContent).toContain('8,55 m');
  expect(dialog.textContent).toContain('Bayern');
});

it('bietet die drei Arbeitswagen gemeinsam an und kauft die gewählte Ausführung', () => {
  const { latest } = open();
  search('Arbeitswagen');
  const filter = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(filter.getByRole('button', { name: 'Baden' }));
  expect(
    screen.getAllByRole('button', { name: /^X · .* kaufen$/ }),
  ).toHaveLength(3);
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Details zu X · Handbremsbühne',
    }),
  );
  const dialog = within(
    screen.getByRole('dialog', { name: 'Fahrzeugdetails' }),
  );
  expect(
    dialog.getByRole('radio', { name: 'Handbremsbühne', checked: true }),
  ).toBeTruthy();
  fireEvent.click(
    dialog.getByRole('button', { name: 'Fahrzeugdetails schließen' }),
  );
  fireEvent.click(
    screen.getByRole('button', {
      name: 'X · Handbremsbühne kaufen',
    }),
  );
  expect(latest.state.purchases).toContainEqual(
    expect.objectContaining({
      model: 'X · Arbeitswagen mit Handbremsbühne',
      administration: 'baden',
    }),
  );
});

it('zeigt nur Fisch und bestellt den Fischwagen bei Sachsen', () => {
  const { latest } = open();
  search('Fischwagen');
  fireEvent.click(
    screen.getByRole('button', { name: /^Details zu Fischwagen/ }),
  );
  const dialog = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
  expect(dialog.querySelectorAll('.catalog-goods .goods-badge')).toHaveLength(
    1,
  );
  expect(
    within(dialog).getByRole('img', { name: 'Fisch' }).parentElement
      ?.textContent,
  ).toBe('bis 15 t');
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Fahrzeugdetails schließen' }),
  );
  fireEvent.click(
    screen.getByRole('button', { name: /^Fischwagen .* kaufen$/ }),
  );
  expect(latest.state.purchases[0]).toMatchObject({
    model: FISCHWAGEN.model,
    administration: 'sachsen',
  });
});

it.each([
  ['I TV', 'Sachsen'],
  ['Gt 2×4/4', 'Bayern'],
])('zeigt die %s unter %s mit dem regulären Kaufpreis', (engine, region) => {
  const label = engine + ' · Tenderlok ' + engine;
  open();
  const badges = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(badges.getByRole('button', { name: region }));
  fireEvent.click(
    screen.getByRole('button', {
      name: (name) => name.startsWith(label),
      expanded: false,
    }),
  );
  expect(
    screen
      .getByRole('button', { name: label + ' kaufen' })
      .hasAttribute('disabled'),
  ).toBe(true);
  expect(screen.getByText('Kassenbestand reicht nicht.')).toBeTruthy();
});

it.each(['Rotbraun', 'Grau'])(
  'bestellt den sächsischen Rungenwagen in %s',
  (farbe) => {
    const { latest } = open();
    search('Sächsischer Rungenwagen');
    const buttons = screen.getAllByRole('button', { name: / kaufen$/ });
    expect(buttons).toHaveLength(4);
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(farbe + ' kaufen$') }),
    );
    expect(latest.state.purchases[0]).toMatchObject({
      model: 'Sächsischer Rungenwagen · 15 t · ' + farbe,
      administration: 'sachsen',
    });
  },
);

it.each(['O', 'Oc'])('bestellt Blatt 310 als %s', (mark) => {
  const { latest } = open();
  search('Blatt 310');
  fireEvent.click(
    screen.getByRole('button', {
      name: new RegExp(
        '^O · Blatt 310 ' + (mark === 'O' ? 'I' : 'II') + ' · .* kaufen$',
      ),
    }),
  );
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'bayern',
    model: mark + ' · Bayern Blatt 310 ' + (mark === 'O' ? 'I' : 'II'),
  });
});
it('bestellt den dreiachsigen Sml aus Bayern', () => {
  const { latest } = open();
  search('Blatt 358');
  fireEvent.click(screen.getByRole('button', { name: / kaufen$/ }));
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'bayern',
    model: 'Sml · Bayern Blatt 358 I',
  });
});
it('bestellt den gebremsten Sml aus Bayern', () => {
  const { latest } = open();
  search('Blatt 356');
  fireEvent.click(screen.getByRole('button', { name: / kaufen$/ }));
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'bayern',
    model: 'Sml · Bayern Blatt 356 mit Bremserhaus',
  });
});

it('bestellt den R Bay 90 aus Bayern', () => {
  const { latest } = open();
  search('Blatt 349');
  fireEvent.click(screen.getByRole('button', { name: / kaufen$/ }));
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'bayern',
    model: 'R · Bayern Blatt 349',
  });
});

it('bestellt den Rm Bay 01 mit Bremserhaus aus Bayern', () => {
  const { latest } = open();
  search('Blatt 351');
  fireEvent.click(screen.getByRole('button', { name: / kaufen$/ }));
  expect(latest.state.purchases[0]).toMatchObject({
    administration: 'bayern',
    model: 'SmlRu · Bayern Blatt 351',
  });
});

it('bietet die beiden Ostbahnwagen zusammen mit Blatt 310 unter O an', () => {
  open();
  search('Blatt 313');
  const list = within(screen.getByRole('list', { name: 'Varianten O' }));
  expect(list.getAllByRole('button', { name: / kaufen$/ })).toHaveLength(2);
  for (const label of ['mit', 'ohne']) {
    expect(
      list.getByRole('button', {
        name: new RegExp('Blatt 313 I · ' + label + ' Bremserhaus kaufen$'),
      }),
    ).toBeTruthy();
  }
  const group = catalogFamilies(offers(), 'wagon', '', 'bayern').find(
    (g) => g.id === 'open-o',
  )!;
  expect(group.offers).toHaveLength(6);
});

it.each([null, 'bayern'] as const)(
  'ordnet bayerische Packwagen im Kaufmenü eindeutig zu (Filter %s)',
  (railway) => {
    const all = offers();
    const groups = catalogFamilies(all, 'coach', '', railway);
    for (const [prefix, title] of [
      ['Pw4ü Bay 06', 'baggage-four-axle'],
      ['GwL Bay 96', 'GwL Bay 96'],
      ['PwPostL Bay 06', 'mail'],
    ]) {
      const matches = groups.flatMap((g) =>
        g.offers
          .filter((o) => o.model.startsWith(prefix))
          .map((o) => [g.id, o.suppliers]),
      );
      expect(matches).toEqual([[title, ['bayern']]]);
      expect(
        catalogFamilies(all, 'coach', prefix, railway).flatMap((g) => g.offers),
      ).toHaveLength(1);
    }
  },
);

it('wechselt im Detail zwischen den Angeboten von Blatt 313 und bestellt die gewählte Variante', () => {
  const { latest } = open();
  search('Blatt 313');
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Details zu O · Blatt 313 I · ohne Bremserhaus',
    }),
  );
  const dialog = within(
    screen.getByRole('dialog', { name: 'Fahrzeugdetails' }),
  );
  fireEvent.click(
    dialog.getByRole('radio', { name: 'Blatt 313 I · mit Bremserhaus' }),
  );
  expect(dialog.getByRole('article').textContent).toContain('7 t');
  fireEvent.click(
    dialog.getByRole('button', {
      name: 'O · Blatt 313 I · mit Bremserhaus kaufen',
    }),
  );
  expect(latest.state.purchases[0]).toMatchObject({
    model: 'O · Bayern Blatt 313 I mit Bremserhaus',
    administration: 'bayern',
  });
});

it('bietet unter G 12.1 die drei frühen Ausführungen an', () => {
  open();
  search('G 12.1');
  const variants = within(
    screen.getByRole('list', { name: 'Varianten G 12.1 · Schlepptenderlok' }),
  );
  expect(variants.getAllByRole('button', { name: / kaufen$/ })).toHaveLength(3);
  for (const model of [
    'Preußische G 12.1',
    'Elsaß-Lothringische G 12.1',
    'Sächsische XIII H (1917)',
  ])
    expect(
      variants.getByRole('button', { name: model + ' kaufen' }),
    ).toBeTruthy();
});
it('bietet die G 12 als eine Familie und jede Ausführung unter ihrem Wappen an', () => {
  open();
  search('G 12');
  fireEvent.click(
    screen.getByRole('button', { name: /^G 12 · Schlepptenderlok/ }),
  );
  const variants = screen.getByRole('list', {
    name: 'Varianten G 12 · Schlepptenderlok',
  });
  const badges = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  const models = [
    ['Preußen', 'Preußische G 12'],
    ['Baden', 'Badische G 12'],
    ['Württemberg', 'Württembergische G 12'],
    ['Sachsen', 'Sächsische XIII H'],
    ['Elsaß-Lothringen', 'Elsaß-Lothringische G 12'],
  ];
  expect(
    within(variants).getAllByRole('button', { name: / kaufen$/ }),
  ).toHaveLength(models.length);
  for (const [label, model] of models) {
    fireEvent.click(badges.getByRole('button', { name: label }));
    expect(
      screen.getByRole('button', { name: model + ' kaufen' }),
    ).toBeTruthy();
  }
});

it('bietet die T 18 gemeinsam und nach Verwaltung getrennt an', () => {
  open();
  search('T 18');
  const variants = screen.getByRole('list', {
    name: 'Varianten T 18 · Tenderlok',
  });
  expect(
    within(variants).getAllByRole('button', { name: / kaufen$/ }),
  ).toHaveLength(3);
  const badges = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(badges.getByRole('button', { name: 'Elsaß-Lothringen' }));
  expect(
    screen.getByRole('button', { name: 'Elsaß-Lothringische T 18 kaufen' }),
  ).toBeTruthy();
  fireEvent.click(badges.getByRole('button', { name: 'Württemberg' }));
  expect(
    screen.getByRole('button', { name: 'Württembergische T 18 kaufen' }),
  ).toBeTruthy();
  expect(
    screen.queryByRole('button', { name: 'Preußische T 18 kaufen' }),
  ).toBeNull();
});

it('bietet die P 8 gemeinsam und nach Verwaltung getrennt an', () => {
  open();
  search('P 8');
  const variants = screen.getByRole('list', {
    name: 'Varianten P 8 · Schlepptenderlok',
  });
  expect(
    within(variants).getAllByRole('button', { name: / kaufen$/ }),
  ).toHaveLength(4);
  const badges = within(screen.getByRole('group', { name: 'Bahnverwaltung' }));
  fireEvent.click(badges.getByRole('button', { name: 'Baden' }));
  expect(
    screen.getByRole('button', { name: 'Badische P 8 kaufen' }),
  ).toBeTruthy();
  expect(
    screen.queryByRole('button', { name: 'Preußische P 8 kaufen' }),
  ).toBeNull();
});

it.each(['7086', '7087'])('bestellt den sächsischen Vemgz %s', (number) => {
  const { latest } = open();
  search('Sächsischer Verschlagwagen');
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(number + ' kaufen$') }),
  );
  expect(latest.state.purchases[0]).toMatchObject({
    model: 'Vemgz · Sächsischer Verschlagwagen ' + number,
    administration: 'sachsen',
  });
});

it.each(['46954', '46770'])(
  'bestellt den sächsischen Omk(u) %s in der A6-Familie',
  (number) => {
    const { latest } = open();
    search('Omk');
    fireEvent.click(
      screen.getByRole('button', { name: /^Omk\[u\]\s+.*A6/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(number + '.* kaufen$') }),
    );
    expect(latest.state.purchases[0]).toMatchObject({
      model: 'Omk(u) · Sachsen ' + number,
      administration: 'sachsen',
    });
  },
);

it.each(['47673', '48083'])(
  'bestellt den sächsischen Ommk(u) %s in der A10-Familie',
  (number) => {
    const { latest } = open();
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(
      screen.getByRole('button', { name: /^Ommk\s+.*A10/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(number + '.* kaufen$') }),
    );
    expect(latest.state.purchases[0]).toMatchObject({
      model: 'Ommk(u) · Sachsen ' + number,
      administration: 'sachsen',
    });
  },
);

it.each(['26971', '36978'])(
  'bestellt den sächsischen Km %s in der A7-Familie',
  (number) => {
    const { latest } = open();
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(
      screen.getByRole('button', { name: /^Kr\s+.*A7/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(number + '.* kaufen$') }),
    );
    expect(latest.state.purchases[0]).toMatchObject({
      model: 'Km · Sachsen ' + number,
      administration: 'sachsen',
    });
  },
);

it.each(['47771', '47772'])(
  'bestellt den sächsischen Omk %s in der A1-Familie',
  (number) => {
    const { latest } = open();
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(
      screen.getByRole('button', { name: /^Omk\s+.*A1\b/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(number + '.* kaufen$') }),
    );
    expect(latest.state.purchases[0]).toMatchObject({
      model: 'Omk · Sachsen ' + number,
      administration: 'sachsen',
    });
  },
);
it.each(['600623', '600704'])(
  'bestellt den Wärmeschutzwagen %s bei Sachsen',
  (number) => {
    const { latest } = open();
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(
      screen.getByRole('button', { name: /^N\s+/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(number + '.* kaufen$') }),
    );
    expect(latest.state.purchases[0].model).toContain(number);
    expect(latest.state.purchases[0].administration).toBe('sachsen');
  },
);

it.each([
  ['Gm', 'ungebremst', '5952'],
  ['Gm', 'mit Bremserhaus', '5951'],
  ['N', 'ungebremst', '58211'],
  ['N', 'mit Bremserhaus', '57586'],
])(
  'bestellt %s aus Mecklenburg %s über die gemeinsame Gattung',
  (mark, brake, number) => {
    const { latest } = open();
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp('^' + mark + '\\s+'),
        expanded: false,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(
          '^' + mark + ' · Mecklenburg · II d 8 · ' + brake + ' kaufen$',
        ),
      }),
    );
    expect(latest.state.purchases[0].model).toContain(number);
    expect(latest.state.purchases[0].administration).toBe('mecklenburg');
  },
);
