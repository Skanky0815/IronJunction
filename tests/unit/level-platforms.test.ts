import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import {
  stationPlatform,
  platformBase,
  isBoardingSegment,
} from '../../src/rendering/platform-station';
import { platformDoorSide } from '../../src/rendering/compartment-coach-platform';
import { stationPeople } from '../../src/rendering/station-passenger-model';
import { platformWaitingSlots } from '../../src/rendering/platform-waiting-slots';
import { hasStation } from '../../src/rendering/world-view-facilities';
import type { Network } from '../../src/shared/types';

it('keeps the board limits, access and furniture of the island platform', () => {
  const n = startStation('falkenried', false).network;
  const parts = stationPlatform(n);
  expect(parts.filter(isBoardingSegment)).toHaveLength(9);
  expect(parts.filter((p) => p.kind === 'lamp').map((p) => p.origin.x)).toEqual(
    [555, 575, 605, 625],
  );
  expect(
    parts.filter((p) => p.kind === 'bench').map((p) => p.origin.x),
  ).toEqual([565, 615]);
  expect(parts.find((p) => p.kind === 'hut')!.origin.x).toBe(595);
  expect(parts.find((p) => p.kind === 'crossing')!.origin).toEqual({
    x: 570,
    y: 350,
    z: 0,
  });
  expect(stationPlatform({ ...n, stations: [] })).toEqual([]);
  expect(stationPeople({ ...n, stations: [] }, 8, 'unknown').people).toEqual(
    [],
  );
});

it('builds the short gravel platform with both ramps and no inherited crossing', () => {
  const n = startStation('kleinwalde', false).network;
  expect(hasStation(n)).toBe(true);
  const parts = stationPlatform(n);
  expect(parts.filter(isBoardingSegment)).toHaveLength(7);
  expect(parts.filter((p) => p.kind === 'ramp').map((p) => p.origin.x)).toEqual(
    [233, 307],
  );
  expect(parts.filter((p) => p.kind === 'crossing')).toHaveLength(0);
  expect(
    parts.filter((p) => p.kind === 'bench').map((p) => p.origin.x),
  ).toEqual([255, 285]);
});

it('aligns the elevated platform rows, extensions, benches and lamps in Westhafen', () => {
  const n = startStation('westhafen', false).network;
  expect(platformBase(n)).toBe(6);
  const parts = stationPlatform(n);
  for (const strip of n.stations![0].platforms!) {
    const row = parts.filter((p) => p.origin.y === strip.y);
    const decks = row.filter(isBoardingSegment);
    expect(decks).toHaveLength(strip.id === 'IIb' ? 18 : 25);
    expect(decks.every((p) => p.origin.z === 6)).toBe(true);
    expect(row.filter((p) => p.kind === 'bench')).toHaveLength(
      strip.id === 'IIb' ? 3 : 6,
    );
    expect(row.filter((p) => p.kind === 'ramp')).toHaveLength(1);
  }
  expect(parts.filter((p) => p.kind === 'lamp').map((p) => p.origin.z)).toEqual(
    [6.38, 6.38, 6.38],
  );
});

it('builds an extra strip at a separate elevation with usable waiting and boarding positions', () => {
  const state = startStation('kleinwalde', false);
  const n = state.network;
  const raised = { id: 'other', name: 'Zusatz', west: 0, east: 48, y: 50 };
  const network: Network = {
    ...n,
    stations: [{ ...n.stations![0], platforms: [raised] }],
    levels: [
      {
        height: 9,
        outline: [
          { x: 0, y: 40 },
          { x: 48, y: 40 },
          { x: 48, y: 60 },
          { x: 0, y: 60 },
        ],
      },
    ],
  };
  const parts = stationPlatform(network);
  expect(
    parts.filter((p) => p.kind === 'paved').map((p) => p.origin.z),
  ).toEqual([9, 9, 9, 9]);
  expect(
    parts.filter((p) => p.kind === 'gravel').every((p) => p.origin.z === 0),
  ).toBe(true);
  const slots = platformWaitingSlots(parts).filter((s) => s.position.y > 40);
  expect(slots.length).toBeGreaterThan(0);
  expect(slots.every((s) => s.position.z === 9.38)).toBe(true);
  const pose = {
    id: 'car',
    x: 9,
    y: 46,
    angle: 0,
    offstage: false,
    trackHeight: 9,
  };
  expect(platformDoorSide({ ...state, network }, pose)).toBe(1);
  expect(
    platformDoorSide({ ...state, network }, { ...pose, trackHeight: 0 }),
  ).toBe(0);
});

it('uses local paved access and relative furniture coordinates without a station id', () => {
  const n = startStation('kleinwalde', false).network;
  const isolated: Network = {
    ...n,
    stations: [],
    isolatedFacilities: {
      objects: [],
      platforms: [
        {
          surface: 'paved',
          center: { x: 510, y: 40 },
          segments: 5,
          crossings: [{ x: 510, y: 36 }],
          furniture: [{ kind: 'bench', offsets: [5], repeat: 20 }],
        },
      ],
    },
  };
  const parts = stationPlatform(isolated);
  expect(
    parts.filter((p) => p.kind === 'bench').map((p) => p.origin.x),
  ).toEqual([490, 510, 530]);
  expect(parts.find((p) => p.kind === 'paved-access')!.origin.x).toBe(510);
});
