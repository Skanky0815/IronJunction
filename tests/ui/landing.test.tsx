import { afterEach, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { LandingPage } from '../../src/site/landing/LandingPage';
import { wagonClasses } from '../../src/simulation/wagon-classes';

vi.mock('../../src/site/landing/FleetPortrait', () => ({
  FleetPortrait: ({
    vehicle,
  }: {
    vehicle: { model: string; brakeCab?: boolean };
  }) => (
    <span
      data-testid="fleet-portrait"
      role="img"
      aria-label={vehicle.model}
      data-brake-cab={String(vehicle.brakeCab)}
    />
  ),
}));
vi.mock('../../src/site/landing/SawmillPicture', () => ({
  SawmillPicture: () => <span>Sägewerkansicht</span>,
}));
afterEach(cleanup);

it('kennzeichnet den Entwicklungsstand und führt von allen Spielaufrufen zum Spieleinstieg', () => {
  render(<LandingPage />);
  expect(screen.getByLabelText('Entwicklungsstand').textContent).toContain(
    'In Entwicklung · Spielbarer Prototyp',
  );
  const links = screen.getAllByRole('link', {
    name: /^(Jetzt spielen|Spielen)$/,
  });
  expect(links).toHaveLength(3);
  for (const link of links)
    expect(link.getAttribute('href')).toBe('./spiel.html');
});

it('zeigt die drei Bahnhöfe mit ihrem eigenen Einstieg und die Bierwagen', () => {
  render(<LandingPage />);
  for (const name of ['Kleinwalde', 'Falkenried', 'Westhafen']) {
    expect(
      screen
        .getByRole('link', { name: name + ' spielen' })
        .getAttribute('href'),
    ).toBe('./spiel.html?station=' + name.toLowerCase());
  }
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  for (const model of [
    'Bierwagen · Feldschlößchen Dresden',
    'Esslinger Bierwagen',
  ])
    expect(screen.getByRole('img', { name: model })).toBeTruthy();
  const card = within(
    screen.getByRole('heading', { name: 'BI' }).closest('article')!,
  );
  fireEvent.click(
    card.getByRole('radio', { name: 'Bierwagen · mit Bremserhaus' }),
  );
  expect(
    card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
  ).toBe('true');
});
it.each([
  ['G', 'g', 'g'],
  ['Gml', 'gml', 'gmlcab'],
  ['Sml (Ru)', 'smlru', 'smlru'],
  ['Sml', 'smlpr', 'smlprcab'],
])(
  'behält Modell und Bremserhaus beim Variantenwechsel von %s',
  (title, plain, cab) => {
    render(<LandingPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
    const heading = screen.getAllByRole('heading', { name: title })[0];
    const card = within(heading.closest('article')!);
    const group = card.getByRole('radiogroup');
    for (const [withCab, key] of [
      [false, plain],
      [true, cab],
    ] as const) {
      fireEvent.click(
        card.getByRole('radio', {
          name: withCab
            ? /^(?:A2|A9|A4|II d 5) · mit Bremserhaus$/
            : /ohne Bremserhaus$/,
        }),
      );
      expect(
        card.getByTestId('fleet-portrait').getAttribute('aria-label'),
      ).toBe(wagonClasses.find((c) => c.key === key)!.model);
      expect(
        card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
      ).toBe(String(withCab));
    }
    fireEvent.click(card.getByRole('radio', { name: /ohne Bremserhaus$/ }));
    fireEvent.keyDown(group, { key: 'Home' });
    expect(card.getAllByRole('radio')[0].getAttribute('aria-checked')).toBe(
      'true',
    );
    fireEvent.click(card.getByRole('radio', { name: /ohne Bremserhaus$/ }));
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(
      card
        .getByRole('radio', { name: /^(?:A2|A9|A4|II d 5) · mit Bremserhaus$/ })
        .getAttribute('aria-checked'),
    ).toBe('true');
    expect(screen.getAllByRole('heading', { name: title })).toHaveLength(1);
  },
);

it('fasst die Bauarten unter Sml zusammen und zeigt den A11 nur einmal', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Sml' }).closest('article')!,
  );
  for (const [name, key] of [
    [/15 t · Grau/, 'sax15grau'],
    [/Rm 47072/, 'saxRm12'],
    [/Rm 56298/, 'saxRm18'],
    [/Blatt 356/, 'bay356'],
    [/Blatt 358 I/, 'bay358'],
    [/A11/, 'sml'],
  ] as const) {
    fireEvent.click(card.getByRole('radio', { name }));
    expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
      wagonClasses.find((c) => c.key === key)!.model,
    );
  }
});

