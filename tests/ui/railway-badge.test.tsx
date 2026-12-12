import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { RegionContext } from '../../src/ui/app/regions';
import { RailwayBadge } from '../../src/ui/common/RailwayBadge';

it('uses the Falkenried eagle by default and switches the railway with the region', () => {
  const view = render(<RailwayBadge />);
  expect(
    screen.getByRole('img', {
      name: 'K.P.E.V. · Königlich Preußische Eisenbahn-Verwaltung',
    }),
  ).toBeTruthy();
  view.rerender(
    <RegionContext.Provider value="baden">
      <RailwayBadge />
    </RegionContext.Provider>,
  );
  expect(
    screen.getByRole('img', {
      name: 'Badische Staatseisenbahnen',
    }),
  ).toBeTruthy();
});
