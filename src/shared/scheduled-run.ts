export type ScheduledRun = {
  counter?: boolean;
  returnNumber?: number;
  terminates?: boolean;
  phase:
    | 'scheduled'
    | 'preparing'
    | 'stabled'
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
  service: import('../levels/network/timetable').LineId;
  entry: string;
  exit: string;
  track: string;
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

export function initialRunState() {
  return {
    phase: 'scheduled' as const,
    ready: 0,
    waitReason: '',
    arrivals: {},
    stops: {},
    actual: {},
  };
}
