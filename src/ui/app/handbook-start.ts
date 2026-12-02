const KEY = 'ironjunction.handbookOnStart';

export function handbookOnStart() {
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
