export const ESS = {
  model: 'Esslinger Bierwagen',
  number: '600048',
  axleBase: 4.2,
};
export const isEsslingen = (v: { model: string }) => v.model === ESS.model;
