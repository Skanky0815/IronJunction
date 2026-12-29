import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { playableLevels } from '../../src/levels/playable';
import { Features } from '../../src/site/landing/Features';
import { Evening, Rescue } from '../../src/site/landing/Shift';

afterEach(cleanup);

it('verlinkt genau die in der Produktion spielbaren Bahnhöfe', () => {
  render(<Features />);
  const destinations = screen
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));
  expect(destinations.sort()).toEqual(
    playableLevels(false)
      .map((level) => './spiel.html?station=' + level.id)
      .sort(),
  );
});

it('zeigt Warnung, Anforderung und Abschleppen als drei Spielaufnahmen', () => {
  render(<Rescue />);
  expect(screen.getAllByRole('listitem')).toHaveLength(3);
  const pictures = screen.getAllByRole('img');
  expect(pictures.map((picture) => picture.getAttribute('alt'))).toEqual([
    expect.stringContaining('Otto Krüger'),
    expect.stringContaining('Anforderung'),
    expect.stringContaining('schleppt'),
  ]);
  for (const picture of pictures)
    expect(picture.getAttribute('loading')).toBe('lazy');
});

it('wechselt die Aufnahme nach Ort und Uhrzeit ohne Audioplayer', () => {
  const { container } = render(<Evening />);
  const sources = new Set();
  for (const [time, place, motif] of [
    ['17:45', 'Westhafen', /Dampfer/],
    ['16:00', 'Kleinwalde', /Dorfkirche/],
    ['19:51', 'Kleinwalde', /Laternen/],
  ] as const) {
    const button = screen.getByRole('button', {
      name: new RegExp(time + '.*' + place),
    });
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    sources.add(screen.getByRole('img', { name: motif }).getAttribute('src'));
    expect(container.querySelector('audio')).toBeNull();
  }
  expect(sources.size).toBe(3);
});
