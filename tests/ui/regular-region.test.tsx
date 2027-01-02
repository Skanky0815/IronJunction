import { it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { startRegion } from '../../src/simulation/region-start';
import { DistrictTimetable } from '../../src/ui/timetable/DistrictTimetable';
afterEach(cleanup);
it.each(['westhafen', 'falkenried', 'kleinwalde'] as const)(
  'zeigt die Regionalplanung auch im Einzelspiel in %s',
  (id) => {
    render(<DistrictTimetable state={startRegion(id)} />);
    expect(screen.getByText(/928 t Einfuhr pro Tag/)).toBeTruthy();
    expect(screen.getByText(/19 Umläufe/)).toBeTruthy();
    const timetable = within(
      screen.getByRole('table', { name: 'Netzfahrplan' }),
    );
    expect(timetable.getByRole('rowheader', { name: 'Dg 6102' })).toBeTruthy();
    expect(timetable.getByRole('rowheader', { name: 'Dg 6101' })).toBeTruthy();
  },
);