it('führt den II c 13 mit Bremserhaus als Bauart des G', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'G' }).closest('article')!,
  );
  fireEvent.click(
    card.getByRole('radio', { name: 'II c 13 · mit Bremserhaus' }),
  );
  expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
    wagonClasses.find((c) => c.key === 'iic13')!.model,
  );
  expect(card.getByTitle('Preußen')).toBeTruthy();
  expect(card.queryByTitle('Bayern')).toBeNull();
  for (const [name, key] of [
    [/G2 Nr. 322 · ungebremst/, 'sax322'],
    [/G3 Nr. 316 · ungebremst/, 'sax316'],
    [/Gm 14483 · ungebremst/, 'sax316gm98'],
    [/Gm 18133 · ungebremst/, 'sax316gm00'],
    [/Gm 18417 · ungebremst/, 'sax316gm'],
    [/G2 Nr. 322 · mit Bremserhaus/, 'sax322cab'],
    [/G3 Nr. 316 · mit Bremserhaus/, 'sax316cab'],
    [/Gm 70208 · mit Bremserhaus/, 'sax316gmcab'],
    [/Nr. 349 · ungebremst/, 'sax349'],
    [/Nr. 349 · mit offenem Bremsersitz/, 'sax349cab'],
  ] as const) {
    fireEvent.click(card.getByRole('radio', { name }));
    expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
      wagonClasses.find((c) => c.key === key)!.model,
    );
    expect(card.getByTitle('Sachsen')).toBeTruthy();
  }
});

it('wechselt Signalbilder unabhängig für Zugfahrt und Rangierfreigabe', () => {
  render(<LandingPage />);
  const main = screen.getByRole('group', {
    name: 'Signalstellung · Hauptsignal',
  });
  fireEvent.click(within(main).getByRole('button', { name: 'Langsamfahrt' }));
  expect(
    screen.getByRole('img', { name: 'Hauptsignal · Hp 2 · Langsamfahrt' }),
  ).toBeTruthy();
  const ground = screen.getByRole('group', {
    name: 'Signalstellung · Gleissperrsignal',
  });
  fireEvent.click(within(ground).getByRole('button', { name: 'Freigeben' }));
  expect(
    screen.getByRole('img', {
      name: 'Gleissperrsignal · Fahrverbot aufgehoben',
    }),
  ).toBeTruthy();
  expect(
    within(main)
      .getByRole('button', { name: 'Langsamfahrt' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
});

it.each([
  'T 16.1',
  'G 10',
  'S 1',
  'S 2',
  'P 7',
  'G 1',
  'G 2',
  'G 4.1',
  'G 4.2',
  'G 4.3',
  'G 5.4',
  'G 5.1',
  'P 10',
  'S 7',
  'S 3',
  'S 4',
  'S 5.1',
  'P 3.1',
  'P 1',
  'P 6',
  'P 2',
  'P 3.2',
  'P 4.1',
  'S 5.2',
  'S 6',
  'S 10',
  'S 10.1',
  'S 10.2',
])('zeigt die %s mit Bezugsquelle im Fuhrpark', (name) => {
  render(<LandingPage />);
  const heading = screen.getByRole('heading', { name });
  const card = within(heading.closest('article')!);
  expect(card.getByText('Erhältlich bei')).toBeTruthy();
  expect(card.getAllByText('Preußen').length).toBeGreaterThan(0);
  expect(
    card.getByTestId('fleet-portrait').getAttribute('aria-label'),
  ).toContain(name);
});

it('zeigt den BB pr 18 als eigene Gattung bei den Reisezugwagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'BB' }).closest('article')!,
  );
  expect(card.getByText('Preußen')).toBeTruthy();
});
it.each([
  [
    'CC',
    'C4 Pr 02',
    'C4 Pr 04',
    'C4 Pr 06',
    'C4 Pr 12',
    'C4 Pr 12a',
    'C4 Pr 18',
  ],
  ['BCC', 'BC4 Sa 97', 'BC4 Sa 13', 'BC4 Pr 05', 'BC4 Pr 07'],
  ['ABB', 'B4 Sa 97', 'B4 Sa 11'],
])('zeigt die %s nach Verwaltung und Baujahr auf einer Karte', (...names) => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const [title, ...labels] = names;
  const card = within(
    screen.getByRole('heading', { name: title }).closest('article')!,
  );
  const options = card.getAllByRole('radio');
  expect(options.map((o) => o.textContent).sort()).toEqual([...labels].sort());
  for (const option of options) {
    fireEvent.click(option);
    expect(option.getAttribute('aria-checked')).toBe('true');
    expect(
      card.getByText(
        option.textContent?.includes('Pr ') ? 'Preußen' : 'Sachsen',
      ),
    ).toBeTruthy();
  }
});
it('zeigt alle drei sächsischen C4 auf derselben Karte', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const one = screen.getByRole('radio', {
    name: /Sa 11 .*ein Zwischenabteil/,
  });
  const two = screen.getByRole('radio', {
    name: /Sa 11 .*zwei Zwischenabteile/,
  });
  const short = screen.getByRole('radio', { name: /^Sa 13/ });
  expect(short.closest('article')).toBe(two.closest('article'));
  expect(one.closest('article')).toBe(two.closest('article'));
  fireEvent.click(one);
  expect(one.getAttribute('aria-checked')).toBe('true');
});
it('zeigt Wagenfamilien mit umschaltbaren gemeinsamen Fahrzeugmodellen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const variants = screen.getAllByRole('radiogroup')[0];
  const options = within(variants).getAllByRole('radio');
  const card = within(variants.closest('article')!);
  const previousModel = card
    .getByTestId('fleet-portrait')
    .getAttribute('aria-label');
  fireEvent.click(options[1]);
  expect(
    card.getByTestId('fleet-portrait').getAttribute('aria-label'),
  ).not.toBe(previousModel);
  expect(screen.queryByRole('heading', { name: 'G 8.1' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Gepäckwagen' }));
  const pg = within(
    screen.getByRole('heading', { name: 'Pwg' }).closest('article')!,
  );
  fireEvent.click(pg.getByRole('radio', { name: /Blatt 243.1/ }));
  expect(pg.getByTestId('fleet-portrait').getAttribute('aria-label')).toContain(
    'Blatt 243.1',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  for (const name of ['Ommk', 'Otmmk', 'SSml'])
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  expect(screen.queryByRole('combobox')).toBeNull();
});

it('introduces Falkenried and Westhafen staff with portrait, name, role and a quote as text', () => {
  render(<LandingPage />);
  const section = screen.getByRole('region', {
    name: 'Die Menschen hinter den Meldungen.',
  });
  const cards = within(section).getAllByRole('article');
  expect(cards).toHaveLength(14);
  for (const [name, quote] of [
    ['Otto Krüger', 'Ick hol erst die beiden Leeren.'],
    ['Willi Böttcher', 'Erst muss hier was raus.'],
    ['Emil Kroll', 'Ein Wagen unter den Auslauf.'],
    ['Paul Ebert', 'Zwei Kisten für den Müller.'],
    ['Männe Schulze', 'Kohle nehm ick gern.'],
    ['Friedrich Lehmann', 'Hier Lindenau.'],
    ['Gustav Martens', 'Westhafen.'],
    ['Fritz Mertens', 'Wagen angekuppelt.'],
    ['Grete Aalbers', 'Heringe'],
    ['Hein Timm', 'Bleistift'],
    ['Lotte Wiese', 'Kartoffeln'],
    ['Bruno Fast', 'Kohle läuft'],
    ['Johann Bahr', 'Seemannsgewohnheit'],
    ['Minna Seidel', 'Kühlwagen zuerst'],
  ]) {
    const card = cards.find((c) => c.textContent?.includes(name))!;
    expect(card.textContent).toContain(quote);
    expect(within(card).getByRole('img').getAttribute('alt')).toBeTruthy();
  }
});

it('übernimmt das Ladegewicht der gewählten Wagenvariante ins Fahrzeugblatt', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Gml' }).closest('article')!,
  );
  for (const [label, key] of [
    ['A9 · mit Bremserhaus', 'gmlcab'],
    ['A9 · ohne Bremserhaus', 'gml'],
  ]) {
    fireEvent.click(card.getByRole('radio', { name: label }));
    const capacity = wagonClasses.find((c) => c.key === key)!.capacity;
    const value = card.getByText('Ladegewicht').nextElementSibling;
    expect(value?.textContent).toContain(
      capacity.toLocaleString('de-DE') + ' t',
    );
  }
});

it('blättert in der Galerie über beide Enden hinweg', () => {
  const { container } = render(<LandingPage />);
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => dialog.setAttribute('open', '');
  dialog.close = () => dialog.removeAttribute('open');
  fireEvent.click(
    screen.getByRole('button', { name: /Bild vergrößern: Ein Halt/ }),
  );
  expect(dialog.open).toBe(true);
  fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
  expect(dialog.textContent).toContain('5 / 5 · Feierabend');
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Nächstes Bild' }),
  );
  expect(dialog.textContent).toContain('1 / 5 · Ein Halt');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Schließen' }));
  expect(dialog.open).toBe(false);
});

