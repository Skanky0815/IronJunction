export const SSML_GEOMETRY = {
  model: 'SSml · Schienenwagen, vierachsig',
  length: 17.1,
  pivot: 5,
  axleBase: 2,
  wheelRadius: 0.47,
  halfWidth: 1.38,
  floor: 1.3,
  rear: -7.975,
  front: 7.085,
};

export const saxSsmlStyles = [
  {
    key: 'saxSsml27',
    number: '35427',
    model: 'SSml · Sächsischer Schienenwagen 35427',
  },
  {
    key: 'saxSsml53',
    number: '35453',
    model: 'SSml · Sächsischer Schienenwagen 35453',
  },
] as const;
export const saxSsmlStyle = (model: string) =>
  saxSsmlStyles.find((s) => s.model === model)?.number;
export const isSsmlModel = (model: string) =>
  model === SSML_GEOMETRY.model || !!saxSsmlStyle(model);
export const ssmlStair = { x: SSML_GEOMETRY.front + 0.325, y: 1.3, z: 0.725 };
