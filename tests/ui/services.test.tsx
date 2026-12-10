import { describe, expect, it } from 'vitest';
import { dueNow } from '../helpers/line-arrival';
import { fireEvent, screen, within } from '@testing-library/react';
import { act } from 'react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';
import { freightLabels } from '../../src/simulation/freight';

function button(name: string | RegExp) {
  return screen.getByRole('button', { name }) as HTMLButtonElement;
}

function click(name: string | RegExp) {
  fireEvent.click(button(name));
}

function openLindenau() {
  click('Betriebe');
  fireEvent.click(screen.getByRole('tab', { name: 'Lindenau' }));
  return document.querySelector('.freight-request') as HTMLElement;
}

function openTimetable() {
  click('Fahrplan');
  return screen.getByRole('region', { name: 'Zugmeldebuch' });
}

describe('Lokdienst im Inspektor', () => {
  it('fills water at the crane and locks direction changes meanwhile', () => {
    const game = renderShell(scenarios.t3AtBwWaterCrane());
    game.send({ type: 'service', consistId: 'c1', kind: 'water' });
    expect(game.commands.at(-1)).toMatchObject({
      type: 'service',
      kind: 'water',
    });
    expect(button('Fahrziel setzen').disabled).toBe(true);
    expect(document.querySelector('.order-status')?.textContent).toContain(
      'Wasser',
    );
  });

  it('shows maintenance below water without the depot accordion', () => {
    renderShell();
    expect(
      screen.queryByText('Lokdienst · Reparatur und Versorgung'),
    ).toBeNull();
    const labels = [...document.querySelectorAll('.specs dt')].map(
      (e) => e.textContent,
    );
    expect(
      labels.slice(
        labels.indexOf('Wasservorrat') + 1,
        labels.indexOf('Wasservorrat') + 3,
      ),
    ).toEqual(['Sandvorrat', 'Nächste Wartung']);
    expect(screen.getByTestId('workshop-info').textContent).toMatch(
      /In .* h Fahrt oder .* km/,
    );
    expect(screen.queryByRole('button', { name: /Reparieren/ })).toBeNull();
  });

  it('offers repair at the engine shed beside maintenance', () => {
    const game = renderShell(scenarios.t3InEngineShed());
    click('Reparieren · 120 s');
    expect(game.latest.state.consists[0].service?.kind).toBe('repair');
  });

  it('coals a locomotive standing at the coaling crane', () => {
    const game = renderShell(scenarios.t3AtCoaling());
    game.send({ type: 'service', consistId: 'c1', kind: 'coal' });
    expect(document.querySelector('.order-status')?.textContent).toContain(
      'Bekohlung',
    );
  });
});

describe('Fahrplan und Zugmeldebuch', () => {
  it('requests the transfer train once from the Lindenau tile', () => {
    const game = renderShell();
    const tile = openLindenau();
    fireEvent.click(
      within(tile).getByRole('button', { name: 'Übergabe anfordern' }),
    );
    expect(Object.keys(game.latest.state.vehicles)).toHaveLength(
      9 + game.latest.state.freight!.incomingIds.length,
    );
    expect(
      within(tile).queryByRole('button', { name: 'Übergabe anfordern' }),
    ).toBeNull();
    expect(tile.textContent).toContain('Angefordert');
  });

  it('lists waiting trains and lets the dispatcher give precedence', () => {
    const game = renderShell();
    const log = openTimetable();
    expect(log.textContent).toContain('Keine Zugfahrten geplant.');
    game.send({ type: 'requestFreight' });
    fireEvent.click(screen.getByRole('tab', { name: 'Personen' }));
    click('Personenzug T 11 einsetzen');
    act(() =>
      game.latest.set((prev) => {
        const next = structuredClone(prev);
        dueNow(next, 'freight');
        dueNow(next, 'passenger');
        return next;
      }),
    );
    const waiting = within(log)
      .getAllByRole('row')
      .filter((r) => r.textContent?.includes('wartet'));
    expect(waiting).toHaveLength(2);
    expect(waiting[0].textContent).toContain('P');
    expect(waiting[1].textContent).toContain('Üb');
    fireEvent.click(within(log).getByRole('button', { name: /vorlassen$/ }));
    expect(log.textContent).toContain('vorgelassen');
    game.run(60);
    expect(log.textContent).toContain('44002');
  });

  it('offers the completed passenger locomotives', () => {
    const game = renderShell();
    openTimetable();
    fireEvent.click(screen.getByRole('tab', { name: 'Personen' }));
    const choice = () =>
      screen.getByLabelText('Lok für Personenzüge') as HTMLSelectElement;
    expect(Array.from(choice().options).map((option) => option.value)).toEqual([
      'Preußische P 8',
      'Preußische T 11',
    ]);
    click('Personenzug T 11 einsetzen');
    expect(choice().value).toBe('Preußische T 11');
    expect(
      game.latest.state.vehicles[game.latest.state.passenger!.locomotiveId]
        .model,
    ).toBe('Preußische T 11');
  });

  it('sets up express, through goods and military trains', () => {
    const game = renderShell();
    const log = openTimetable();
    fireEvent.click(screen.getByRole('tab', { name: 'Durchgang' }));
    click('Schnellzug (D) P 8 einsetzen');
    const express = screen.getByLabelText(
      'Takt Schnellzug (D)',
    ) as HTMLSelectElement;
    expect(express.value).toBe('1800');
    fireEvent.change(screen.getByLabelText('Lok für Durchgangsgüterzüge'), {
      target: { value: 'Preußische G 8.1' },
    });
    click('Durchgangsgüterzug G 8.1 einsetzen');
    fireEvent.change(express, { target: { value: '3600' } });
    expect(express.value).toBe('3600');
    click('Militärsonderzug G 8.1 einsetzen');
    expect(
      (
        screen.getByLabelText(
          'Mittlerer Abstand Militärsonderzug',
        ) as HTMLSelectElement
      ).value,
    ).toBe('3600');
    expect(
      screen.getByRole('region', { name: 'Militärsonderzug (Msdz)' })
        .textContent,
    ).toContain('Noch kein Sonderzug angekündigt.');
    game.run(5);
    expect(log.textContent).toContain('6702');
  });
});

