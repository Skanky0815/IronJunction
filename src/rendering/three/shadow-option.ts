const KEY = 'ironjunction.shadows';

function override() {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('schatten');
  return raw === 'aus' ? false : raw === 'an' ? true : null;
}

export function shadowsEnabled() {
  const forced = override();
  if (forced !== null) return forced;
  try {
    return window.localStorage.getItem(KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setShadowsEnabled(enabled: boolean) {
  try {
    window.localStorage.setItem(KEY, String(enabled));
  } catch {
    return;
  }
}
