import { landingCaptureScene } from '../../review/landing-capture-mode';
import {
  requestedStation,
  developmentLevel,
  tutorialActive,
} from '../../test-levels/requested';

const KEY = 'ironjunction.startMenu';

export function startWithWelcome() {
  return new URLSearchParams(location.search).get('menue') === 'spiel';
}

export function startMenuOnLoad() {
  if (new URLSearchParams(location.search).get('menue') === 'netz')
    return false;
  if (
    landingCaptureScene() ||
    developmentLevel() ||
    tutorialActive() ||
    startWithWelcome()
  )
    return false;
  if (new URLSearchParams(location.search).get('menue') === 'haupt')
    return true;
  if (requestedStation()) return false;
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
