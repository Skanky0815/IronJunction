const wagonRailways = {
  preussen: 'Preußen',
  bayern: 'Bayern',
  sachsen: 'Sachsen',
  wuerttemberg: 'Württemberg',
  baden: 'Baden',
};

export const railways = {
  ...wagonRailways,
  mecklenburg: 'Mecklenburg',
  oldenburg: 'Oldenburg',
  elsass: 'Elsaß-Lothringen',
};
export const supplierIds = Object.keys(railways) as Railway[];
export type Railway = keyof typeof railways;

export const railwayIds = Object.keys(wagonRailways) as Railway[];
export const railwayCodes: Record<Railway, string> = {
  mecklenburg: 'M.F.F.E.',
  oldenburg: 'G.O.E.',
  elsass: 'E.L.',
  preussen: 'K.P.E.V.',
  bayern: 'K.Bay.Sts.B.',
  sachsen: 'K.Sächs.Sts.E.B.',
  baden: 'Bad.St.B.',
  wuerttemberg: 'K.W.St.E.',
};

const designations: Record<Railway, string> = {
  mecklenburg: 'Mecklenburgische',
  oldenburg: 'Oldenburgische',
  elsass: 'Elsaß-Lothringische',
  preussen: 'Preußische',
  bayern: 'Bayerische',
  sachsen: 'Sächsische',
  wuerttemberg: 'Württembergische',
  baden: 'Badische',
};

export function locomotiveName(administration: Railway, short: string) {
  return `${designations[administration]} ${short}`;
}
