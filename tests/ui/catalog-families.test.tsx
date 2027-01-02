import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

function openCatalog() {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Reisezugwagen' }));
  return scope;
}

const optionValues = (scope: ReturnType<typeof openCatalog>) =>
  scope.getAllByRole('option').map((o) => o.getAttribute('value'));

it('gliedert die Reisezugwagen nach Bauform und wechselt die vollständigen Angaben', () => {
  const scope = openCatalog();
  const section = (name: string) => within(scope.getByRole('list', { name }));
  expect(section('Speisewagen').getAllByRole('button')).toHaveLength(2);
  const compartments = section('Abteilwagen');
  expect(compartments.getByRole('button', { name: /^C3 .*I 18/ })).toBeTruthy();
  fireEvent.click(compartments.getByRole('button', { name: /^ABC4 / }));
  const detail = scope.getByRole('article', { name: 'ABC4' });
  expect(
    within(detail).getByRole('img', {
      name: 'Seitenansicht: ABC4 · I./II./III. Klasse',
    }),
  ).toBeTruthy();
  for (const text of [
    'vier Aborten',
    '18,55 m',
    'ABCC · D.I.22',
    '12,25 m',
    '34 t (Annahme)',
    '37.400 M',
  ])
    expect(detail.textContent).toContain(text);
  expect(
    section('Schlaf- und Gesellschaftswagen').getAllByRole('button'),
  ).toHaveLength(3);
});

it.each([
  ['C3', 'c3'],
  ['BC3', 'bc3'],
  ['ABC4', 'abc4'],
  ['CC', 'cc'],
  ['AB4', 'ab4'],
  ['AB4ü', 'ab4u'],
  ['B4ü', 'b4u'],
  ['BC4ü', 'bc4u'],
  ['C4ü', 'c4u'],
])('finds %s and selects its exact family member', (query, key) => {
  const scope = openCatalog();
  fireEvent.change(scope.getByRole('searchbox', { name: 'Bauart suchen' }), {
    target: { value: query },
  });
  const picker = scope.queryByRole('combobox', { name: 'Bauart' });
  if (picker) expect(optionValues(scope)).toContain(key);
  expect(scope.getByRole('article', { name: query })).toBeTruthy();
});

it('keeps the existing portrait canvas when the query still selects the same model', () => {
  const scope = openCatalog(),
    search = scope.getByRole('searchbox', { name: 'Bauart suchen' });
  fireEvent.change(search, { target: { value: 'ABC4' } });
  const image = scope.getByRole('img', {
    name: 'Seitenansicht: ABC4 · I./II./III. Klasse',
  });
  const canvas = image.querySelector('canvas');
  expect(canvas).not.toBeNull();
  fireEvent.change(search, { target: { value: 'abc4' } });
  expect(
    scope
      .getByRole('img', { name: 'Seitenansicht: ABC4 · I./II./III. Klasse' })
      .querySelector('canvas'),
  ).toBe(canvas);
});

it('führt die AB4ü mehrerer Bahnen als Varianten und kennzeichnet Annahmen beim B4ü', () => {
  const scope = openCatalog();
  fireEvent.click(scope.getByRole('button', { name: /^AB4ü / }));
  expect(optionValues(scope)).toEqual(['bay01', 'bay08', 'ab4u']);
  fireEvent.click(scope.getByRole('button', { name: /^B4ü / }));
  const detail = scope.getByRole('article', { name: 'B4ü' });
  expect(detail.textContent).toContain('B4ü Pr 20');
  expect(detail.textContent).toContain('20,4 m (Annahme)');
  expect(detail.textContent).toContain('Beschaffbar');
});

it('finds a corridor coach by its historical building pattern', () => {
  const scope = openCatalog();
  fireEvent.change(scope.getByRole('searchbox', { name: 'Bauart suchen' }), {
    target: { value: 'I.a.5b' },
  });
  expect(scope.getByRole('article', { name: 'BC4ü' })).toBeTruthy();
});

