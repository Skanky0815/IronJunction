import { townRandomKey } from './town-house-random';
import { TOWN_STREET_SITES, townStreetKey } from './town-house-street';

type StreetSite = {
  id: string;
  x: number;
  y: number;
  angle: number;
  key: string;
  sign?: string;
};

export function townStreetSites(): StreetSite[] {
  const value = new URLSearchParams(location.search).get('stadtSeed');
  const seed =
    value !== null && /^\d{1,10}$/.test(value) ? Number(value) >>> 0 : null;
  return [
    ...TOWN_STREET_SITES.map((site, index) => ({
      ...site,
      key:
        seed === null
          ? townStreetKey(site)
          : townRandomKey(index ? 'row' : 'corner', (seed + index * 17) >>> 0),
    })),
    ...oppositeStreet(seed ?? 1729),
  ];
}

export function attachTownStreetMix(element: HTMLElement) {
  if (element.querySelector('[data-town-mix]')) return;
  const button = document.createElement('button');
  button.dataset.townMix = '';
  button.textContent = 'Straße neu mischen';
  Object.assign(button.style, {
    position: 'absolute',
    top: '12px',
    left: '12px',
    zIndex: '4',
  });
  button.onclick = () => {
    const url = new URL(location.href);
    url.searchParams.set(
      'stadtSeed',
      String(crypto.getRandomValues(new Uint32Array(1))[0]),
    );
    location.assign(url);
  };
  element.append(button);
}

function oppositeStreet(seed: number) {
  return Array.from({ length: 4 }, (_, index) => ({
    id: 'G0' + (index + 1),
    x: -34.8 + index * 11.6,
    y: 21.1,
    angle: Math.PI,
    key: townRandomKey('row', (seed + index * 17 + 97) >>> 0),
  }));
}
