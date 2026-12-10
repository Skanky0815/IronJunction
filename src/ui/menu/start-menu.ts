import { landingCaptureScene } from '../../review/landing-capture-mode';
import { requestedTestLevel } from '../../test-levels/requested';

const KEY = 'ironjunction.startMenu';

export function startMenuOnLoad() {
  if (landingCaptureScene() || requestedTestLevel()) return false;
  if (
    import.meta.env.DEV &&
    new URLSearchParams(location.search).get('banner') === '1'
  )
    return false;
  try {
    return window.localStorage.getItem(KEY) !== 'false';
  } catch {
    return true;
  }
}
