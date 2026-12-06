import { landingCaptureScene } from '../../review/landing-capture-mode';

const KEY = 'ironjunction.handbookOnStart';

export function handbookOnStart() {
  if (landingCaptureScene()) return false;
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

export function setHandbookOnStart(show: boolean) {
  try {
    window.localStorage.setItem(KEY, String(show));
  } catch {
    return;
  }
}