it.each([
  ['ab4u', 'AB4ü', 'I./II. Klasse'],
  ['b4u', 'B4ü', 'II. Klasse'],
  ['bc4u', 'BC4ü', 'II./III. Klasse'],
  ['c4u', 'C4ü', 'III. Klasse'],
  [
    'sax961',
    'ABC4ü',
    'Sächsischer Mitteleinstieg mit elektrischer Beleuchtung',
  ],
  ['sax959', 'ABC4ü', 'Sächsischer Schnellzugwagen mit Mitteleinstieg'],
  ['sax24', 'A4ü', 'Sächsischer Gesellschaftswagen 1901'],
  ['sax1047', 'ABCCü', 'Sächsischer Schnellzugwagen mit Schlafabteilung'],
  ['sax64', 'ABBü', 'Sächsischer Schnellzugwagen I./II. Klasse 1913'],
  ['sax1808', 'C4ü', 'Sächsischer Schnellzugwagen III. Klasse'],
])(
  'uses the shared modular portrait for corridor family member %s',
  (key, mark, classes) => {
    const scope = openCatalog();
    fireEvent.click(
      scope.getByRole('button', { name: new RegExp(`^${mark} `) }),
    );
    const picker = scope.queryByRole('combobox', { name: 'Bauart' });
    if (picker) fireEvent.change(picker, { target: { value: key } });
    const detail = scope.getByRole('article', { name: mark });
    const portrait = within(detail).getByRole('img', {
      name: `Seitenansicht: ${mark} · ${classes}`,
    });
    expect(portrait.querySelector('canvas')).not.toBeNull();
    expect(portrait.tagName).toBe('DIV');
  },
);

it('behält beim Länderwechsel die Lokgruppe im Katalog bei', () => {
  const scope = openCatalog();
  const loks = () => scope.getByRole('tab', { name: 'Loks · T' });
  fireEvent.click(loks());
  fireEvent.click(scope.getByRole('button', { name: 'Baden' }));
  expect(loks().getAttribute('aria-selected')).toBe('true');
  expect(scope.getByRole('article').textContent).toMatch(/VI [bc]\b/);
  fireEvent.click(scope.getByRole('button', { name: 'Württemberg' }));
  expect(loks().getAttribute('aria-selected')).toBe('true');
  expect(scope.getByRole('article').textContent).toMatch(/T (5|9|18)\b/);
  fireEvent.click(scope.getByRole('button', { name: 'Preußen' }));
  expect(scope.getByText('Bahnverwaltung')).toBeTruthy();
  expect(scope.getByRole('article').textContent).toContain('Preußen');
});

it('findet frühere Sml-Bezeichnungen und trennt A4 von II d 5', () => {
  const scope = openCatalog();
  const search = (value: string) =>
    fireEvent.change(scope.getByRole('searchbox', { name: 'Bauart suchen' }), {
      target: { value },
    });
  search('Rungen- und Schienenwagen');
  expect(scope.getByRole('article', { name: 'Sml' })).toBeTruthy();
  search('II d 5 mit Bremserhaus');
  expect(
    scope.getByRole('radio', { name: 'mit Bremserhaus', checked: true }),
  ).toBeTruthy();
  search('A4');
  expect(
    scope.getByRole('article', { name: 'Sml (Ru)' }).textContent,
  ).toContain('A4');
  search('Oc');
  expect(scope.getByRole('article', { name: 'O' }).textContent).toContain(
    'Blatt 310 II',
  );
});

it('blendet leere Fahrzeuggruppen je Bahnverwaltung aus und behält die Wahl', () => {
  const scope = openCatalog();
  const tabs = () => scope.getAllByRole('tab').map((t) => t.textContent);
  fireEvent.click(scope.getByRole('button', { name: 'Elsaß-Lothringen' }));
  expect(tabs()).toEqual([
    'Loks · S',
    'Loks · G',
    'Loks · T',
    'Reisezugwagen',
    'Güterwagen',
    'Gepäckwagen',
  ]);
  expect(
    scope
      .getByRole('tab', { name: 'Reisezugwagen' })
      .getAttribute('aria-selected'),
  ).toBe('true');
  fireEvent.click(scope.getByRole('button', { name: 'Alle' }));
  expect(tabs()).toHaveLength(9);
  expect(
    scope
      .getByRole('tab', { name: 'Reisezugwagen' })
      .getAttribute('aria-selected'),
  ).toBe('true');
});

it('zeigt den Gm aus Elsaß-Lothringen ungebremst und mit Bremserhaus', () => {
  const scope = openCatalog();
  fireEvent.click(scope.getByRole('button', { name: 'Elsaß-Lothringen' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Güterwagen' }));
  fireEvent.click(scope.getByRole('button', { name: /^Gm / }));
  const detail = scope.getByRole('article', { name: 'Gm' });
  expect(
    scope.getByRole('radio', { name: 'ungebremst', checked: true }),
  ).toBeTruthy();
  expect(detail.textContent).toContain('1898');
  fireEvent.click(scope.getByRole('radio', { name: 'mit Bremserhaus' }));
  expect(detail.textContent).toContain('1899');
});

it('findet einen Wagen über die gezeigte Kurzbezeichnung', () => {
  const scope = openCatalog();
  fireEvent.change(scope.getByRole('searchbox', { name: 'Bauart suchen' }), {
    target: { value: 'C4ü Bay 11' },
  });
  expect(scope.getByRole('article', { name: 'C4ü' }).textContent).toContain(
    'Blatt 179',
  );
});
