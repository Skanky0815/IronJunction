export const BAY243 = {
  model: 'Pg · Pwg Bay 06 · Blatt 243.1',
  length: 8.424,
  axleBase: 5,
  floor: 1.26,
  width: 2.66,
  roof: 3.5725,
  lookout: 4.0725,
};

export function bay243Number(serial: number) {
  return String(16961 + serial).replace(/(\d+)(\d{3})$/, '$1 $2');
}
export function bay243Step(end: number, side = end) {
  return { x: end * 3.48, y: side * 1.48, z: 0.68 };
}
