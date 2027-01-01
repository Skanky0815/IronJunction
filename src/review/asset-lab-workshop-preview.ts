import type { PreviewSpec } from './asset-lab-preview-model';
export function workshopPreviewSpec(): PreviewSpec {
  return {
    kind: 'building',
    title: 'Rauchkammer',
    duration: 11,
    states: [
      { value: 'proceed', label: 'Asche ausschaufeln' },
      { value: 'halt', label: 'Geschlossen' },
    ],
  };
}