it('zeigt die Hoheitszeichen der anbietenden Bahnen auf den Fahrzeugblättern', () => {
  render(<LandingPage />);
  const suppliers = (name: string, pattern?: string) => {
    const card = screen
      .getAllByRole('heading', { name })
      .map((h) => h.closest('article')!)
      .find(
        (a) => !pattern || a.querySelector('p')?.textContent?.includes(pattern),
      )!;
    const row = within(card).getByText('Erhältlich bei').nextElementSibling!;
    return Array.from(row.querySelectorAll('[data-railway]'), (badge) =>
      badge.getAttribute('data-railway'),
    );
  };
  expect(suppliers('T 5')).toEqual(['wuerttemberg']);
  expect(suppliers('VI b')).toEqual(['baden']);
  expect(suppliers('VI c')).toEqual(['baden']);
  expect(suppliers('I TV')).toEqual(['sachsen']);
  expect(suppliers('Gt 2×4/4')).toEqual(['bayern']);
  expect(suppliers('D II')).toEqual(['bayern']);
  expect(suppliers('R 3/3')).toEqual(['bayern']);
  expect(suppliers('D XI')).toEqual(['bayern']);
  expect(suppliers('PtL 2/2')).toEqual(['bayern']);
  expect(suppliers('G 5/5')).toEqual(['bayern']);
  expect(suppliers('G 3/4 H')).toEqual(['bayern']);
  expect(suppliers('P 3/5 N')).toEqual(['bayern']);
  expect(suppliers('S 3/6')).toEqual(['bayern']);
  expect(suppliers('T 3')).toEqual(['preussen']);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  expect(suppliers('BCL')).toEqual(['bayern']);
  expect(suppliers('AB4ü', 'Blatt 77')).toEqual(['bayern']);
  fireEvent.click(screen.getByRole('button', { name: 'Postwagen' }));
  expect(suppliers('PwPostL')).toEqual(['bayern']);
  expect(screen.getByRole('img', { name: 'PwPostL Bay 06' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Gepäckwagen' }));
  expect(suppliers('GwL')).toEqual(['bayern']);
  expect(screen.getByRole('img', { name: 'GwL Bay 96' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  expect(suppliers('G')).toEqual(['sachsen']);
  fireEvent.click(
    screen.getByRole('radio', { name: 'II c 13 · mit Bremserhaus' }),
  );
  expect(suppliers('G')).toEqual(['preussen']);
  fireEvent.click(screen.getByRole('radio', { name: 'A2 · ohne Bremserhaus' }));
  expect(suppliers('G')).toEqual([
    'preussen',
    'bayern',
    'sachsen',
    'wuerttemberg',
    'baden',
    'mecklenburg',
    'oldenburg',
  ]);
});

it.each([
  [false, 'Fahrt'],
  [true, 'Langsamfahrt'],
] as const)(
  'verriegelt den Fahrweg an der Hebelbank für %s und zeigt %s',
  (branch, aspect) => {
    render(<LandingPage />);
    const bank = within(screen.getByRole('group', { name: 'Hebelbank' }));
    const points = bank.getByRole('button', { name: /^Weiche/ });
    const route = bank.getByRole('button', {
      name: `Fahrstraße Gleis ${branch ? 2 : 1}`,
    });
    const ground = bank.getByRole('button', { name: /^Sperrsignal/ });
    const main = bank.getByRole('button', { name: /^Hauptsignal/ });
    if (branch) fireEvent.click(points);
    expect(ground.hasAttribute('disabled')).toBe(true);
    fireEvent.click(route);
    expect(points.hasAttribute('disabled')).toBe(true);
    expect(main.hasAttribute('disabled')).toBe(true);
    fireEvent.click(ground);
    fireEvent.click(main);
    expect(main.textContent).toContain(aspect);
    expect(ground.hasAttribute('disabled')).toBe(true);
    fireEvent.click(main);
    expect(bank.getByRole('status').textContent).toContain(
      'Sperrsignal zurück',
    );
    expect(ground.getAttribute('data-next')).toBe('true');
    expect(route.getAttribute('data-next')).toBe('false');
    fireEvent.click(ground);
    expect(bank.getByRole('status').textContent).toContain(
      'Weiche zu entriegeln',
    );
    expect(route.getAttribute('data-next')).toBe('true');
    fireEvent.click(route);
    expect(points.hasAttribute('disabled')).toBe(false);
    expect(points.getAttribute('aria-pressed')).toBe(String(branch));
  },
);

it('wechselt mit der Kurbel die Erlaubnis und legt den Knebel zur Ausfahrt nach unten', () => {
  render(<LandingPage />);
  const bank = within(screen.getByRole('group', { name: 'Hebelbank' }));
  const crank = bank.getByRole('button', { name: /Ausfahrt nach Westhafen/ });
  fireEvent.click(crank);
  expect(bank.getByLabelText('Empfang: Westhafen · hier')).toBeTruthy();
  const route = bank.getByRole('button', { name: 'Fahrstraße Gleis 1' });
  fireEvent.click(route);
  expect(route.getAttribute('data-position')).toBe('backward');
  expect(
    bank.getByRole('button', { name: /Weiche/ }).hasAttribute('disabled'),
  ).toBe(true);
});

it('öffnet Details und zeigt nach der Bildauswahl wieder das ganze Bild', () => {
  const { container } = render(<LandingPage />);
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => dialog.setAttribute('open', '');
  fireEvent.click(
    screen.getByRole('button', { name: /Bild vergrößern: Ein Halt/ }),
  );
  const viewer = within(dialog);
  fireEvent.click(viewer.getByRole('button', { name: 'Details ansehen' }));
  fireEvent.click(viewer.getByRole('button', { name: 'Nächstes Bild' }));
  expect(viewer.getByRole('button', { name: 'Details ansehen' })).toBeTruthy();
  const quarry = viewer.getByRole('button', {
    name: 'Arbeit für die Rangierlok',
  });
  fireEvent.click(quarry);
  expect(quarry.getAttribute('aria-current')).toBe('true');
  expect(viewer.getByRole('button', { name: 'Details ansehen' })).toBeTruthy();
  expect(dialog.textContent).toContain('4 / 5 · Arbeit für die Rangierlok');
});

it('zeigt nur zulässige Waren und kennzeichnet die Biervorschau', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const loads = (name: string, variant = name === 'Nm' ? 'Kühlwagen' : '') =>
    screen
      .getAllByRole('heading', { name })
      .map((h) => h.closest('article')!)
      .find((a) => a.textContent?.includes(variant))!
      .querySelector('.landing-fleet-goods')!;
  expect(
    loads('Nm', 'Blatt 276').querySelector('[aria-label="Fisch"]'),
  ).toBeNull();
  for (const field of [loads('Gk'), loads('Nm', 'Blatt 276')])
    expect(field.querySelector('[aria-label="Rohmilch"]')).toBeTruthy();
  expect(loads('G').querySelector('[aria-label="Getreidesäcke"]')).toBeTruthy();
  expect(loads('G').querySelector('[aria-label="Malz"]')).toBeNull();
  fireEvent.click(
    screen.getByRole('radio', { name: 'II c 13 · mit Bremserhaus' }),
  );
  expect(loads('G').querySelector('[aria-label="Malz"]')).toBeTruthy();
  expect(loads('Nm').querySelector('[aria-label="Fisch"]')).toBeTruthy();
  expect(loads('Nm').textContent).not.toContain('Fisch');
  expect(loads('Nm').textContent).not.toContain('Seefisch');
  expect(loads('Fischwagen').querySelectorAll('svg')).toHaveLength(1);
  expect(
    loads('Fischwagen').querySelector('[aria-label="Fisch"] svg')?.innerHTML,
  ).toBe(loads('Nm').querySelector('[aria-label="Fisch"] svg')!.innerHTML);
  expect(loads('V').querySelector('[aria-label="Vieh"]')).toBeTruthy();
  expect(
    loads('Kr').querySelector('[aria-label="Gebrannter Kalk"]'),
  ).toBeTruthy();
  expect(loads('Nm').querySelector('[aria-label="Rohmilch"]')).toBeTruthy();
  expect(loads('Ot').querySelector('[aria-label="Kohle"]')).toBeTruthy();
  expect(loads('BI').querySelector('[aria-label="Bier"]')).toBeTruthy();
  fireEvent.click(
    screen.getByRole('radio', { name: 'Bierwagen · ohne Bremserhaus' }),
  );
  expect(loads('BI').textContent).toContain('Vorschau');
  fireEvent.click(screen.getByRole('button', { name: 'Bahndienstwagen' }));
  expect(loads('X').querySelector('[aria-label="Schotter"]')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Gepäckwagen' }));
  expect(loads('Pwg')).toBeNull();
});

it('zeigt beide Ostbahnwagen als Varianten der vorhandenen O-Wagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'O' }).closest('article')!,
  );
  for (const cab of [false, true]) {
    fireEvent.click(
      card.getByRole('radio', {
        name: cab
          ? /Kaiserstuhlbahn · mit Bremserhaus/
          : /Kaiserstuhlbahn · ohne Bremserhaus/,
      }),
    );
    expect(
      card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
    ).toBe(String(cab));
  }
  for (const name of [
    /Kokswagen Nr. 484 · ungebremst/,
    /Kokswagen Nr. 484 · mit offenem Bremsersitz/,
    /O3 Nr. 416 · ungebremst/,
    /O3 Nr. 416 · mit Bremserhaus/,
    /O2 Nr. 447 · ungebremst/,
    /O2 Nr. 447 · mit offenem Bremsersitz/,
  ]) {
    fireEvent.click(card.getByRole('radio', { name }));
    expect(card.getByRole('radio', { name }).getAttribute('aria-checked')).toBe(
      'true',
    );
  }
  expect(card.getByRole('radio', { name: /310 I ·/ })).toBeTruthy();
  expect(card.getByRole('radio', { name: /310 II ·/ })).toBeTruthy();
  for (const cab of [false, true]) {
    fireEvent.click(
      card.getByRole('radio', {
        name: cab ? /313 I · mit Bremserhaus/ : /313 I · ohne Bremserhaus/,
      }),
    );
    expect(
      card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
    ).toBe(String(cab));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain('Blatt 313 I');
    fireEvent.click(
      card.getByRole('radio', {
        name: cab ? /309 · mit Bremserhaus/ : /309 · ohne Bremserhaus/,
      }),
    );
    expect(
      card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
    ).toBe(String(cab));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain('Blatt 309');
  }
});

it('trennt Gepäck- und Postwagen auch nach dem Länderwechsel von Sitzwagen', () => {
  render(<LandingPage />);
  const card = (name: string) =>
    within(screen.getByRole('heading', { name }).closest('article')!);
  const show = (group: string) =>
    fireEvent.click(screen.getByRole('button', { name: group }));
  for (const railway of ['Alle', 'Bayern', 'Alle']) {
    show(railway);
    show('Reisezugwagen');
    expect(
      screen.queryByRole('heading', { name: /^(Pw|GwL|Post)/ }),
    ).toBeNull();
    expect(card('AB4ü').getAllByRole('radio')).toHaveLength(
      railway === 'Bayern' ? 2 : 3,
    );
    show('Gepäckwagen');
    const baggage = card('Pw4ü');
    if (railway === 'Alle')
      for (const [label, model] of [
        [/Sa 07/, /Pw4ü Sa 07/],
        [/Sa 18/, /Pw4ü Sa 18/],
        [/Blatt 231/, /Pw4ü Bay 06/],
      ]) {
        fireEvent.click(baggage.getByRole('radio', { name: label }));
        expect(baggage.getByRole('img', { name: model })).toBeTruthy();
      }
    expect(baggage.getByRole('img', { name: /Pw4ü Bay 06/ })).toBeTruthy();
    expect(card('GwL').getByRole('img', { name: 'GwL Bay 96' })).toBeTruthy();
    show('Postwagen');
    expect(
      card('PwPostL').getByRole('img', { name: 'PwPostL Bay 06' }),
    ).toBeTruthy();
  }
});

it('zeigt nur das gewählte Muster und sechs kompakte Angaben zum Güterwagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = screen.getByRole('heading', { name: 'Sml' }).closest('article')!;
  fireEvent.click(
    within(card).getByRole('radio', { name: 'Blatt 356 · mit Bremserhaus' }),
  );
  expect(card.querySelector('p')?.textContent).toBe(
    'Blatt 356 · mit Bremserhaus',
  );
  expect(
    Array.from(card.querySelectorAll('dt'), (dt) => dt.textContent),
  ).toEqual([
    'Gattungszeichen',
    'Gebaut ab',
    'Höchstgeschwindigkeit',
    'Ladegewicht',
    'Waren im Spiel',
    'Erhältlich bei',
  ]);
  const goods = card.querySelector('.landing-fleet-goods dd')!;
  expect(goods.textContent).toBe('');
  expect(goods.querySelectorAll('.goods-badge')).toHaveLength(2);
  expect(card.querySelector('[data-railway="bayern"] svg')).toBeTruthy();
  const kr = screen.getByRole('heading', { name: 'Kr' }).closest('article')!;
  expect(kr.textContent).not.toContain('Erhältlich bei');
});

it('begleitet den Einstieg, die Hebelbank, das Sägewerk und die erste Fahrt mit Albrecht', () => {
  render(<LandingPage />);
  for (const [section, words] of [
    [/Eisenbahnbetrieb in Deutschland/, /Guten Morgen/],
    [/An der Hebelbank/, /Zug aus Westhafen/],
    [/Vom Rundholz zum Brett/, /Stämme gehören/],
    [/Die Menschen hinter den Meldungen/, /Der Hering/],
    [/Fahrzeugverzeichnis/, /genügt die T 3/],
    [/Deine Schicht beginnt/, /andere Zugende/],
  ]) {
    const area = within(screen.getByRole('region', { name: section }));
    expect(area.getByText(/Albrecht von Hagen · Bahnaufsicht/)).toBeTruthy();
    expect(area.getByText(words)).toBeTruthy();
  }
  for (const link of screen.getAllByRole('link', { name: 'Mit Albrecht üben' }))
    expect(link.getAttribute('href')).toBe(
      './spiel.html?station=kleinwalde&tutorial=albrecht',
    );
});

it('wechselt Albrechts Spruch mit der Fahrzeuggruppe', () => {
  render(<LandingPage />);
  const fleet = within(
    screen.getByRole('region', { name: 'Fahrzeugverzeichnis' }),
  );
  fireEvent.click(fleet.getByRole('button', { name: 'Reisezugwagen' }));
  expect(fleet.getByText(/das Gepäck unter/)).toBeTruthy();
  fireEvent.click(fleet.getByRole('button', { name: 'Güterwagen' }));
  expect(fleet.getByText(/Der Begleitwagen hat seinen Platz/)).toBeTruthy();
});

it('zeigt die G 12.1 und die XIII H von 1917 auf einer eigenen Karte', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'G 12.1' }).closest('article')!,
  );
  for (const [label, model] of [
    ['Preußen', 'Preußische G 12.1'],
    ['Sachsen', 'Sächsische XIII H (1917)'],
  ]) {
    fireEvent.click(card.getByRole('radio', { name: label }));
    expect(card.getByRole('img', { name: model })).toBeTruthy();
  }
});

