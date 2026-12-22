import type { Commodity } from '../../src/shared/types';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { regularGoods } from '../../src/ui/common/wagon-goods';
import { LoadIcon, GoodsBadge } from '../../src/ui/common/WagonGoods';
import { WagonSuitability } from '../../src/ui/app/WagonCard';
import { FREIGHT_TARIFF } from '../../src/simulation/prices';
import { cleanup, render, fireEvent } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CommodityIcon } from '../../src/ui/common/CommodityIcon';
import { SupplySpecs } from '../../src/ui/app/VehicleSpecs';
import { Facts } from '../../src/ui/catalog/CatalogDetail';
import { wagonEntries } from '../../src/ui/catalog/wagon-entries';
import { StoreGauge } from '../../src/ui/economy/IndustryGauges';
import { nmUnloading } from '../../src/test-levels/levels/e2e-nm';
import { createGame } from '../../src/simulation/fixed-timetable';
import { industry } from '../../src/simulation/industries';

afterEach(cleanup);

it('zeigt denselben Fischkorb bei unveränderter Waren-ID und Menge', () => {
  const vehicle = Object.values(nmUnloading().vehicles)[0];
  const state = createGame();
  const x = industry('westhafen', state).stores.find(
    (s) => s.commodity === 'Seefisch',
  )!;
  const entry = wagonEntries().find((e) => e.id === 'fischwagen')!;
  const { container } = render(
    <>
      <dl>
        <SupplySpecs vehicle={vehicle} />
      </dl>
      <StoreGauge state={state} id="westhafen" x={x} />
      <Facts
        facts={entry.facts.filter(([label]) => label === 'Waren im Spiel')}
      />
    </>,
  );
  expect(vehicle.cargo).toBe('Seefisch');
  expect(container.querySelector('dd')?.textContent).toBe('15.0 t');
  expect(container.querySelector('dd [aria-label="Fisch"]')).toBeTruthy();
  expect(container.textContent).toContain('Fisch bis 15 t');
  expect(container.textContent).not.toContain('Seefisch');
  const icons = [...container.querySelectorAll('svg[aria-hidden="true"]')];
  expect(icons).toHaveLength(3);
  expect(new Set(icons.map((icon) => icon.innerHTML)).size).toBe(1);
});

it('zeigt das Fass nur in der Vorschau und unterscheidet alle Waren vom neutralen Ersatzsymbol', () => {
  const { container, rerender } = render(<CommodityIcon id="Bier" />);
  expect(container.querySelector('svg')).toBeNull();
  const ids = [...Object.keys(FREIGHT_TARIFF), 'unbekannt'];
  const shapes = ids.map((id) => {
    rerender(<CommodityIcon id={id} preview />);
    return container.querySelector('svg')!.innerHTML;
  });
  expect(shapes[ids.indexOf('Rohmilch')]).toBe(
    shapes[ids.indexOf('Trinkmilch')],
  );
  expect(new Set(shapes).size).toBe(ids.length - 1);
});

it('trennt geeignete Waren von der tatsächlichen Ladung', () => {
  const vehicle = Object.values(nmUnloading().vehicles)[0];
  const { container, rerender } = render(
    <WagonSuitability model={vehicle.model} />,
  );
  expect(container.textContent).toContain('Geeignet für');
  expect(container.querySelector('[aria-label="Fisch"]')).toBeTruthy();
  rerender(<LoadIcon vehicle={{ ...vehicle, load: 0 }} standalone />);
  expect(container.querySelector('svg')).toBeNull();
  rerender(<LoadIcon vehicle={vehicle} standalone />);
  expect(container.querySelector('[aria-label="Fisch"]')).toBeTruthy();
});

it('blendet den Warennamen nur beim Überfahren ein', () => {
  const { getByRole, queryByText } = render(<GoodsBadge id="Seefisch" />);
  const icon = getByRole('img', { name: 'Fisch' });
  expect(queryByText('Fisch')).toBeNull();
  fireEvent.pointerOver(icon);
  expect(queryByText('Fisch')).toBeTruthy();
  fireEvent.pointerOut(icon);
  expect(queryByText('Fisch')).toBeNull();
});

it('zeigt für alle Güterwagen und Varianten genau die freigegebenen Waren', () => {
  const ids = Object.keys(FREIGHT_TARIFF) as Commodity[];
  for (const entry of wagonEntries().filter((e) => e.group === 'Güter')) {
    for (const variant of [entry, ...(entry.variants ?? [])]) {
      const model = variant.portrait.model;
      const expected = ids.filter((id) => cargoSpec(model, id)).sort();
      const shown = variant.facts.flatMap(
        ([, , goods]) => goods?.map((g) => g.id) ?? [],
      );
      expect(shown.sort(), model).toEqual(expected);
      expect(regularGoods(model).sort(), model).toEqual(expected);
    }
  }
});
