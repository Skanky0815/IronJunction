import type { Signal } from '../../shared/types';
import type { signalAspect } from '../../simulation/signalling';

type Aspect = ReturnType<typeof signalAspect>;

function armAngle(i: number, clear: boolean, aspect: Aspect) {
  if (i === 0) return clear ? -45 : 0;
  return aspect === 'diverging' ? -45 : 90;
}

function SemaphoreArm({
  i,
  clear,
  aspect,
}: {
  i: number;
  clear: boolean;
  aspect: Aspect;
}) {
  return (
    <g transform={`translate(80 ${28 + i * 34})`}>
      <g
        style={{
          transform: `rotate(${armAngle(i, clear, aspect)}deg)`,
          transformOrigin: '0px 0px',
          transition: 'transform .65s ease-in-out',
        }}
      >
        <path
          d="M0 -4H49A4 4 0 0 1 49 4H0Z"
          fill="#f7f3df"
          stroke="#a9553c"
          strokeWidth="3"
        />
        <circle cx="48" cy="0" r="3" fill="#f7f3df" />
      </g>
    </g>
  );
}

export function SemaphoreGraphic({
  signal,
  clear,
  aspect,
}: {
  signal: Signal;
  clear: boolean;
  aspect: Aspect;
}) {
  return (
    <>
      <path
        d="M75 143V20H85V143M75 125L85 109L75 93L85 77L75 61L85 45L75 29"
        fill="none"
        stroke="#687b67"
        strokeWidth="3"
      />
      {Array.from({ length: signal.arms ?? 2 }, (_, i) => i).map((i) => (
        <SemaphoreArm key={i} i={i} clear={clear} aspect={aspect} />
      ))}
      <circle cx="78" cy="44" r="5" fill="#3e5144" />
      <path d="M65 143H95" stroke="#7c7763" strokeWidth="5" />
    </>
  );
}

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

export function GroundGraphic({ clear }: { clear: boolean }) {
  return (
    <>
      <path d="M81 143V83" stroke="#60715c" strokeWidth="9" />
      <rect
        x="55"
        y="46"
        width="52"
        height="46"
        rx="4"
        fill="#3c493d"
        stroke="#78846a"
        strokeWidth="2"
      />
      <circle cx="81" cy="69" r="18" fill="#f2f0db" />
      <path
        d="M65 69H97"
        stroke="#28392e"
        strokeWidth="6"
        style={{
          transform: `rotate(${clear ? -45 : 0}deg)`,
          transformOrigin: '81px 69px',
          transition: 'transform .65s ease-in-out',
        }}
      />
      <path d="M68 143H94" stroke="#7c7763" strokeWidth="5" />
    </>
  );
}
