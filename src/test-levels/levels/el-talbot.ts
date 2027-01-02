import { talbots } from '../../shared/el-talbot';
import { talbotPreview } from '../../review/el-talbot';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'el-talbot',
  title: { name: 'E.L. · Talbot', kind: 'Omt 20192 · OOmt(u) 21528' },
  build: () => scene(talbots.map(talbotPreview), 'Talbot-Erzwagen', 'elsass'),
};
