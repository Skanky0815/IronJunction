import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { scenarios } from '../helpers/scenarios';
import { renderShell } from './harness';

function button(name: string | RegExp) {
  return screen.getByRole('button', { name }) as HTMLButtonElement;
}

function click(name: string | RegExp) {
  fireEvent.click(button(name));
}

function openDepot() {
  fireEvent.click(screen.getByText('Lokdienst · Reparatur und Versorgung'));
}

function openTimetable() {
  click('Fahrplan');
  return screen.getByRole('region', { name: 'Zugmeldebuch' });
}

describe('Lokdienst im Inspektor', () => {
  it('fills water at the crane and locks direction changes meanwhile', () => {
    const game = renderShell(scenarios.t3AtBwWaterCrane());
    openDepot();
    expect(button('Bekohlen').disabled).toBe(true);
    click('Wasser fassen · 45 s');
    expect(game.commands.at(-1)).toMatchObject({
      type: 'service',
      kind: 'water',
    });
    expect(button('Richtung wechseln').disabled).toBe(true);
    expect(document.querySelector('.order-status')?.textContent).toContain(
      'Wasser',
    );
  });

  it('offers the engine shed as a goal and keeps coaling locked away from the crane', () => {
    renderShell();
    openDepot();
    expect(button('Fahrziel Lokschuppen').disabled).toBe(false);
    expect(button('Bekohlen').disabled).toBe(true);
  });

  it('coals a locomotive standing at the coaling crane', () => {
    renderShell(scenarios.t3AtCoaling());
    openDepot();
    expect(button('Wasser fassen · 45 s').disabled).toBe(true);
    click('Bekohlen');
    expect(document.querySelector('.order-status')?.textContent).toContain(
      'Bekohlung',
    );
  });
});

describe('Fahrplan und Zugmeldebuch', () => {
  it('requests the transfer train once', () => {
    const game = renderShell();
    openTimetable();
    click('Übergabezug G 8.1 anfordern');
    expect(Object.keys(game.latest.state.vehicles)).toHaveLength(14);
    expect(
      screen.queryByRole('button', { name: 'Übergabezug G 8.1 anfordern' }),
    ).toBeNull();
  });

  it('lists waiting trains and lets the dispatcher give precedence', () => {
    const game = renderShell();
    const log = openTimetable();
    expect(log.textContent).toContain('Keine Zugfahrten geplant.');
    click('Übergabezug G 8.1 anfordern');
    fireEvent.click(screen.getByRole('tab', { name: 'Personen' }));
    click('Personenzug T 11 einsetzen');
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

  it('chooses and changes the passenger locomotive', () => {
    const game = renderShell();
    openTimetable();
    fireEvent.click(screen.getByRole('tab', { name: 'Personen' }));
    const choice = () =>
      screen.getByLabelText('Lok für Personenzüge') as HTMLSelectElement;
    fireEvent.change(choice(), { target: { value: 'Preußische P 8' } });
    click('Personenzug P 8 einsetzen');
    expect(choice().value).toBe('Preußische P 8');
    fireEvent.change(choice(), { target: { value: 'Preußische T 9.3' } });
    click('Lok übernehmen');
    expect(choice().value).toBe('Preußische T 9.3');
    expect(
      Object.values(game.latest.state.vehicles).some((v) =>
        /T 9\.3 · 7201/.test(v.number),
      ),
    ).toBe(true);
  });

  it('sets up express, through goods and military trains', () => {
    const game = renderShell();
    const log = openTimetable();
    fireEvent.click(screen.getByRole('tab', { name: 'Durchgang' }));
    click('Schnellzug P 8 einsetzen');
    const express = screen.getByLabelText(
      'Takt Schnellzug',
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
    openTimetable();
    const panel = document.querySelector('.freight-panel')!;
    expect(panel.textContent).toContain('Signal N');
    expect(panel.querySelector('[role="status"]')?.textContent).toContain(
      'Üb 44002 · ',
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
    openTimetable();
    expect(document.querySelector('.freight-panel')?.textContent).toContain(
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
    expect(button('Richtung wechseln').disabled).toBe(true);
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
