export function expressScene(id: string) {
  switch (id) {
    case 'region-d-ost':
    case 'region-d-west':
    case 'region-d-belegt':
    case 'region-bezirk-ost':
    case 'region-bezirk-west':
      return {
        west: id.endsWith('-west'),
        districts: id.startsWith('region-bezirk-'),
        occupied: id === 'region-d-belegt',
      };
  }
}
