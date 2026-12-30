import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { offers, purchasedVehicle } from '../../src/simulation/procurement';
import { level as neighbourReview } from '../../src/test-levels/levels/nachbarbetrieb-vorschau';
import { formationReviewState } from '../../src/test-levels/levels/zugbildung';
import { scenarios } from '../helpers/scenarios';
import { openNeighbour, renderShell } from './harness';

function lightEngine() {
  const state = loadingWorld();
  const c = state.consists.find((c) => c.id === 'c1')!;
  c.path = [{ edgeId: 'g4', direction: 1 }];
  c.head = 300;
  return state;
}

function openOwnTransfer(neighbour: string) {
  const tile = openNeighbour(neighbour).querySelector(
    '.freight-request',
  ) as HTMLElement;
  fireEvent.click(
    within(tile).getByRole('button', { name: /(öffnen|Rückfahrt planen)$/ }),
  );
}

describe('Übergabe über die gewählte Lok', () => {
  it('bietet die Vorbereitung nur am stehenden Rangierverband auf Übergabegleisen an', () => {
    renderShell();
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    expect(within(nav).queryByRole('button', { name: 'Übergaben' })).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Übergabe vorbereiten' }),
    ).toBeNull();
  });

  it('öffnet ohne Lok-Dropdown und Bestands-Tabs die Prüfung des gewählten Zuges', () => {
    renderShell(formationReviewState());
    fireEvent.click(
      screen.getByRole('button', { name: 'Übergabe vorbereiten' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Übergabe' });
    expect(within(dialog).queryByRole('combobox')).toBeNull();
    expect(within(dialog).queryByRole('tab')).toBeNull();
    expect(dialog.textContent).toContain('G 41204');
    fireEvent.click(within(dialog).getByRole('radio', { name: 'Lindenau' }));
    expect(dialog.textContent).toContain('Zugbildung nach Lindenau');
    const fee = within(
      within(dialog).getByRole('group', { name: 'Übergabekosten' }),
    ).getByText('−100 M', { selector: 'b' });
    expect(fee.className).toBe('transfer-cost');
  });

  it('startet eine Lz erst nach Bestätigung und kann sie über die Lok abmelden', () => {
    const game = renderShell(lightEngine());
    fireEvent.click(
      screen.getByRole('button', { name: 'Übergabe vorbereiten' }),
    );
    expect(game.latest.state.transfers.trips).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Übergabe anmelden' }));
    expect(game.commands.at(-1)).toMatchObject({
      type: 'departTransfer',
      neighbourId: 'westhafen',
      consistId: 'c1',
    });
    expect(screen.queryByRole('dialog', { name: 'Übergabe' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Übergabe öffnen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Übergabe abmelden' }));
    expect(game.latest.state.transfers.trips).toHaveLength(0);
  });

  it('erklärt offene Wagenarbeiten vor der Anmeldung', () => {
    const state = scenarios.t3WithOpenWagonsAtGravelWorks();
    const train = state.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    train.path = [{ edgeId: 'g3', direction: 1 }];
    train.head = 300;
    renderShell(state);
    const button = screen.getByRole('button', {
      name: 'Übergabe vorbereiten',
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.title).toContain('Wagenaufträge zuerst abschließen');
  });

  it('öffnet die ausgewählte eigene Lok statt der ersten Lok im Bestand', () => {
    const state = formationReviewState();
    const c = structuredClone(state.consists.find((c) => c.id === 'c1')!);
    state.vehicles['lok-zwei'] = {
      ...state.vehicles['lok-01'],
      id: 'lok-zwei',
      number: 'Zweite Lok',
    };
    Object.assign(c, {
      id: 'c-zwei',
      vehicleIds: ['lok-zwei'],
      path: [{ edgeId: 'g4', direction: 1 }],
      head: 200,
    });
    state.consists.push(c);
    const game = renderShell(state, 'lok-zwei');
    fireEvent.click(
      screen.getByRole('button', { name: 'Übergabe vorbereiten' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Übergabe' });
    expect(dialog.textContent).toContain('Zweite Lok');
    expect(dialog.textContent).not.toContain('G 41204');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Übergabe starten' }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'departTransfer',
      consistId: 'c-zwei',
    });
  });
});

describe('Rückfahrt der konkreten Übergabe', () => {
  it('zeigt im angebotenen Rückzug nur die tatsächlich mitgenommenen Wagen', () => {
    const state = neighbourReview.build();
    state.paused = false;
    const game = renderShell(state);
    openOwnTransfer('Lindenau');
    const dialog = screen.getByRole('dialog', { name: 'Übergabe' });
    expect(dialog.textContent).toMatch(/Sollabfahrt\s+zurück 10:10/);
    game.run(0.1);
    const note = within(dialog).getByRole('group', {
      name: 'Güterwagenzettel Rückfahrt',
    });
    expect(note.querySelectorAll('.transfer-wagon-row')).toHaveLength(1);
    expect(note.textContent).toMatch(/Pwg 4021\s+· Mitnehmen/);
    expect(dialog.textContent).toContain('wartet auf deine Zustimmung');
  });

  it('öffnet den angekommenen Zug in der Übergabekachel und bietet seine Rückfahrt an', () => {
    const state = lightEngine();
    applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(state, {
      type: 'departTransfer',
      consistId: 'c1',
      neighbourId: 'westhafen',
    });
    for (
      let i = 0;
      i < 80000 && state.transfers.trips[0].phase !== 'arrived';
      i++
    )
      tick(state);
    const game = renderShell(state);
    const tile = openNeighbour('Westhafen').querySelector(
      '.freight-request',
    ) as HTMLElement;
    fireEvent.click(
      within(tile).getByRole('button', { name: /(öffnen|Rückfahrt planen)$/ }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Übergabe' });
    expect(
      within(dialog).getByRole('heading', {
        name: /^Übergabe · Lz \d+ in Westhafen$/,
      }),
    ).toBeDefined();
    expect(dialog.textContent).toContain('Fisch');
    expect(dialog.textContent).not.toContain('Seefisch');
    expect(within(dialog).getByLabelText('Außenstrecke').textContent).toContain(
      'begrenzt durch Bremsregel',
    );
    fireEvent.click(
      within(dialog).getByRole('button', { name: /aus der Rückfahrt nehmen$/ }),
    );
    const forecast = within(dialog).getByLabelText('Außenstrecke');
    expect(forecast.textContent).toMatch(
      /Außenstrecke 5 km: etwa \d+ min bei bis zu 40 km\/h, begrenzt durch Lok, Ankunft am Kartenrand gegen/,
    );
    expect(forecast.textContent).toContain('t Kohle');
    fireEvent.click(
      within(dialog).getByRole('button', {
        name: 'Rückfahrt nach Falkenried anmelden · Lz',
      }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: [],
    });
    expect(dialog.textContent).toContain('kommt aus Westhafen');
  });
});

describe('Reguläre Übergabewagen in Lindenau', () => {
  it('bietet die bereitgestellten Wagen mit Ziel zur Mitnahme an', () => {
    const state = loadingWorld();
    applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
    const lok = state.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    applyCommand(state, {
      type: 'departTransfer',
      consistId: lok.id,
      neighbourId: 'lindenau',
    });
    for (
      let i = 0;
      i < 300000 && state.transfers.trips[0].phase !== 'arrived';
      i++
    )
      tick(state);
    const game = renderShell(state);
    openOwnTransfer('Lindenau');
    const dialog = screen.getByRole('dialog', { name: 'Übergabe' });
    const loaded = within(dialog).getAllByRole('button', {
      name: /aus der Rückfahrt nehmen$/,
    });
    expect(dialog.textContent).toContain('→ Sägewerk');
    expect(loaded.length).toBeGreaterThan(0);
    fireEvent.click(
      within(dialog).getByRole('button', {
        name: new RegExp(
          `^Rückfahrt nach Falkenried anmelden · ${loaded.length} Wagen`,
        ),
      }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
    });
  });
});

describe('Kohle in Lindenau kaufen', () => {
  it('bietet leere Kohlewagen mit Menge und Preis an', () => {
    const state = loadingWorld();
    applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
    const lok = state.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    applyCommand(state, {
      type: 'departTransfer',
      consistId: lok.id,
      neighbourId: 'lindenau',
    });
    for (
      let i = 0;
      i < 300000 && state.transfers.trips[0].phase !== 'arrived';
      i++
    )
      tick(state);
    const omk = offers().find(
      (o) => o.kind === 'wagon' && o.label.startsWith('Omk'),
    )!.model;
    applyCommand(state, { type: 'buyVehicle', model: omk });
    const game = renderShell(state);
    openOwnTransfer('Lindenau');
    const panel = screen.getByRole('region', { name: 'Kohle kaufen' });
    const { number } = purchasedVehicle(state.purchases[0]);
    expect(
      screen.getByRole('checkbox', { name: new RegExp(`^${number} · leer`) }),
    ).toBeTruthy();
    const input = within(panel).getByLabelText(`Kohle für ${number} in t`);
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.click(
      within(panel).getByRole('button', { name: /^Kohle laden · 24/ }),
    );
    expect(game.commands.at(-1)).toMatchObject({
      type: 'buyNeighbourCoal',
      vehicleId: 'kauf-1',
      amount: 1,
    });
  });
});
