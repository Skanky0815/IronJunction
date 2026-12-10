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
    expect(catalog.textContent).toContain('Schlepptenderlok G 8.1');
    expect(catalog.textContent).not.toContain('Abteilwagen');
    expect(
      within(catalog).queryAllByRole('button', { name: / kaufen$/ }),
    ).toHaveLength(0);
    fireEvent.click(screen.getByRole('tab', { name: 'Güterwagen' }));
    expect(catalog.textContent).not.toContain('Schlepptenderlok');
  });

  it('findet Varianten über alle Kategorien und meldet leere Treffer', () => {
    open();
    search('bc3');
    const variants = screen.getAllByRole('button', { name: / kaufen$/ });
    expect(variants).toHaveLength(1);
    expect(variants[0].getAttribute('aria-label')).toMatch(/^BC3 · /);
    search('kein solches fahrzeug');
    expect(
      screen.getByText('Keine passenden Fahrzeuge gefunden.'),
    ).toBeTruthy();
  });

  it('ordnet einen Variantentreffer seiner Familie zu und lässt die übrigen Varianten weg', () => {
    const families = catalogFamilies(
      offers(),
      'locomotive',
      'C3 · Abteilwagen III',
    );
    expect(families).toHaveLength(1);
    expect(families[0].title).toBe('Dreiachsige Abteilwagen');
    expect(families[0].offers.map((o) => o.label)).toEqual([
      'C3 · Abteilwagen III. Klasse',
    ]);
  });

  it('zeigt Bild und Daten einer Ausführung im Popup, bei Loks mit Zuglast', () => {
    open();
    search('G 8.1');
    fireEvent.click(screen.getByRole('button', { name: /^Details zu G 8\.1/ }));
    const dialog = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
    expect(dialog.textContent).toMatch(/Zuglast im Spiel.*etwa \d/);
    expect(dialog.querySelector('img, svg, canvas')).not.toBeNull();
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Fahrzeugdetails schließen' }),
    );
    search('Omk');
    fireEvent.click(screen.getByRole('button', { name: /^Details zu Omk/ }));
    const wagon = screen.getByRole('dialog', { name: 'Fahrzeugdetails' });
    expect(wagon.textContent).toContain('Ladegewicht');
    expect(wagon.textContent).toContain('Waren im Spiel');
  });
});
