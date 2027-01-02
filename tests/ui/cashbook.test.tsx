import { startStation } from '../../src/simulation/district';
import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { wagonPresentation } from '../../src/ui/catalog/wagon-presentation';
import { CashbookPanel } from '../../src/ui/ledger/CashbookDialog';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { book } from '../../src/simulation/ledger';
import { createWorld } from '../../src/simulation/world';
import { renderWithGame } from './harness';

function tab(name: string) {
  fireEvent.click(screen.getByRole('tab', { name }));
}

function search(text: string) {
  fireEvent.change(screen.getByLabelText('Fahrzeuge suchen'), {
    target: { value: text },
  });
}

function openVariant(name: string) {
  for (const family of document.querySelectorAll<HTMLButtonElement>(
    '.catalog-family > button',
  )) {
    if (family.getAttribute('aria-expanded') !== 'true')
      fireEvent.click(family);
    const hit = screen.queryByRole('button', { name });
    if (hit) return hit as HTMLButtonElement;
  }
  throw Error(`Variante fehlt: ${name}`);
}

describe('Kassenbuch', () => {
  it('shows the tabs, an empty journal and the opening balance', () => {
    renderWithGame((ctx) => <CashbookPanel ctx={ctx} />);
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
      'Kassenbuch',
      'Übersicht',
      'Fahrzeugkosten',
      'Beschaffung',
      'Kohle',
    ]);
    expect(screen.getByText(/Noch keine Buchungen/)).toBeTruthy();
    tab('Übersicht');
    expect(screen.getByText('Kassenbestand').nextSibling?.textContent).toBe(
      '25.000,00 M',
    );
  });

  it('lists the own fleet with purchase price and upkeep', () => {
    renderWithGame((ctx) => <CashbookPanel ctx={ctx} />);
    tab('Fahrzeugkosten');
    const table = screen.getByRole('table', {
      name: 'Kosten eigener Fahrzeuge',
    });
    expect(within(table).getAllByRole('row')).toHaveLength(1 + 7 + 1);
    expect(table.textContent).toContain('T 3 · 6101');
    expect(table.textContent).toContain('32.000 M');
  });

  it('buys a wagon, books it and lists it until the next transfer', () => {
    const { commands, latest } = renderWithGame((ctx) => (
      <CashbookPanel ctx={ctx} />
    ));
    tab('Beschaffung');
    search('G 8.1');
    const loco = screen.getByRole('button', {
      name: 'Preußische G 8.1 kaufen',
    });
    expect((loco as HTMLButtonElement).disabled).toBe(true);
    expect(loco.closest('li')!.textContent).toContain(
      'Kassenbestand reicht nicht.',
    );
    search('Omk');
    fireEvent.click(
      screen.getByRole('button', { name: /^Omk\s+.*A1/, expanded: false }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Omk · A1 kaufen',
      }),
    );
    expect(commands.at(-1)).toMatchObject({ type: 'buyVehicle' });
    expect(latest.state.ledger.balance).toBe(20300);
    const pending = screen.getByRole('region', { name: 'Bestellte Fahrzeuge' });
    expect(pending.textContent).toContain('Omk 43101');
    tab('Kassenbuch');
    const journal = screen.getByRole('table', { name: 'Buchungen' });
    expect(within(journal).getAllByRole('row')[1].textContent).toContain(
      'Beschaffung',
    );
  });

  it.each([
    ['ab3', '19.800 M', 19800],
    ['b3', '18.700 M', 18700],
    ['bc3', '18.300 M', 18300],
    ['c3', '18.700 M', 18700],
    ['d3', '18.700 M', 18700],
    ['pw3', '15.800 M', 15800],
    ['sax241a', '35.800 M', 35800],
    ['sax241b', '35.800 M', 35800],
    ['pw4u', '35.800 M', 35800],
    ['pw4', '35.800 M', 35800],
    ['pwpost', '17.400 M', 17400],
    ['post', '16.500 M', 16500],
    ['post4u', '44.400 M', 44400],
    ['pw', '11.900 M', 11900],
    ['cc', '37.400 M', 37400],
    ['abc4', '37.400 M', 37400],
    ['ab4', '37.400 M', 37400],
    ['wueGep', '17.600 M', 17600],
    ['wueA', '22.000 M', 22000],
    ['wueB', '22.000 M', 22000],
    ['wueBOlive', '22.000 M', 22000],
    ['wueC', '22.000 M', 22000],
    ['wueCIV', '22.000 M', 22000],
    ['wueBC39', '22.000 M', 22000],
    ['badABBi96', '34.100 M', 34100],
    ['badCCi97', '33.000 M', 33000],
    ['badABBi99', '34.100 M', 34100],
    ['badABBi03', '34.100 M', 34100],
    ['badABCCi02', '34.100 M', 34100],
    ['badCCi99', '33.000 M', 33000],
    ['badCCi02', '33.000 M', 33000],
    ['wueC72', '22.000 M', 22000],
    ['wueE', '16.500 M', 16500],
    ['wueE4', '16.500 M', 16500],
    ['badBCi95', '16.500 M', 16500],
    ['badBi98', '16.500 M', 16500],
    ['badBi12', '16.500 M', 16500],
    ['badCid87', '16.500 M', 16500],
    ['badCi92', '16.500 M', 16500],
    ['badCi10', '16.500 M', 16500],
    ['badCi01', '16.500 M', 16500],
    ['badBCi11', '16.500 M', 16500],
    ['badDi11', '16.500 M', 16500],
    ['prBCi86', '11.000 M', 11000],
    ['prCi86', '11.000 M', 11000],
    ['prCi86b', '11.000 M', 11000],
    ['prDi86', '11.000 M', 11000],
    ['ci05', '16.500 M', 16500],
    ['di08', '16.500 M', 16500],
    ['bcl05', '9.200 M', 9200],
    ['cl06a', '9.100 M', 9100],
    ['gwl', '9.900 M', 9900],
    ['pwpostl', '9.000 M', 9000],
    ['cl06b', '9.100 M', 9100],
    ['bay01', '39.500 M', 39500],
    ['sax959', '46.600 M', 46600],
    ['sax961', '46.600 M', 46600],
    ['sax24', '46.600 M', 46600],
    ['sax1047', '46.600 M', 46600],
    ['sax64', '46.600 M', 46600],
    ['sax1808', '46.600 M', 46600],
    ['sax250', '35.200 M', 35200],
    ['pr1184', '22.000 M', 22000],
    ['bay1270', '23.100 M', 23100],
    ['sax503', '24.200 M', 24200],
    ['sax122', '24.200 M', 24200],
    ['sax10', '46.600 M', 46600],
    ['sax09', '46.600 M', 46600],
    ['bay08', '46.200 M', 46200],
    ['bay11', '44.600 M', 44600],
    ['bay06', '32.100 M', 32100],
    ['mffec3', '18.700 M', 18700],
    ['mffed3i', '22.000 M', 22000],
    ['mffepw3', '15.800 M', 15800],
    ['ab6u', '52.800 M', 52800],
    ['wl6u', '62.500 M', 62500],
    ['ab4u', '46.200 M', 46200],
    ['saxC95', '13.200 M', 13200],
    ['saxBC01', '14.300 M', 14300],
    ['b4u', '46.200 M', 46200],
    ['bc4u', '44.000 M', 44000],
    ['c4u', '44.000 M', 44000],
  ] as const)(
    'offers %s in the coach group and sends the purchase command',
    (key, price, amount) => {
      const state = createWorld();
      if (amount > 25000) book(state, 'Fracht', 200000, 'Testguthaben');
      const initialBalance = state.ledger.balance;
      const { commands, latest } = renderWithGame(
        (ctx) => <CashbookPanel ctx={ctx} />,
        state,
      );
      tab('Beschaffung');
      tab('Personen- und Gepäckwagen');
      expect(document.querySelectorAll('.catalog-family')).toHaveLength(19);
      const c = wagonClasses.find((c) => c.key === key)!;
      const { title, variant } = wagonPresentation(c);
      const button = openVariant(`${title} · ${variant} kaufen`);
      expect(button.closest('li')!.textContent).toContain(price);
      fireEvent.click(button);
      expect(commands.at(-1)).toEqual({ type: 'buyVehicle', model: c.model });
      expect(latest.state.ledger.balance).toBe(initialBalance - amount);
      expect(latest.state.purchases[0].model).toBe(c.model);
      expect((button as HTMLButtonElement).disabled).toBe(
        initialBalance - amount < amount,
      );
      expect(
        screen.getByRole('region', { name: 'Bestellte Fahrzeuge' }).textContent,
      ).toContain(
        new Map([
          ['mffec3', '486'],
          ['mffed3i', '508'],
          ['mffepw3', 'P 860'],
        ]).get(key) ?? c.mark,
      );
    },
  );

  it('switches the chart between hours and days and explains a column on hover', () => {
    const state = createWorld();
    book(state, 'Wasser', -7.27, 'Wasser · T 3');
    const { container } = renderWithGame(
      (ctx) => <CashbookPanel ctx={ctx} />,
      state,
    );
    tab('Übersicht');
    const chart = screen.getByTestId('ledger-chart');
    expect(chart.getAttribute('data-range')).toBe('hours');
    const bar = container.querySelector('.ledger-bar.expense')!;
    fireEvent.pointerEnter(bar.parentElement!);
    expect(screen.getByRole('status').textContent).toContain('Saldo -7,27 M');
    fireEvent.click(screen.getByRole('button', { name: 'Tage' }));
    expect(screen.getByTestId('ledger-chart').getAttribute('data-range')).toBe(
      'days',
    );
  });
});

