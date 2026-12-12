export const railways = {
  preussen: 'Preußen',
  bayern: 'Bayern',
  sachsen: 'Sachsen',
  wuerttemberg: 'Württemberg',
  baden: 'Baden',
};

export type Railway = keyof typeof railways;

export const railwayIds = Object.keys(railways) as Railway[];
export const railwayCodes: Record<Railway, string> = {
  preussen: 'K.P.E.V.',
  bayern: 'K.Bay.Sts.B.',
  sachsen: 'K.Sächs.Sts.E.B.',
  baden: 'Bad.St.B.',
  wuerttemberg: 'K.W.St.E.',
};
