import type { IndustryId } from './economy-types';
import type { Point } from './types';

export type PlatformStrip = {
  id: string;
  name: string;
  west: number;
  east: number;
  y: number;
};
export type GroundLevel = { outline: Point[]; height: number };
export type Quay = {
  start: Point;
  length: number;
  angle: number;
  cranes: number[];
};

export type StationNavigation = {
  timetable?: 'guide' | 'runs' | 'log';
  guide?: {
    arrival: number;
    departure: number;
    track: string;
    from: string;
    inbound: string;
    outbound: string;
    tutorial: string;
    note: string;
    area: string;
  };
  sections?: ('orders' | 'line' | 'cashbook' | 'templates')[];
  firstIndustry?: IndustryId;
  jumps?: {
    id: string;
    label: string;
    edgeId?: string;
    distance?: number;
    scale?: number;
  }[];
};