it('bestellt einen Verbandswagen bei der ausgewählten Verwaltung', () => {
  const { commands, latest } = renderWithGame((ctx) => (
    <CashbookPanel ctx={ctx} />
  ));
  tab('Beschaffung');
  search('Omk');
  fireEvent.click(
    screen.getByRole('button', { name: /^Omk\s+.*A1/, expanded: false }),
  );
  fireEvent.change(
    screen.getByRole('combobox', { name: /Verwaltung für Omk/ }),
    { target: { value: 'bayern' } },
  );
  fireEvent.click(screen.getByRole('button', { name: 'Omk · A1 kaufen' }));
  expect(commands.at(-1)).toMatchObject({
    type: 'buyVehicle',
    administration: 'bayern',
  });
  expect(latest.state.purchases[0].administration).toBe('bayern');
  expect(
    screen.getByRole('region', { name: 'Bestellte Fahrzeuge' }).textContent,
  ).toContain('Bayern');
});

it.each([
  ['kleinwalde', null],
  ['falkenried', 'Lindenau'],
  ['westhafen', 'Kohleverladung'],
] as const)(
  'zeigt nur örtliche Kohlebansen und Bezugsquellen in %s',
  (id, source) => {
    const state = startStation(id, false);
    renderWithGame((ctx) => <CashbookPanel ctx={ctx} />, state);
    if (!source) {
      expect(screen.queryByRole('tab', { name: 'Kohle' })).toBeNull();
      return;
    }
    tab('Kohle');
    expect(
      screen.getByText('Bw · Bekohlung').parentElement?.textContent,
    ).toContain(source);
  },
  30000,
);

it.each([
  ['Mecklenburg', 'G 8 216', '9,4 t', '60 km/h'],
  ['Oldenburg', 'Gm 12 514', '9,3 t', '65 km/h'],
])(
  'zeigt den kurzen A2 von %s im Kaufdialog',
  (region, number, weight, speed) => {
    renderWithGame((ctx) => <CashbookPanel ctx={ctx} />);
    tab('Beschaffung');
    fireEvent.click(screen.getByRole('button', { name: region }));
    search('A2');
    fireEvent.click(openVariant('Details zu G · A2'));
    const detail = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
    for (const value of [number, weight, speed, 'ohne Bremserhaus'])
      expect(detail.textContent).toContain(value);
  },
);
