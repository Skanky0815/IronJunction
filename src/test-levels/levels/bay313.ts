import { brakedPlatformLevels } from '../braked-platform';
export { bay313Wagon } from '../bay313-wagon';
export const levels = () =>
  brakedPlatformLevels('bay313').map((level) =>
    level.id === 'bay313' ? level : { ...level, id: 'e2e-' + level.id },
  );
