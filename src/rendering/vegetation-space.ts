export type VegetationBox = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
export const overlapsVegetation = (a: VegetationBox, b: VegetationBox) =>
  a.left <= b.right &&
  a.right >= b.left &&
  a.top <= b.bottom &&
  a.bottom >= b.top;
export class VegetationSpace {
  private readonly cells = new Map<string, VegetationBox[]>();
  add(box: VegetationBox) {
    for (const key of this.keys(box)) {
      const cell = this.cells.get(key) ?? [];
      cell.push(box);
      this.cells.set(key, cell);
    }
  }
  blocked(box: VegetationBox) {
    for (const key of this.keys(box)) {
      if (this.cells.get(key)?.some((other) => overlapsVegetation(box, other)))
        return true;
    }
    return false;
  }
  private *keys(box: VegetationBox) {
    for (
      let x = Math.floor(box.left / 32);
      x <= Math.floor(box.right / 32);
      x++
    )
      for (
        let y = Math.floor(box.top / 32);
        y <= Math.floor(box.bottom / 32);
        y++
      )
        yield `${x}:${y}`;
  }
}