it('zeigt alle vier Länderbahnen auf derselben G-12-Karte', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'G 12' }).closest('article')!,
  );
  for (const [label, model] of [
    ['Preußen', 'Preußische G 12'],
    ['Baden', 'Badische G 12'],
    ['Württemberg', 'Württembergische G 12'],
    ['Sachsen', 'Sächsische XIII H'],
  ]) {
    fireEvent.click(card.getByRole('radio', { name: label }));
    expect(card.getByRole('img', { name: model })).toBeTruthy();
    expect(card.getByTitle(label)).toBeTruthy();
  }
});

it('wechselt zwischen drei T 18 auf einer Karte', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'T 18' }).closest('article')!,
  );
  expect(card.getByRole('img', { name: 'Preußische T 18' })).toBeTruthy();
  fireEvent.click(card.getByRole('radio', { name: 'Württemberg' }));
  expect(card.getByRole('img', { name: 'Württembergische T 18' })).toBeTruthy();
  expect(card.getByTitle('Württemberg')).toBeTruthy();
  fireEvent.click(card.getByRole('radio', { name: /Elsa/ }));
  expect(
    card.getByRole('img', { name: 'Elsaß-Lothringische T 18' }),
  ).toBeTruthy();
});

it('zeigt den preußischen Glaskasten bei der PtL 2/2', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'PtL 2/2' }).closest('article')!,
  );
  fireEvent.click(card.getByRole('radio', { name: 'Preußen' }));
  expect(
    card.getByRole('img', { name: 'Preußische T 2 (Glaskasten)' }),
  ).toBeTruthy();
  expect(card.getByTitle('Preußen')).toBeTruthy();
});

