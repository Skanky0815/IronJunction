import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { createGame } from '../../src/simulation/fixed-timetable';
import { renderShell } from './harness';

const KEY = 'ironjunction.trainTemplates';

function click(name: string | RegExp, scope: HTMLElement = document.body) {
  fireEvent.click(within(scope).getByRole('button', { name }));
}

function dialog() {
  return screen.getByRole('dialog', { name: 'Zugvorlagen' });
}

function serviceRow(name: string) {
  const box = within(dialog()).getByRole('checkbox', { name });
  return box.closest('li') as HTMLElement;
}

function wagons() {
  const list = within(dialog()).getByRole('list', { name: 'Wagenfolge' });
  return within(list)
    .getAllByRole('listitem')
    .filter((li) => !li.classList.contains('is-loco'))
    .map((li) => li.textContent ?? '');
}

function openNew() {
  click('Zugvorlagen (Dev)');
  click('Neue Vorlage', dialog());
}

beforeEach(() => window.localStorage.removeItem(KEY));

function cards() {
  return [
    ...dialog().querySelectorAll<HTMLElement>('.template-card:not(.is-loco)'),
  ];
}

describe('Zugvorlagen-Werkzeug (Dev, #163)', () => {
  it('zeigt Lok und Wagen als Seitenansichten und tauscht Wagen per Drag-and-drop', () => {
    renderShell(createGame(), null);
    openNew();
    const strip = within(dialog()).getByRole('list', { name: 'Wagenfolge' });
    expect(strip.querySelectorAll('.vehicle-preview')).toHaveLength(3);
    expect(strip.querySelector('.is-loco')?.textContent).toContain('T 11');
    expect(wagons()[0]).toContain('Pw3');
    const [first, second] = cards();
    fireEvent.dragStart(first, {
      dataTransfer: { setData() {}, getData: () => '0' },
    });
    fireEvent.dragOver(second);
    fireEvent.drop(second, { dataTransfer: { getData: () => '0' } });
    expect(wagons()[0]).toContain('C3');
    expect(wagons()[1]).toContain('Pw3');
  });

  it('stellt Lok und Wagenfolge zusammen und zeigt Länge und Mängel', () => {
    renderShell(createGame(), null);
    openNew();
    expect(wagons()).toHaveLength(2);
    expect(screen.getByTestId('template-length').textContent).toContain(
      'Gesamtlänge',
    );
    const add = within(dialog()).getByRole('combobox', {
      name: 'Wagen hinzufügen',
    });
    fireEvent.change(add, { target: { value: 'g' } });
    click('Anhängen', dialog());
    expect(wagons()).toHaveLength(3);
    fireEvent.click(within(serviceRow('Personenzug')).getByRole('checkbox'));
    expect(
      within(serviceRow('Personenzug')).getByRole('alert').textContent,
    ).toContain('keine Reisenden');
    click(/^G · .* entfernen$/, dialog());
    click(/^C3 · .* nach vorn$/, dialog());
    expect(wagons()[0]).toContain('C3');
    expect(
      within(serviceRow('Personenzug')).getByRole('alert').textContent,
    ).toContain('Gepäckwagen');
    click(/^Pw3 · .* nach vorn$/, dialog());
    expect(within(serviceRow('Personenzug')).queryByRole('alert')).toBeNull();
  });

  it('gibt nur freigegebene Leistungen zur Zuweisung frei und merkt die Vorlage vor', () => {
    const game = renderShell(createGame(), null);
    openNew();
    const assign = () =>
      within(serviceRow('Personenzug')).getByRole('button', {
        name: 'Zuweisen',
      }) as HTMLButtonElement;
    expect(assign().disabled).toBe(true);
    expect(serviceRow('Personenzug').textContent).toContain(
      'Nicht freigegeben',
    );
    fireEvent.click(within(serviceRow('Personenzug')).getByRole('checkbox'));
    expect(assign().disabled).toBe(false);
    fireEvent.click(within(serviceRow('Schnellzug (D)')).getByRole('checkbox'));
    expect(serviceRow('Schnellzug (D)').textContent).toContain(
      'noch nicht unterstützt',
    );
    fireEvent.click(assign());
    expect(game.commands.at(-1)).toMatchObject({
      type: 'assignTrainFormation',
      service: 'passenger',
      formation: { locomotive: 'Preußische T 11', wagons: ['pw3', 'c3'] },
    });
    expect(screen.getByTestId('template-current').textContent).toContain(
      'ab nächstem Umlauf „Vorlage 1“',
    );
  });

  it('speichert Vorlagen im Browser und lädt sie wieder', () => {
    const first = renderShell(createGame(), null);
    openNew();
    const name = within(dialog()).getByRole('textbox', { name: 'Name' });
    fireEvent.change(name, { target: { value: 'P kurz' } });
    click('Speichern', dialog());
    expect(JSON.parse(window.localStorage.getItem(KEY)!)[0]).toMatchObject({
      name: 'P kurz',
      wagons: ['pw3', 'c3'],
    });
    first.unmount();
    renderShell(createGame(), null);
    click('Zugvorlagen (Dev)');
    expect(
      within(dialog()).getByRole('navigation', { name: 'Zugvorlagen' })
        .textContent,
    ).toContain('P kurz');
  });
});
