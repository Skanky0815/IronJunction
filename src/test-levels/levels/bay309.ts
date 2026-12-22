import { brakedPlatformLevels } from '../braked-platform';
export { bay309Wagon } from '../bay313-wagon';
export const levels = () =>
  brakedPlatformLevels('bay309').map((level) =>
    level.id === 'bay309' ? level : { ...level, id: 'e2e-' + level.id },
  );