it('wechselt zwischen beiden P 8 auf einer Karte', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'P 8' }).closest('article')!,
  );
  expect(card.getByRole('img', { name: 'Preußische P 8' })).toBeTruthy();
  fireEvent.click(card.getByRole('radio', { name: 'Baden' }));
  expect(card.getByRole('img', { name: 'Badische P 8' })).toBeTruthy();
  expect(card.getByTitle('Baden')).toBeTruthy();
});

it.each(['XII H2', 'VIII V1'])(
  'zeigt die %s mit Sachsen als Bezugsquelle',
  (name) => {
    render(<LandingPage />);
    const card = within(
      screen.getByRole('heading', { name }).closest('article')!,
    );
    expect(card.getByText('Sachsen')).toBeTruthy();
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(name);
  },
);

it('wechselt die P 4.2 zwischen drei Verwaltungen', () => {
  render(<LandingPage />);
  const card = within(
    screen.getByRole('heading', { name: 'P 4.2' }).closest('article')!,
  );
  for (const [name, model] of [
    ['Mecklenburg', 'Mecklenburgische VII'],
    ['Oldenburg', 'Oldenburgische P 4.2'],
    ['Preußen', 'Preußische P 4.2'],
  ]) {
    fireEvent.click(card.getByRole('radio', { name }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(model);
    expect(card.getByTitle(name)).toBeTruthy();
  }
});
it('zeigt die sächsischen und preußischen Zweiachser bei den Abteilwagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const section = within(screen.getByRole('region', { name: 'Abteilwagen' }));
  for (const [title, variant] of [
    ['AB', 'pr 91 · I 9'],
    ['BC', 'pr 91'],
    ['C', 'pr 91 · I 11'],
    ['AB', 'pr 83 · I 4'],
    ['AB', 'pr 83 · I 9'],
    ['BC', 'pr 83 · I 11'],
    ['C', 'pr 83 · I 12'],
    ['C', 'pr 83 · I 10'],
    ['C', 'Sa 95'],
    ['BC', 'Sachsen 1901'],
  ]) {
    const card = within(
      section.getByRole('heading', { name: title }).closest('article')!,
    );
    fireEvent.click(card.getByRole('radio', { name: variant }));
    expect(card.getByText(variant, { selector: 'p' })).toBeTruthy();
    expect(
      card.getByText(variant.startsWith('pr') ? 'Preußen' : 'Sachsen'),
    ).toBeTruthy();
  }
});

it.each([
  ['Bi', 'bad 12'],
  ['ABBi', 'bad 99 · Baden · Blatt 22'],
  ['ABBi', 'bad 03 · Baden · Blatt 23'],
  ['ABCCi', 'bad 02 · Baden · Blatt 24'],
  ['CCi', 'bad 99 · Baden · Blatt 26'],
  ['CCi', 'bad 02 · Baden · Blatt 27'],
  ['Cid', 'Cid 87'],
  ['Ci', 'bad 01'],
  ['BCi', 'bad 11'],
  ['ABi', 'pr 96 · Bühne und Vorbau'],
  ['ABi', 'pr 96 · Vorbauten'],
  ['ABi', 'pr 84'],
  ['ABi', 'pr 91'],
  ['Ci', 'pr 91'],
  ['BCi', 'pr 91 · Bühnen'],
  ['BCi', 'pr 91 · Vorbauten'],
  ['BCi', 'pr 86 · I 5'],
  ['Ci', 'pr 86 · I 9'],
  ['Di', 'pr 91 · I 8'],
  ['Di', 'pr 94 · I 8a'],
  ['Di', 'pr 86 · I 10'],
  ['BCi', 'pr 86'],
  ['Ci', 'pr 86'],
  ['Ci', 'pr 86b'],
  ['Di', 'pr 86'],
  ['Di', 'bad 11'],
  ['Ci', 'wü 05'],
  ['Di', 'wü 08'],
  ['Litera A', 'I./II. Klasse'],
  ['Litera B', 'II. Klasse · zitronengelb'],
  ['Litera B', 'II. Klasse · olivgrün'],
  ['Litera C', 'III. Klasse'],
  ['Litera C', 'IV. Klasse'],
  ['Litera E', 'Doppelfenster'],
  ['Litera E4', 'Umzeichnung'],
  ['BC', 'BC 39 · BCCi'],
  ['C4', 'C4 72 · Wü 99 · IV. Klasse'],
])('zeigt den Durchgangswagen %s %s', (title, variant) => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const section = within(
    screen.getByRole('region', { name: 'Durchgangs- und Schnellzugwagen' }),
  );
  const card = within(
    section.getByRole('heading', { name: title }).closest('article')!,
  );
  if (card.queryAllByRole('radio').length) {
    const option = card.getByRole('radio', { name: variant });
    fireEvent.click(option);
    expect(option.getAttribute('aria-checked')).toBe('true');
  }
  expect(card.getByText(variant, { selector: 'p' })).toBeTruthy();
  expect(
    card.getByText(
      variant.startsWith('pr')
        ? 'Preußen'
        : variant.startsWith('bad') || variant === 'Cid 87'
          ? 'Baden'
          : 'Württemberg',
    ),
  ).toBeTruthy();
});

