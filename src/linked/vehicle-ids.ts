const SEPARATOR = '/';

export function homeOf(globalId: string) {
  return globalId.split(SEPARATOR)[0];
}

export function globalId(id: string, station: string) {
  return id.includes(SEPARATOR) ? id : station + SEPARATOR + id;
}

export function localId(id: string, station: string) {
  const home = station + SEPARATOR;
  return id.startsWith(home) ? id.slice(home.length) : id;
}
