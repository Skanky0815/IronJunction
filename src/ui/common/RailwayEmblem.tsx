import type { Railway } from '../../shared/railways';
import { EAGLE_PATHS } from '../../rendering/lettering/prussian-eagle';
import { useId, type ReactNode } from 'react';

function Eagle() {
  return (
    <>
      <circle
        cx="20"
        cy="20"
        r="18.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      {EAGLE_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </>
  );
}

function Shield({ children }: { children: ReactNode }) {
  const id = useId();
  const outline = 'M5 5H35V19Q35 31 20 37Q5 31 5 19Z';
  return (
    <>
      <clipPath id={id}>
        <path d={outline} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={outline} stroke="currentColor" strokeWidth="2" fill="none" />
    </>
  );
}

function Diamonds() {
  return (
    <g transform="skewX(20)">
      {[0, 1, 2].map((row) => (
        <g key={row} transform={`translate(0 ${row * 16})`}>
          {[-10, 0, 10, 20, 30].map((x) => (
            <path key={x} d={`M${x} 0l5 8 -5 8 -5 -8Z`} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Wreath() {
  return (
    <>
      <path d="M5 5H35V8H5ZM5 11H35V14H5ZM5 17H35V20H5ZM5 23H35V26H5ZM5 29H35V32H5Z" />
      <path d="M3 5L35 33" stroke="var(--badge-ground)" strokeWidth="9" />
      <path d="M3 6L35 34" stroke="currentColor" strokeWidth="3" />
      <path d="M9 10L14 6L14 15L20 11L20 20L26 16L26 25L32 21L32 31Z" />
    </>
  );
}

function Wurttemberg() {
  return (
    <Shield>
      <path d="M20 5V37" stroke="currentColor" strokeWidth="1.5" />
      {[0, 8, 16].map((y, index) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path
            transform={index === 2 ? 'translate(4 0) scale(.77 1)' : undefined}
            d="M18 14Q10 15 6 10L10 11L9 7L13 12H15L14 7L18 12Z"
          />
          <path
            transform={index === 2 ? 'translate(4 0) scale(.8 1)' : undefined}
            d="M22 9L25 7L26 10H30Q33 10 31 8Q34 7 33 10L31 12L33 14H30L28 12H26L25 14H22L24 11H22Z"
          />
        </g>
      ))}
    </Shield>
  );
}

function Baden() {
  return (
    <Shield>
      <rect width="40" height="40" fill="var(--badge-gold)" />
      <path d="M0 0L40 40" stroke="var(--badge-red)" strokeWidth="10" />
    </Shield>
  );
}

const badges = {
  mecklenburg: [
    'Großherzoglich Mecklenburgische Friedrich-Franz-Eisenbahn',
    <Shield>
      <rect width="40" height="40" fill="var(--badge-gold)" />
      <path
        fill="#211e1a"
        d="M13 14Q6 13 8 7Q9 11 15 11H25Q31 11 32 7Q34 13 27 14L32 16L26 19L24 28L20 30L16 28L14 19L8 16Z"
      />
      <path
        fill="var(--badge-red)"
        d="M14 11L13 6L17 9L20 5L23 9L27 6L26 11ZM18 28H22V32H18Z"
      />
      <path stroke="white" d="M15 16L18 17M25 16L22 17M17 25H23" />
    </Shield>,
  ],
  oldenburg: [
    'Großherzoglich Oldenburgische Eisenbahn',
    <Shield>
      <rect width="40" height="40" fill="var(--badge-gold)" />
      <path stroke="var(--badge-red)" strokeWidth="6" d="M4 13H36M4 25H36" />
    </Shield>,
  ],
  elsass: [
    'Reichseisenbahnen in Elsaß-Lothringen',
    <Shield>
      <rect width="40" height="40" fill="var(--badge-red)" />
      <path stroke="white" strokeWidth="6" d="M5 32L35 2" />
      <path
        stroke="var(--badge-gold)"
        strokeWidth="2"
        d="M3 27L30 0M10 35L37 8"
      />
    </Shield>,
  ],
  preussen: ['K.P.E.V. · Königlich Preußische Eisenbahn-Verwaltung', <Eagle />],
  bayern: [
    'Bayerische Staatsbahn',
    <Shield>
      <Diamonds />
    </Shield>,
  ],
  sachsen: [
    'Sächsische Staatsbahn',
    <Shield>
      <Wreath />
    </Shield>,
  ],
  wuerttemberg: [
    'Königlich Württembergische Staats-Eisenbahnen',
    <Wurttemberg />,
  ],
  baden: ['Badische Staatseisenbahnen', <Baden />],
} as const;

export function RailwayEmblem(props: { region: Railway; size?: number }) {
  const { region, size } = props;
  const [name, emblem] = badges[region];
  return (
    <svg
      className="railway-badge"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="currentColor"
      role="img"
      aria-label={name}
    >
      <title>{name}</title>
      {emblem}
    </svg>
  );
}
