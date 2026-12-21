import type { IndustryId, LoadingSite, GameState } from '../shared/types';

export type LessonAction =
  | { kind: 'visit'; target: string; label: string; text: string }
  | { kind: 'mode'; mode: 'train' | 'shunt'; text: string }
  | { kind: 'interlocking'; mode: GameState['interlockingMode'] }
  | { kind: 'turnout'; id: string; branch: string; label: string; text: string }
  | { kind: 'split'; after: number; remaining: number; text: string }
  | { kind: 'couple'; count: number; text: string }
  | {
      kind: 'drive';
      edge: string;
      distance: number;
      check?: 'occupied' | 'clear';
      label: string;
      text: string;
    }
  | { kind: 'marker'; id: string; label: string; text: string }
  | {
      kind: 'loading';
      site: LoadingSite;
      edge: string;
      distance: number;
      offsetByWagon?: string;
      label: string;
      text: string;
    }
  | { kind: 'pull' | 'around'; label: string; text: string }
  | { kind: 'reverse' | 'leave' | 'forward'; label: string; text: string }
  | { kind: 'route' | 'signal' | 'release'; text: string }
  | { kind: 'dispatch'; offer: string; permission: string };

type Page = { area: string; title: string; text: string };
export type TutorialPlan = {
  engine: string;
  signal: string;
  portal: string;
  exit: string;
  direction: 1 | -1;
  limit: { marker: string; turnout: string; offset: number; label: string };
  loop: { edge: string; label: string };
  chapters: { title: string; steps: LessonAction[] }[];
  industry: Partial<Record<IndustryId, string>>;
  timetable: Page[];
  locomotive: Page[];
  completion: string;
};
