const OPEN = {
  classes: ['ommk', 'otmmk', 'omk'],
  cargo: ['Kohle', 'Koks', 'Schotter', 'Erz', 'Rüben'],
};
const FAMILIES: Record<string, { classes: string[]; cargo: string[] }> = {
  G: {
    classes: ['g', 'gml', 'gmlcab'],
    cargo: ['Stückgut', 'Getreide'],
  },
  Ommk: OPEN,
  Otmmk: OPEN,
  Omk: OPEN,
  'Sml (Ru)': {
    classes: ['smlru', 'smlpr', 'smlprcab'],
    cargo: ['Rundholz', 'Schnittholz'],
  },
};
export const goodsPool = {
  families: FAMILIES,
  keep: 0.4,
  drafts: 12,
  coal: { key: 'omku', share: 1 / 3, cargo: 'Kohle', brakeMark: 'Omk' },
  tank: {
    replace: 'G',
    mark: 'P',
    key: 'kessel',
    share: 0.33,
    loads: ['Petroleum', 'Spiritus'],
    load: 14,
  },
};

export const goodsAlternative = {
  id: 'g10-02',
  model: 'Preußische G 10',
  number: 'G 10 · 5402',
};
