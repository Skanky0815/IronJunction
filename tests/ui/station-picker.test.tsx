import { expect, it, vi } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react';
import {
  stationLevels,
  levelData,
  type LevelData,
} from '../../src/levels/catalog';
import { StationPicker } from '../../src/ui/menu/StationPicker';
import { stationUrl } from '../../src/test-levels/requested';
import fallback from '../../src/rendering/assets/promotion/bahnhof.webp';

function pick() {
  const choose = vi.fn();
  const { container } = render(
    <StationPicker onChoose={choose} onBack={vi.fn()} />,
  );
  return { choose, cards: within(container).getAllByRole('article') };
}

it('übernimmt Reihenfolge, Vorschaubilder und Startaktionen aller registrierten Stationen', () => {
  const { cards, choose } = pick();
  const ordered = [...stationLevels].sort(
    (a, b) => a.menu.order - b.menu.order,
  );
  expect(cards).toHaveLength(ordered.length);
  ordered.forEach(({ menu, station, id }, index) => {
    const card = within(cards[index]);
    expect(card.getByRole('heading').textContent).toBe(menu.title);
    const src = cards[index].querySelector('img')!.src;
    expect(
      new URL(src).pathname.endsWith('/' + (menu.preview ?? 'bahnhof.webp')),
    ).toBe(true);
    fireEvent.click(
      card.getByRole('button', {
        name: menu.startLabel ?? station.name + ' starten',
      }),
    );
    expect(choose).toHaveBeenLastCalledWith(id);
    if (menu.tutorial) {
      fireEvent.click(card.getByRole('button', { name: menu.tutorial.label }));
      expect(choose).toHaveBeenLastCalledWith({ tutorial: id });
      expect(stationUrl(id, 'tutorial').searchParams.get('tutorial')).toBe(
        menu.tutorial.id,
      );
    } else expect(() => stationUrl(id, 'tutorial')).toThrow('kein Tutorial');
  });
});

it('bindet eine weitere Karte mit eigenem Tutorial an ihre Levelkennung und fängt fehlende Bilder ab', () => {
  const base = levelData('falkenried');
  const extra = {
    ...base,
    id: 'neustadt',
    station: { ...base.station, name: 'Neustadt' },
    menu: {
      ...base.menu,
      title: 'Neustadt',
      order: -1,
      preview: 'fehlt.webp',
      tutorial: { id: 'probe', label: 'Einweisung' },
    },
  } as unknown as LevelData;
  stationLevels.push(extra);
  try {
    const { cards, choose } = pick();
    const card = within(cards[0]);
    expect(card.getByRole('heading').textContent).toBe('Neustadt');
    expect(cards[0].querySelector('img')!.getAttribute('src')).toBe(fallback);
    fireEvent.click(card.getByRole('button', { name: 'Einweisung' }));
    expect(choose).toHaveBeenLastCalledWith({ tutorial: 'neustadt' });
    fireEvent.click(card.getByRole('button', { name: 'Neustadt starten' }));
    expect(choose).toHaveBeenLastCalledWith('neustadt');
    const image = cards[1].querySelector('img')!;
    fireEvent.error(image);
    expect(image.getAttribute('src')).toBe(fallback);
  } finally {
    stationLevels.pop();
  }
});

it('übernimmt auch für ein zweites Tutorial die Kennung der gewählten Station', () => {
  const level = levelData('westhafen');
  const original = level.menu;
  try {
    level.menu = {
      ...original,
      tutorial: { id: 'kai', label: 'Einweisung am Kai' },
    };
    const { choose, cards } = pick();
    const card = cards.find(
      (el) => el.querySelector('h3')?.textContent === original.title,
    )!;
    fireEvent.click(
      within(card).getByRole('button', { name: 'Einweisung am Kai' }),
    );
    expect(choose).toHaveBeenLastCalledWith({ tutorial: level.id });
    const url = stationUrl(level.id, 'tutorial');
    expect(url.searchParams.get('tutorial')).toBe('kai');
    expect(url.searchParams.get('station')).toBe(level.id);
    expect(stationUrl(level.id, 'spiel').searchParams.has('tutorial')).toBe(
      false,
    );
  } finally {
    level.menu = original;
  }
});
