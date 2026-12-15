export function requestedTestLevel(): string | null {
  if (typeof window === 'undefined') return null;
  if (
    new URLSearchParams(window.location.search).get('station') === 'kleinwalde'
  )
    return 'kleinwalde';
  if (!__TEST_LEVELS__) return null;
  return new URLSearchParams(window.location.search).get('testebene');
}

export function tutorialActive() {
  return (
    requestedTestLevel() === 'kleinwalde' &&
    new URLSearchParams(window.location.search).get('tutorial') === 'albrecht'
  );
}
