export type WesthafenRun = {
  counter?: boolean;
  phase:
    | 'scheduled'
    | 'inbound'
    | 'arriving'
    | 'unloading'
    | 'head'
    | 'loop'
    | 'neck'
    | 'returning'
    | 'pulling'
    | 'collecting'
    | 'boarding'
    | 'departing'
    | 'outbound';
  service: 'passenger' | 'express' | 'rapid' | 'goods' | 'special';
  entry: 'east-in' | 'west-in';
  exit: 'east-out' | 'west-out';
  track: 'p1' | 'p2' | 'p3' | 'p4' | 'g5' | 'g2';
  number: number;
  consistId: string;
  coachId?: string;
  visit: number;
  slot: number;
  due: number;
  arrival: number;
  departure: number;
  arrivals: Record<number, number>;
  stops: Record<number, string>;
  actual: Record<number, number>;
  ready: number;
  waitReason: string;
};
