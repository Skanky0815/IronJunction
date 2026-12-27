import type { Passage, LineRequest, LineTransfer } from './linked-types';

export const LINKED_PROTOCOL = 3;

export type ClockAction =
  { kind: 'pause' } | { kind: 'resume' } | { kind: 'speed'; speed: number };

export type LinkedClientMessage =
  | {
      type: 'hello';
      code: string | null;
      station: string | null;
      partner?: string | null;
      token: string;
      hasState?: boolean;
      version: string;
    }
  | { type: 'requests'; requests: LineRequest[] }
  | { type: 'progress'; tick: number }
  | { type: 'clock'; action: ClockAction };

export type ClockWish = { resume: boolean; speed: number | null };

export type LinkedClock = {
  tick: number;
  running: boolean;
  paused: boolean;
  speed: number;
  partnerJoined: boolean;
  partnerOnline: boolean;
  own: ClockWish;
  partner: ClockWish;
};

export type LinkedServerMessage =
  | {
      type: 'welcome';
      code: string;
      station: string;
      partner: string;
      passages?: Passage[];
      transfers: LineTransfer[];
    }
  | { type: 'view'; passages?: Passage[]; transfers: LineTransfer[] }
  | { type: 'clock'; clock: LinkedClock }
  | { type: 'refused'; message: string };

export type LinkedOffer = {
  id: string;
  label: string;
  wagons: string[];
  answered: boolean;
};

export type LinkedInfo = {
  code: string;
  station: string;
  partner: string;
  connection: 'online' | 'lost' | 'ended';
  message: string;
  clock: LinkedClock | null;
  offers: LinkedOffer[];
  underway: { id: string; label: string; minutes: number }[];
};

export type LinkedStart = {
  server: string;
  code: string | null;
  station: string | null;
  partner?: string | null;
  token: string;
};

export type LinkedAnswer = { id: string; answer: 'accept' | 'refuse' };
