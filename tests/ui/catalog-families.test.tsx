import { expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderShell } from './harness';

function openCatalog() {
  renderShell();
  fireEvent.click(screen.getByRole('button', { name: 'Menü' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fahrzeugkatalog' }));
  const scope = within(screen.getByRole('dialog', { name: 'Fahrzeugkatalog' }));
  fireEvent.click(scope.getByRole('tab', { name: 'Wagen · Person' }));
  return scope;
}

it('groups the compartment coaches into two families and changes the complete detail', () => {
  const scope = openCatalog();
  const list = within(scope.getByRole('list', { name: 'Bauarten' }));
  fireEvent.click(list.getByRole('button', { name: /^CC\s+D.I.23/ }));
  expect(scope.getByRole('article', { name: 'CC' })).toBeTruthy();
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'abc4' },
  });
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
  expect(scope.queryByRole('article', { name: 'CC' })).toBeNull();
  fireEvent.click(list.getByRole('button', { name: /^AB3\s+I 5a/ }));
  expect(
    scope.getAllByRole('option').map((o) => o.getAttribute('value')),
  ).toEqual(['ab3', 'b3', 'bc3', 'c3', 'd3']);
});

it.each([
  ['C3', 'c3'],
  ['BC3', 'bc3'],
  ['ABC4', 'abc4'],
  ['CC', 'cc'],
  ['C4 Sa 11', 'sax3322'],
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
  expect(
    (
      scope.getByRole('combobox', {
        name: 'Bauart',
      }) as HTMLSelectElement
    ).value,
  ).toBe(key);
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

it('groups the corridor coaches and identifies provisional B4ü reference values', () => {
  const scope = openCatalog();
  fireEvent.click(scope.getByRole('button', { name: /^AB4ü\s+I.a.2a/ }));
  expect(
    scope.getAllByRole('option').map((o) => o.getAttribute('value')),
  ).toEqual([
    'ab4u',
    'b4u',
    'bc4u',
    'c4u',
    'sax09',
    'sax10',
    'sax250',
    'sax1808',
    'sax64',
    'sax1047',
    'sax24',
    'sax959',
    'sax961',
  ]);
  fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
    target: { value: 'b4u' },
  });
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
    fireEvent.click(scope.getByRole('button', { name: /^AB4ü\s+I.a.2a/ }));
    fireEvent.change(scope.getByRole('combobox', { name: 'Bauart' }), {
      target: { value: key },
    });
    const detail = scope.getByRole('article', { name: mark });
    const portrait = within(detail).getByRole('img', {
      name: `Seitenansicht: ${mark} · ${classes}`,
    });
    expect(portrait.querySelector('canvas')).not.toBeNull();
    expect(portrait.tagName).toBe('DIV');
    expect(scope.getAllByRole('option')).toHaveLength(13);
  },
);

it('behält beim Länderwechsel die Lokgruppe im Katalog bei', () => {
  const scope = openCatalog();
  const tab = scope.getByRole('tab', { name: 'Loks · T' });
  fireEvent.click(tab);
  fireEvent.click(scope.getByRole('button', { name: 'Baden' }));
  expect(tab.getAttribute('aria-selected')).toBe('true');
  expect(scope.getByRole('article').textContent).toMatch(/VI [bc]\b/);
  fireEvent.click(scope.getByRole('button', { name: 'Württemberg' }));
  expect(tab.getAttribute('aria-selected')).toBe('true');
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
