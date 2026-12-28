import { expect, it } from 'vitest';
import cases from '../../server/tests/line-office-cases.json';
import type { LineRequest } from '../../src/shared/linked-types';
import { handleRequest, holderOf, lineOffice } from '../helpers/line-office';

it.each(cases)(
  'entscheidet wie der Laravel-Server: $name',
  ({ steps, revision, phases, holders }) => {
    const office = lineOffice();
    for (const step of steps) {
      if ('tick' in step) office.tick = step.tick as number;
      const request = structuredClone(step.request) as unknown as LineRequest;
      expect(handleRequest(office, request).reason).toBe(step.reason);
    }
    expect(office.revision).toBe(revision);
    expect(
      Object.fromEntries(office.transfers.map((t) => [t.id, t.phase])),
    ).toEqual(phases);
    for (const [vehicle, holder] of Object.entries(holders))
      expect(holderOf(office, vehicle)).toBe(holder);
  },
);
