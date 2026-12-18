export function requestedTestLevel(): string | null {
  if (typeof window === 'undefined') return null;
  const station = new URLSearchParams(window.location.search).get('station');
  if (station === 'kleinwalde' || station === 'westhafen') return station;
  if (!__TEST_LEVELS__) return null;
  return new URLSearchParams(window.location.search).get('testebene');
}

export function tutorialActive() {
  return (
    requestedTestLevel() === 'kleinwalde' &&
    new URLSearchParams(window.location.search).get('tutorial') === 'albrecht'
  );
}
