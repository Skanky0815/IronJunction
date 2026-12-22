import { villageRamp, type LoadingPlan } from '../loading-kit';
export const KLEINWALDE_TIMBER_ZONE_LENGTH = 21;
export const kleinwaldeLoading: LoadingPlan = {
  loading: {
    approach: 'Zum',
    plate: 'Holzplatz · Rundholz',
    loadingCrew: true,
    bounds: { kind: 'end', from: 1, to: 1 + KLEINWALDE_TIMBER_ZONE_LENGTH },
    hint: 'zwischen den Grenzsteinen am Rundholz',
  },
  kwCoal: {
    approach: 'Zur',
    plate: 'Ladestraße · Kohle',
    loadingCrew: true,
    bounds: { kind: 'start', from: 1, to: 12 },
    hint: 'an der Ladestraße zwischen Holzplatz und Rampe',
  },
  kwRamp: {
    approach: 'Zur',
    plate: 'Laderampe · Kleinwalde',
    loadingCrew: true,
    ramp: villageRamp,
    bounds: { kind: 'start', from: 1, to: 31 },
    hint: 'zwischen den Markierungen der Rampenkante',
  },
};
