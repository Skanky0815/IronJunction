import { saxonTrain } from './sax09';
import {
  studyCoach,
  earlyCoachPreview,
} from '../../review/sax-express-preview';
export const level = saxonTrain(
  'sax122',
  'ABBü 122 und ABBü 503',
  earlyCoachPreview,
  () => studyCoach('sax122'),
);
