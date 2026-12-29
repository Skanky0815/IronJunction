import './office-preview.css';
import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { requestedTestLevel } from '../../test-levels/requested';
import { Dialog } from '../common/Dialog';
import { unlockSound } from '../sound/sound-context';
import { playSound } from '../sound/sound-engine';
import type { OfficeTake } from '../sound/recorded-office';

const examples: [OfficeTake, string][] = [
  ['ledger', 'Kassenbuch aufschlagen'],
  ['page', 'Seite umblättern'],
  ['stamp', 'Stempel setzen'],
  ['pen', 'Auftrag schreiben'],
  ['telegraph', 'Telegraph'],
  ['boxClock', 'Stellwerksuhr'],
];

export function OfficePreview() {
  const [open, setOpen] = useState(
    () => requestedTestLevel() === 'hoerprobe-buero',
  );
  if (!open) return null;
  return (
    <Dialog
      size="medium"
      className="office-preview"
      label="Hörprobe"
      title="Hörprobe · Bahnhofsbüro und Stellwerk"
      onClose={() => setOpen(false)}
    >
      <div className="office-samples">
        {examples.map(([name, label]) => (
          <button
            type="button"
            className="secondary"
            key={name}
            onClick={() => void unlockSound().then(() => playSound(name))}
          >
            <Volume2 size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </Dialog>
  );
}