it('zeigt je Bahnverwaltung nur besetzte Fahrzeuggruppen', () => {
  render(<LandingPage />);
  const filter = within(screen.getByRole('group', { name: 'Fahrzeuggruppe' }));
  const names = () =>
    filter.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
  const counts = () =>
    filter
      .getAllByRole('button')
      .map((button) => Number(button.textContent?.match(/\((\d+)\)$/)?.[1]));
  const checkTotal = () => {
    const sum = counts().reduce((a, b) => a + b, 0);
    expect(
      screen.getByRole('heading', {
        name: 'Fahrzeugverzeichnis (' + sum + ')',
      }),
    ).toBeTruthy();
  };
  checkTotal();
  expect(names()).toEqual([
    'Lokomotiven',
    'Reisezugwagen',
    'Güterwagen',
    'Gepäckwagen',
    'Postwagen',
    'Bahndienstwagen',
  ]);
  fireEvent.click(filter.getByRole('button', { name: 'Güterwagen' }));
  fireEvent.click(screen.getByRole('button', { name: 'Oldenburg' }));
  expect(names()).toEqual([
    'Lokomotiven',
    'Reisezugwagen',
    'Güterwagen',
    'Postwagen',
  ]);
  checkTotal();
  const area = within(
    screen.getByRole('region', { name: 'Fahrzeugverzeichnis' }),
  );
  expect(counts()[2]).toBe(area.getAllByRole('article').length);
  expect(area.getByRole('status').textContent).toContain(
    '2 Einträge · 2 Ausführungen',
  );
  expect(screen.getByRole('heading', { name: 'Gm' })).toBeTruthy();
  fireEvent.click(filter.getByRole('button', { name: 'Lokomotiven' }));
  expect(screen.getByRole('heading', { name: 'P 4.2' })).toBeTruthy();
});

