import type { TestLevel } from '../kit';
import { baggageTrain } from './sax241a';
export const level: TestLevel = {
  id: 'sax241b',
  title: {
    name: 'Sächsische Gepäckwagen',
    kind: 'VIII V1 · Pw4ü Sa 18 · Pw4ü Sa 07 · ABBü 113 · ABCCü 911 · C4ü 1808',
  },
  build: () => baggageTrain(true),
};
