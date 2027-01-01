type Stand = 'none' | 'platform' | 'hand' | 'cab';
function wagon(
  sheet: '408' | '409 I' | '409 II',
  number: string,
  year: number,
  stand: Stand,
  axleForm?: number,
) {
  const heufeld = sheet === '408';
  const first = sheet === '409 I';
  return {
    code: 'K.Bay.Sts.B.',
    labOnly: false,
    id: number + '-' + year,
    model: 'P · Topfwagen ' + sheet + ' · ' + number + ' (' + year + ')',
    sheet,
    number,
    year,
    stand,
    axleForm,
    owner: heufeld ? 'Chemische Fabrik Heufeld' : 'Privatwagen',
    length: heufeld ? 8.824 : 9.41,
    axleBase: heufeld ? 3.6 : first ? 4.3 : 4.5,
    jars: heufeld && stand === 'cab' ? 11 : 12,
    volume: heufeld ? 0.8 : first ? 1 : 0.75,
    braked: stand === 'cab' || stand === 'hand',
  };
}
function pfalz(number: string, short: boolean, labOnly = false) {
  return {
    id: 'pfalz-' + number.replaceAll(' ', ''),
    code: labOnly ? 'Pfalz.B.' : 'K.Bay.Sts.B.',
    model:
      'P · Pfalzbahn 176 · ' +
      number +
      (labOnly ? ' · BASF (Modellstudie)' : ' · Studie'),
    sheet: '176' as const,
    number,
    labOnly,
    stand: 'cab' as const,
    braked: true,
    owner: labOnly ? 'Badische Anilin- & Sodafabrik' : 'Privatwagen',
    length: short ? 9 : 9.47,
    axleBase: short ? 4 : 4.5,
    jars: short ? 10 : 12,
    volume: 1,
  };
}
export const pfalzTopfTypes = [
  pfalz('Lu 502 000', true),
  pfalz('Lu 502 254', false),
  pfalz('502 229', false, true),
];
export const bayernTopfTypes = [
  wagon('408', '502064', 1894, 'none'),
  wagon('408', '502064', 1903, 'cab'),
  wagon('409 I', '502248', 1911, 'platform', 38),
  wagon('409 I', '502294', 1913, 'hand', 41),
  wagon('409 I', '502375', 1913, 'hand', 41),
  wagon('409 II', '502997', 1893, 'platform', 39),
  wagon('409 II', '502998', 1894, 'platform', 39),
  wagon('409 II', '502167', 1908, 'cab', 41),
  wagon('409 II', '502996', 1908, 'cab', 41),
];
export const topfTypes = [...bayernTopfTypes, ...pfalzTopfTypes];
export type Topf = (typeof topfTypes)[number] & { bare?: boolean };
export const bareTopfTypes = topfTypes.map((t) => ({
  ...t,
  bare: true,
  id: t.id + '-leer',
  model: t.model + ' · Ohne Töpfe',
}));
const models = new Map<string, Topf>(
  [...topfTypes, ...bareTopfTypes].map((t) => [t.model, t]),
);
export const topfSpec = (model?: string) => models.get(model ?? '');