it('zeigt die sächsischen Privatkesselwagen als Varianten von P', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'P' }).closest('article')!,
  );
  for (const name of [
    'Spirituswagen',
    'Löbtauer Spritfabrik',
    'Nicolae Feher',
    'Görlitz 1918',
    'DEA',
    'Rositzer Zuckerraffinerie',
    'Insp. Kfw.',
    'Jacques Paucker',
  ]) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(name) }));
    expect(card.getByTitle('Sachsen')).toBeTruthy();
    expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
      'P · ' + name,
    );
  }
});
it('zeigt beide sächsischen SSml als Varianten des Schienenwagens', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'SSml' }).closest('article')!,
  );
  for (const number of ['35427', '35453']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});
it('zeigt beide sächsischen Vemgz als Varianten des Verschlagwagens', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Vemgz' }).closest('article')!,
  );
  for (const number of ['7086', '7087']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});
it('zeigt beide sächsischen Omk[u] als Varianten des A6', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Omk[u]' }).closest('article')!,
  );
  for (const number of ['46954', '46770']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});

it('zeigt beide sächsischen Ommk als Varianten des A10', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Ommk' }).closest('article')!,
  );
  for (const number of ['47673', '48083']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});

it('zeigt beide sächsischen Kr als Varianten des A7', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Kr' }).closest('article')!,
  );
  for (const number of ['26971', '36978']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});

