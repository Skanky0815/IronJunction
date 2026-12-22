import { brakedPlatformLevels } from '../braked-platform';
export const levels = () =>
  brakedPlatformLevels('bay339').map((level) =>
    level.id === 'bay339' ? level : { ...level, id: 'e2e-' + level.id },
  );
