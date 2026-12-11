type LonLat = [number, number];

const REICH: LonLat[] = [
  [7.2, 53.3],
  [8.1, 53.6],
  [8.7, 53.9],
  [8.6, 54.5],
  [8.9, 54.9],
  [9.4, 54.8],
  [10.0, 54.6],
  [10.1, 54.4],
  [10.9, 54.0],
  [12.1, 54.2],
  [13.1, 54.4],
  [13.6, 54.6],
  [14.2, 54.0],
  [15.6, 54.2],
  [17.0, 54.6],
  [17.7, 54.7],
  [17.4, 54.1],
  [16.9, 53.6],
  [16.6, 53.2],
  [15.9, 52.6],
  [16.0, 52.2],
  [16.6, 51.8],
  [17.4, 51.5],
  [18.0, 51.1],
  [18.6, 50.4],
  [18.2, 50.0],
  [17.6, 50.2],
  [16.9, 50.2],
  [16.6, 50.4],
  [15.6, 50.75],
  [14.8, 50.9],
  [14.3, 50.9],
  [13.0, 50.4],
  [12.1, 50.3],
  [12.5, 49.7],
  [13.8, 48.8],
  [13.5, 48.6],
  [13.0, 47.6],
  [11.1, 47.4],
  [9.7, 47.55],
  [8.6, 47.65],
  [7.6, 47.6],
  [8.2, 49.0],
  [7.0, 49.1],
  [6.4, 49.5],
  [6.1, 50.2],
  [6.05, 50.8],
  [6.0, 51.2],
  [5.9, 51.8],
  [6.7, 51.9],
  [7.0, 52.2],
  [7.05, 52.6],
];

const EAST_PRUSSIA: LonLat[] = [
  [19.6, 54.45],
  [20.0, 54.9],
  [21.2, 55.25],
  [22.0, 55.05],
  [22.8, 54.9],
  [22.8, 54.3],
  [22.0, 53.5],
  [20.5, 53.2],
  [19.5, 53.5],
  [19.0, 54.0],
  [19.3, 54.3],
];

const CITIES: { name: string; at: LonLat }[] = [
  { name: 'Berlin', at: [13.4, 52.5] },
  { name: 'Hamburg', at: [10.0, 53.55] },
  { name: 'Köln', at: [6.95, 50.94] },
  { name: 'München', at: [11.58, 48.14] },
  { name: 'Breslau', at: [17.03, 51.11] },
  { name: 'Königsberg', at: [20.5, 54.7] },
];

const WEST = 5.5;
const NORTH = 55.6;
const SCALE = 10;
const SHRINK = Math.cos((51 * Math.PI) / 180);

export const GERMANY_VIEWBOX = '0 0 112 87';

export function project([lon, lat]: LonLat) {
  return {
    x: (lon - WEST) * SHRINK * SCALE,
    y: (NORTH - lat) * SCALE,
  };
}

function outline(points: LonLat[]) {
  const path = points.map((p, i) => {
    const { x, y } = project(p);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `${path.join(' ')} Z`;
}

export const GERMANY_PATH = `${outline(REICH)} ${outline(EAST_PRUSSIA)}`;

export const GERMANY_CITIES = CITIES.map((c) => ({
  name: c.name,
  ...project(c.at),
}));
