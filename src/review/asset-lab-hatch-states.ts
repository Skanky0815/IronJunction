import type { PreviewSpec } from './asset-lab-preview-model';

export function hatchStates(): PreviewSpec['states'] {
  return [
    { value: 'opening', label: 'Rauchkammertür öffnen' },
    { value: 'closing', label: 'Rauchkammertür schließen' },
    { value: 'doorOpen', label: 'Kohleklappe öffnen' },
    { value: 'doorClosed', label: 'Kohleklappe schließen' },
    { value: 'on', label: 'Wasserklappen öffnen' },
    { value: 'off', label: 'Wasserklappen schließen' },
    { value: 'full', label: 'Alle öffnen' },
    { value: 'empty', label: 'Alle schließen' },
    { value: 'proceed', label: 'Rauchkammer reinigen' },
  ];
}