describe('Übergabe am Signal N', () => {
  it('shows the waiting transfer, its train number and enters after permission', () => {
    const game = renderShell(scenarios.g81WaitingAtSignalN());
    expect(openLindenau().textContent).toContain('Üb 44002 unterwegs');
    fireEvent.click(
      screen.getByRole('button', { name: 'Betriebsübersicht schließen' }),
    );
    const g81 = game.latest.state.freight!.locomotiveId;
    game.select({ kind: 'vehicle', id: g81 });
    expect(screen.getByTestId('train-run').textContent).toBe('Üb 44002');
    expect(
      screen
        .getByRole('status', { name: 'Betriebsart des Streckendienstes' })
        .getAttribute('data-movement-mode'),
    ).toBe('train');
    expect(button(/^(Anhalten|Fahrauftrag abbrechen)$/).disabled).toBe(true);
    expect(document.querySelector('.vehicle-details')?.textContent).toContain(
      'AUTOMATISCHER STRECKENDIENST',
    );
    game.select({ kind: 'signal', id: 'N' });
    click('Signal freigeben');
    game.run(2);
    expect(freightLabels[game.latest.state.freight!.phase]).toBe(
      'Übergabezug fährt ein',
    );
  });
});

describe('Ladearbeiten', () => {
  it('starts loading the open wagons at the gravel works and locks the direction', () => {
    renderShell(scenarios.t3WithOpenWagonsAtGravelWorks());
    fireEvent.click(
      within(
        document.querySelector('.vehicle-details') as HTMLElement,
      ).getByRole('button', { name: 'Ladearbeiten starten' }),
    );
    expect(document.querySelector('.cargo-details')?.textContent).toContain(
      'Ladearbeiten',
    );
    expect(button('Fahrziel setzen').disabled).toBe(true);
  });

  it('shows loaded wagons as ready for pickup', () => {
    renderShell(scenarios.t3WithLoadedWagonsAtGravelWorks());
    const cargo = document.querySelector('.cargo-details')?.textContent;
    expect(cargo).toContain('Abholbereit');
    expect(cargo).toContain('15.0 / 15 t');
  });
});

describe('Handbuch zum Lokdienst', () => {
  it('explains click-to-service, crane timing and the coal supply chain', () => {
    renderShell();
    click('Handbuch');
    fireEvent.click(screen.getByRole('tab', { name: 'Fahrzeuge' }));
    const chapter = screen.getByTestId('handbook-vehicles').textContent;
    expect(chapter).toContain('beginnt die Versorgung automatisch');
    expect(chapter).toContain('Wasserfassen dauert 45 Sekunden');
    expect(chapter).toContain('250 Kilogramm');
    expect(chapter).toContain(
      'Die Kohle wandert aus dem Wagen ins Lager und von dort in die Lok.',
    );
  });
});
