export function sceneryEnabled() {
  if (typeof window === 'undefined') return true;
  return new URLSearchParams(window.location.search).get('kulisse') !== 'aus';
}
