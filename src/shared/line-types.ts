export type LineTrain = {
  consistId: string;
  direction: 'inbound' | 'outbound';
  position: number;
  speed: number;
};
export type DispatchOffer = { consistId: string; granted: boolean };
export type LineBlockState = {
  id: string;
  direction: 'inbound' | 'outbound';
  trains: LineTrain[];
  offers: DispatchOffer[];
  requests: string[];
  accepted: string[];
  arrivals: { label: string; until: number }[];
};
