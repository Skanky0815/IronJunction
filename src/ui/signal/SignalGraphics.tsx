export { SemaphoreArtwork as SemaphoreGraphic } from './SemaphoreArtwork';
function DistantMast() {
  return (
    <>
      <path d="M80 143V30" stroke="#eee9da" strokeWidth="6" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M77 ${128 - i * 18}h6v-8h-6Z`} fill="#9b5140" />
      ))}
      <rect
        x="67"
        y="92"
        width="26"
        height="26"
        fill="#faf8e8"
        stroke="#3f473e"
        strokeWidth="2"
      />
      <path d="M72 97L88 113M88 97L72 113" stroke="#354234" strokeWidth="3" />
    </>
  );
}

function DistantDisc({ clear }: { clear: boolean }) {
  return (
    <>
      <ellipse
        cx="80"
        cy="55"
        rx="25"
        ry={clear ? 3 : 25}
        fill="#faf8e8"
        stroke="#343d33"
        strokeWidth="2"
        style={{ transition: 'ry .65s ease' }}
      />
      <ellipse
        cx="80"
        cy="55"
        rx="20"
        ry={clear ? 1.5 : 20}
        fill="#e2bd43"
        stroke="#343d33"
        strokeWidth="3"
        style={{ transition: 'ry .65s ease' }}
      />
    </>
  );
}

export function DistantGraphic({ clear }: { clear: boolean }) {
  return (
    <>
      <DistantMast />
      <DistantDisc clear={clear} />
      <circle cx="55" cy="77" r="4" fill={clear ? '#6e9660' : '#bfa14b'} />
      <circle cx="106" cy="40" r="4" fill={clear ? '#6e9660' : '#bfa14b'} />
      <path d="M66 143H94" stroke="#716f5d" strokeWidth="5" />
    </>
  );
}

export { GroundSignalArtwork as GroundGraphic } from './GroundSignalArtwork';
