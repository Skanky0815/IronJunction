import type { LinkedInfo, LinkedStart } from '../shared/linked-protocol';
import { requestedStation, stationUrl } from '../test-levels/requested';
import { isStationKey } from '../shared/district';
import { isPlayable } from '../levels/playable';

const TOKEN = 'ironjunction.linkedToken';
const CODE = /^[A-Z2-9]{6}$/;

export function linkedServer(): string | null {
  const configured = import.meta.env.VITE_LINKED_SERVER as string | undefined;
  if (configured) return configured;
  return import.meta.env.DEV ? `ws://${location.hostname}:5190` : null;
}

export function linkedCode(input: string) {
  const code = input.trim().toUpperCase();
  return CODE.test(code) ? code : null;
}

export function linkedUrl(
  code: string | null,
  station: string | null,
  partner?: string,
) {
  const url = new URL('spiel.html', location.href);
  url.searchParams.set('partie', code ?? 'neu');
  url.searchParams.set('menue', 'netz');
  if (station) url.searchParams.set('station', station);
  if (partner) url.searchParams.set('partner', partner);
  const scenery = new URLSearchParams(location.search).get('kulisse');
  if (scenery) url.searchParams.set('kulisse', scenery);
  return url;
}

function tabToken() {
  const stored = sessionStorage.getItem(TOKEN);
  if (stored) return stored;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  sessionStorage.setItem(TOKEN, token.join(''));
  return token.join('');
}

export function requestedLink(): LinkedStart | null {
  const wanted = new URLSearchParams(location.search).get('partie');
  const server = linkedServer();
  if (!wanted || !server) return null;
  const code = wanted === 'neu' ? null : linkedCode(wanted);
  if (!code && wanted !== 'neu') return null;
  const partner = new URLSearchParams(location.search).get('partner');
  if (isStationKey(partner) && !isPlayable(partner)) return null;
  return {
    server,
    code,
    partner,
    station: requestedStation(),
    token: tabToken(),
  };
}

export function rememberLink({ code, station }: LinkedInfo) {
  history.replaceState(null, '', linkedUrl(code, station));
}

export function leaveLinked(station: string) {
  const id = isStationKey(station) ? station : 'falkenried';
  location.assign(stationUrl(id, 'spiel').href);
}
