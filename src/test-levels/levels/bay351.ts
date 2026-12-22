import { bayPlatformWagon } from '../bay-platform-wagon';
import { brakedPlatformLevels } from '../braked-platform';

export function bay351Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay351', mode, index);
}
export const levels = () => brakedPlatformLevels('bay351');
