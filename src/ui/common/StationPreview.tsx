import { useState } from 'react';
import fallback from '../../rendering/assets/promotion/bahnhof.webp';
const previews = import.meta.glob<string>(
  '../../rendering/assets/promotion/*.webp',
  { eager: true, import: 'default', query: '?url' },
);

export function StationPreview({ preview }: { preview?: string }) {
  const [failed, setFailed] = useState(false);
  const image =
    preview && previews['../../rendering/assets/promotion/' + preview];
  return (
    <img
      src={(!failed && image) || fallback}
      onError={() => setFailed(true)}
      alt=""
      width="360"
      height="200"
    />
  );
}
