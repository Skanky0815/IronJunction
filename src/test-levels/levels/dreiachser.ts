import { saxonTrain } from './sax09';
import {
  earlyCoachPreview,
  studyCoach,
} from '../../review/sax-express-preview';
export const level = saxonTrain(
  'dreiachser',
  '1184, 503 und 1270',
  earlyCoachPreview,
  () => studyCoach('pr1184'),
  () => studyCoach('bay1270'),
);
