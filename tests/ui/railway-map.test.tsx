import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RailwayMap } from '../../src/site/landing/RailwayMap';

afterEach(cleanup);

it('verlinkt die Bahnhofsauswahl und kennzeichnet alle Ausblicke', () => {
  render(<RailwayMap />);
  expect(screen.getByText('Die Länderbahnen um 1920')).toBeTruthy();
  expect(screen.queryByText(/Elsaß-Lothringen/)).toBeNull();
  const play = () => screen.queryByRole('link', { name: /Bahnhof wählen/ });
  expect(play()?.getAttribute('href')).toBe('#spiel');
  const outlook = screen.getAllByRole('button', { name: /Ausblick/ });
  expect(outlook).toHaveLength(6);
  for (const button of outlook) {
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(play()).toBeNull();
  }
  fireEvent.focus(screen.getByRole('button', { name: /Preußen/ }));
  expect(screen.getByRole('heading', { name: /K\.P\.E\.V\./ })).toBeTruthy();
  expect(play()).toBeTruthy();
});

it('verknüpft Kartenzeichen und Verzeichnis', () => {
  const { container } = render(<RailwayMap />);
  const label = Array.from(container.querySelectorAll('svg text')).find(
    (node) => node.textContent === 'Bayern',
  );
  fireEvent.click(label!);
  expect(
    screen.getByRole('button', { name: /Bayern/ }).getAttribute('aria-pressed'),
  ).toBe('true');
  expect(screen.getByRole('heading', { name: /Bayerische/ })).toBeTruthy();
});

it('behält die angeklickte Verwaltung nach der Vorschau einer anderen Region', () => {
  const { container } = render(<RailwayMap />);
  expect(screen.getByText(/Hier in Preußen beginnt/)).toBeTruthy();
  const bavaria = screen.getByRole('button', { name: /Bayern/ });
  fireEvent.click(bavaria);
  const saxony = container.querySelector(
    '.atlas-land [data-region="sachsen"]',
  )!;
  const enter = new Event('pointerover', { bubbles: true });
  Object.defineProperty(enter, 'pointerType', { value: 'mouse' });
  fireEvent(saxony, enter);
  expect(screen.getByRole('heading', { name: /Sächsische/ })).toBeTruthy();
  expect(screen.getByText(/Schauen Sie aufs Wappen/)).toBeTruthy();
  expect(bavaria.getAttribute('aria-pressed')).toBe('true');
  fireEvent.pointerOut(saxony);
  expect(screen.getByText(/bayerischer Bierwagen/)).toBeTruthy();
  expect(screen.getByRole('heading', { name: /Bayerische/ })).toBeTruthy();
});