it('zeigt beide sächsischen Omk als Varianten des A1', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Omk' }).closest('article')!,
  );
  for (const number of ['47771', '47772']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});
it('zeigt beide sächsischen Wärmeschutzwagen als Varianten', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'N' }).closest('article')!,
  );
  for (const number of ['600623', '600704']) {
    fireEvent.click(card.getByRole('radio', { name: new RegExp(number) }));
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(number);
  }
});

it('zeigt bayerische Privatwagen in der P-Familie und trennt die beiden Bauzustände', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'P' }).closest('article')!,
  );
  for (const [label, model] of [
    [/401.*502070/, 'P · Bayern 401 · 502070'],
    [/402.*502041/, 'P · Bayern 402 · 502041'],
    [/408.*502064.*1894/, 'P · Topfwagen 408 · 502064 (1894)'],
    [/408.*502064.*1903/, 'P · Topfwagen 408 · 502064 (1903)'],
    [/409 II.*502996/, 'P · Topfwagen 409 II · 502996 (1908)'],
    [/176.*502 254/, 'P · Pfalzbahn 176 · Lu 502 254 · Studie'],
  ] as const) {
    fireEvent.click(card.getByRole('radio', { name: label }));
    expect(card.getByTitle('Bayern')).toBeTruthy();
    expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
      model,
    );
  }
  expect(card.queryByRole('radio', { name: /Berlin|BASF/ })).toBeNull();
});
