import { bayPlatformWagon } from '../bay-platform-wagon';
import { brakedPlatformLevels } from '../braked-platform';

export function bay356Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay356', mode, index);
}
export const levels = () => brakedPlatformLevels('bay356');
