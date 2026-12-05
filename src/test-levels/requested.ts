export function requestedTestLevel(): string | null {
  if (!__TEST_LEVELS__ || typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('testebene');
}
