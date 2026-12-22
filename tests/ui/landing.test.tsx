import { afterEach, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { LandingPage } from '../../src/ui/landing/LandingPage';
import { wagonClasses } from '../../src/simulation/wagon-classes';

vi.mock('../../src/ui/landing/FleetPortrait', () => ({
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
vi.mock('../../src/ui/landing/SawmillPicture', () => ({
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

it('zeigt die drei Bahnhöfe mit ihrem eigenen Einstieg und beide Bierwagen', () => {
  render(<LandingPage />);
  for (const name of ['Kleinwalde', 'Falkenried', 'Westhafen']) {
    expect(
      screen
        .getByRole('link', { name: name + ' spielen' })
        .getAttribute('href'),
    ).toBe('./spiel.html?station=' + name.toLowerCase());
  }
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  for (const model of ['Bayerischer Bierwagen', 'Esslinger Bierwagen'])
    expect(screen.getByRole('img', { name: model })).toBeTruthy();
  const card = within(
    screen
      .getByRole('heading', { name: 'Bayerischer Bierwagen' })
      .closest('article')!,
  );
  fireEvent.click(card.getByRole('radio', { name: 'mit Bremserhaus' }));
  expect(
    card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
  ).toBe('true');
});
it.each([
  ['G', 'g', 'g'],
  ['Gml', 'gml', 'gmlcab'],
  ['Sml (Ru)', 'smlru', 'smlru'],
  ['Sml · Rungen- und Schienenwagen', 'smlpr', 'smlprcab'],
])(
  'behält Modell und Bremserhaus beim Variantenwechsel von %s',
  (title, plain, cab) => {
    render(<LandingPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
    const heading = screen.getByRole('heading', { name: title });
    const card = within(heading.closest('article')!);
    const group = card.getByRole('radiogroup');
    for (const [withCab, key] of [
      [false, plain],
      [true, cab],
    ] as const) {
      fireEvent.click(
        card.getByRole('radio', {
          name: withCab ? /mit Bremserhaus$/ : /ohne Bremserhaus$/,
        }),
      );
      expect(
        card.getByTestId('fleet-portrait').getAttribute('aria-label'),
      ).toBe(wagonClasses.find((c) => c.key === key)!.model);
      expect(
        card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
      ).toBe(String(withCab));
    }
    fireEvent.keyDown(group, { key: 'Home' });
    expect(
      card
        .getByRole('radio', { name: /ohne Bremserhaus$/ })
        .getAttribute('aria-checked'),
    ).toBe('true');
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(
      card
        .getByRole('radio', { name: /mit Bremserhaus$/ })
        .getAttribute('aria-checked'),
    ).toBe('true');
    expect(screen.getAllByRole('heading', { name: title })).toHaveLength(1);
  },
);

it('fasst die Bauarten unter Sml zusammen und zeigt den A11 nur einmal', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen
      .getByRole('heading', { name: 'Sml · Rungen- und Schienenwagen' })
      .closest('article')!,
  );
  for (const [name, key] of [
    [/Sachsen · Grau/, 'sax15grau'],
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

it('zeigt den II c 13 als eigene Bauart mit Bremserhaus neben dem G', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'G · II c 13' }).closest('article')!,
  );
  expect(card.queryByRole('radiogroup')).toBeNull();
  expect(card.getByTestId('fleet-portrait').getAttribute('aria-label')).toBe(
    wagonClasses.find((c) => c.key === 'iic13')!.model,
  );
  expect(screen.getAllByRole('heading', { name: 'G' })).toHaveLength(1);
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

it.each(['T 16.1', 'G 10', 'S 1'])(
  'zeigt die %s mit Bezugsquelle im Fuhrpark',
  (name) => {
    render(<LandingPage />);
    const heading = screen.getByRole('heading', { name });
    const card = within(heading.closest('article')!);
    expect(card.getByText('Erhältlich bei')).toBeTruthy();
    expect(card.getByText('Preußen')).toBeTruthy();
    expect(
      card.getByTestId('fleet-portrait').getAttribute('aria-label'),
    ).toContain(name);
  },
);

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
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const pg = within(
    screen.getByRole('heading', { name: 'Pwg' }).closest('article')!,
  );
  fireEvent.click(pg.getByRole('radio', { name: /Pwg Bay 06/ }));
  expect(pg.getByTestId('fleet-portrait').getAttribute('aria-label')).toContain(
    'Blatt 243.1',
  );
  for (const name of ['Ommk', 'Otmmk', 'SSml'])
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  expect(screen.queryByRole('combobox')).toBeNull();
});

it('introduces every Falkenried person with portrait, name, role and a quote as text', () => {
  render(<LandingPage />);
  const section = screen.getByRole('region', {
    name: 'Die Stimmen im Betriebsfunk.',
  });
  const cards = within(section).getAllByRole('article');
  expect(cards).toHaveLength(8);
  for (const [name, quote] of [
    ['Otto Krüger', 'Ick hol erst die beiden Leeren.'],
    ['Willi Böttcher', 'Erst muss hier was raus.'],
    ['Emil Kroll', 'Ein Wagen unter den Auslauf.'],
    ['Paul Ebert', 'Zwei Kisten für den Müller.'],
    ['Männe Schulze', 'Kohle nehm ick gern.'],
    ['Friedrich Lehmann', 'Hier Lindenau.'],
    ['Gustav Martens', 'Westhafen.'],
    ['Albrecht von Hagen', 'Der Begleitwagen hat seinen Platz.'],
  ]) {
    const card = cards.find((c) => c.textContent?.includes(name))!;
    expect(card.textContent).toContain(quote);
    expect(within(card).getByRole('img').getAttribute('alt')).toBeTruthy();
  }
});

it('übernimmt die Länge der gewählten Wagenvariante ins Fahrzeugblatt', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen.getByRole('heading', { name: 'Gml' }).closest('article')!,
  );
  for (const [label, key] of [
    ['mit Bremserhaus', 'gmlcab'],
    ['ohne Bremserhaus', 'gml'],
  ]) {
    fireEvent.click(card.getByRole('radio', { name: label }));
    const length = wagonClasses.find((c) => c.key === key)!.length;
    const value = card.getByText('Länge über Puffer').nextElementSibling;
    expect(value?.textContent).toContain(
      length.toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' m',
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
  const suppliers = (name: string) => {
    const card = screen.getByRole('heading', { name }).closest('article')!;
    const row = within(card).getByText('Erhältlich bei').nextElementSibling!;
    return Array.from(row.querySelectorAll('[data-railway]'), (badge) =>
      badge.getAttribute('data-railway'),
    );
  };
  expect(suppliers('VI c')).toEqual(['baden']);
  expect(suppliers('I TV')).toEqual(['sachsen']);
  expect(suppliers('R 3/3')).toEqual(['bayern']);
  expect(suppliers('D XI')).toEqual(['bayern']);
  expect(suppliers('PtL 2/2')).toEqual(['bayern']);
  expect(suppliers('S 3/6')).toEqual(['bayern']);
  expect(suppliers('T 3')).toEqual(['preussen']);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  fireEvent.click(screen.getByRole('radio', { name: /PwPostL Bay 06/ }));
  expect(screen.getByRole('img', { name: 'PwPostL Bay 06' })).toBeTruthy();
  expect(suppliers('GwL Bay 96')).toEqual(['bayern']);
  expect(screen.getByRole('img', { name: 'GwL Bay 96' })).toBeTruthy();
  expect(suppliers('Bayerische Lokalbahnwagen')).toEqual(['bayern']);
  expect(suppliers('Bayerische Schnellzugwagen')).toEqual(['bayern']);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  expect(suppliers('G')).toEqual([
    'preussen',
    'bayern',
    'sachsen',
    'wuerttemberg',
    'baden',
  ]);
  expect(suppliers('G · II c 13')).toEqual(['preussen']);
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
  expect(bank.getByLabelText('Erlaubnis: ⇢ Ausfahrt · hier')).toBeTruthy();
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
  const loads = (name: string) =>
    screen
      .getByRole('heading', { name })
      .closest('article')!
      .querySelector('.landing-fleet-goods')!;
  expect(loads('G').querySelector('[aria-label="Getreidesäcke"]')).toBeTruthy();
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
  expect(loads('X').querySelector('[aria-label="Schotter"]')).toBeTruthy();
  expect(loads('Pwg')).toBeNull();
  expect(loads('Bayerischer Bierwagen').textContent).toContain('Vorschau');
});

it('zeigt beide Ostbahnwagen als Varianten der vorhandenen O-Wagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Güterwagen' }));
  const card = within(
    screen
      .getByRole('heading', { name: 'O · Offene Güterwagen' })
      .closest('article')!,
  );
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
    expect(card.getByText(cab ? '7 t' : '6 t')).toBeTruthy();
    fireEvent.click(
      card.getByRole('radio', {
        name: cab ? /309 · mit Bremserhaus/ : /309 · ohne Bremserhaus/,
      }),
    );
    expect(
      card.getByTestId('fleet-portrait').getAttribute('data-brake-cab'),
    ).toBe(String(cab));
    expect(card.getByText(cab ? '7,3 t' : '6,2 t')).toBeTruthy();
  }
});

it('trennt bayerische Gepäck- und Postwagen auch nach dem Länderwechsel von Sitzwagen', () => {
  render(<LandingPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Reisezugwagen' }));
  const card = (name: string) =>
    within(screen.getByRole('heading', { name }).closest('article')!);
  for (const railway of ['Alle', 'Bayern', 'Alle']) {
    fireEvent.click(screen.getByRole('button', { name: railway }));
    for (const family of [
      'Bayerische Lokalbahnwagen',
      'Bayerische Schnellzugwagen',
    ]) {
      expect(card(family).getAllByRole('radio')).toHaveLength(3);
      expect(card(family).queryByRole('radio', { name: /Pw|GwL/ })).toBeNull();
    }
    const baggage = card('Vierachsige Gepäckwagen');
    if (railway === 'Alle')
      fireEvent.click(baggage.getByRole('radio', { name: /Pw4ü Bay 06/ }));
    expect(baggage.getByRole('img', { name: /Pw4ü Bay 06/ })).toBeTruthy();
    const mail = card('Bahnpostwagen');
    fireEvent.click(mail.getByRole('radio', { name: /PwPostL Bay 06/ }));
    expect(mail.getByRole('img', { name: 'PwPostL Bay 06' })).toBeTruthy();
    expect(
      card('GwL Bay 96').getByRole('img', { name: 'GwL Bay 96' }),
    ).toBeTruthy();
  }
});
