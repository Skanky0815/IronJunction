export const feldNumber = (serial = 1) => String(7249 + serial - 1);
export const FELD_MODEL = 'Bierwagen · Feldschlößchen Dresden';
export const BEER_MODEL = 'Bayerischer Bierwagen';
export const beerNumber = (cab: boolean) => (cab ? '601787' : '23879');
export const BEER_DISPLAY = 'bierwagen-vorfuehrung';
export function beerDimensions(cab: boolean) {
  const end = cab ? 3.75 : 3.47,
    rear = -end + 0.045,
    front = cab ? end - 1.11 : end - 0.045;
  return {
    end,
    base: cab ? 4 : 3.65,
    center: (rear + front) / 2,
    half: (front - rear) / 2,
  };
}
