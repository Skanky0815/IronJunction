import './commodity.css';
import { farm } from './commodity-farm';
import { industryMotifs } from './commodity-industry';
import type { Commodity } from '../../shared/types';

const motifs = {
  Kartoffeln: (
    <g stroke="#68411e">
      <path fill="#d89a4e" d="M6 9C5 4 12 2 15 4S20 12 14 13Q7 14 6 9Z" />
      <path fill="#f3c471" d="M2 14C3 10 8 8 11 11S12 19 7 20Q1 21 2 14Z" />
      <path
        fill="#e6ab55"
        d="M12 17C10 13 14 10 17 10S23 14 22 17Q20 23 12 17Z"
      />
      <path
        stroke="#915321"
        strokeWidth="2"
        d="M11 7h.2M6 14h.2M8 17h.1M16 14h.2M19 16h.1"
      />
    </g>
  ),
  Getreidesäcke: (
    <g stroke="#614825">
      <path
        fill="#e2bb78"
        d="M10 7 7 2l5 1 5-1-3 5Q21 12 20 19Q19 22 12 22T4 19Q3 12 10 7Z"
      />
      <path fill="#fae2a5" stroke="none" d="M10 8h4q5 5 3 11H6Q5 13 10 8Z" />
      <path stroke="#925323" strokeWidth="2.2" d="M9 7h6" />
      <path
        stroke="#856117"
        strokeWidth="1.8"
        d="M12 10v8m-3-7 3 2 3-2m-6 4 3 2 3-2"
      />
    </g>
  ),
  Schotter: (
    <g stroke="#474948" fill="#c6c5ba">
      <path d="M7 11 9 6l5-1 3 6Z" />
      <path fill="#969fa2" d="M4 16l1-5 5-2 3 6ZM12 14l2-5 5 2 1 5Z" />
      <path d="M1 19l2-5 5-1 2 6ZM8 19l2-5 4-1 3 6ZM16 19l1-4 4-1 2 5Z" />
    </g>
  ),
  Kohle: (
    <g stroke="#141d29" fill="#495c72">
      <path d="M2 11 8 4l8 1 2 8-7 7-8-2Z" />
      <path fill="#afc5d6" d="M2 11 8 4l8 1-7 7Z" />
      <path fill="#2a384b" d="M9 12l7-7 2 8-7 7Z" />
      <path d="M12 16l4-6 5 1 2 7-6 3Z" />
      <path fill="#bed1df" d="M12 16l4-6 5 1-4 5Z" />
    </g>
  ),
  Stückgut: (
    <g stroke="#603a22">
      <path fill="#ac6835" d="M3 5h18v16H3z" />
      <path fill="#f4c27a" d="M3 5l4-3h14v3Z" />
      <path stroke="#f6ca83" strokeWidth="3" d="M6 18 18 8" />
      <path fill="none" stroke="#e8aa5e" strokeWidth="2" d="M5 7h14v12H5z" />
    </g>
  ),
  Expressgut: (
    <g stroke="#612720">
      <path stroke="#ba462e" strokeWidth="2" d="M3 8h4M1 12h5M3 16h2" />
      <path fill="#c94d32" d="M10 5h13l-3 14H7Z" />
      <path fill="#ffdf91" stroke="none" d="m13 7 6 5-8 5 1-4 3-1-2-2Z" />
    </g>
  ),
  Post: (
    <g stroke="#634820">
      <rect x="2" y="5" width="20" height="14" rx="1.5" fill="#ffdb72" />
      <path fill="#ffeec1" d="m3 18 9-8 9 8Z" />
      <path fill="#fff4d8" d="m2 6 10 8 10-8Z" />
      <circle cx="12" cy="13" r="2" fill="#b53927" stroke="#872d20" />
    </g>
  ),
  Rundholz: (
    <g stroke="#542f20" fill="#ffce88">
      <path fill="#ad6138" d="M3 13l7-4a3.6 3.6 0 0 1 4 6l-7 4Z" />
      <path fill="#ce8050" d="M7 6.3l6-3a3.6 3.6 0 0 1 3.5 6.3l-6 3Z" />
      <path fill="#99512e" d="M11 12.4l6-3a3.6 3.6 0 1 1 3.3 6.4l-6 3.4Z" />
      <circle cx="5" cy="16" r="3.6" />
      <circle cx="12.5" cy="16" r="3.6" />
      <circle cx="8.75" cy="9.5" r="3.6" />
      <path stroke="#a25126" strokeWidth="2" d="M5 16h.1m7.4 0h.1M8.7 9.5h.1" />
    </g>
  ),
  Schnittholz: (
    <g stroke="#69451e" fill="#efb95f">
      <path fill="#ffe59e" d="M2 8h13l7-4H9z" />
      <path d="M2 8h13v4H2zM3 12h12v4H3zM2 16h13v4H2z" />
      <path fill="#c8873c" d="M15 8l7-4v12l-7 4zM15 12l7-4M15 16l7-4" />
    </g>
  ),
  Seefisch: (
    <g stroke="#183e50">
      <path
        fill="#eab568"
        stroke="#674222"
        d="M2 13h20l-3 8H5zM4 17h16m-12-4 1 8m7-8-1 8"
      />
      <path fill="#62b9ce" d="M2 8Q7 1 16 7l5-4-1 5 1 4-5-3Q7 15 2 8Z" />
      <path fill="#d2f3f3" stroke="none" d="M4 8.5Q9 13 15 8.5Z" />
      <circle cx="7" cy="7.5" r="1.25" fill="#102f40" stroke="none" />
    </g>
  ),
  Bier: (
    <g stroke="#522d18">
      <path fill="#e58b34" d="M5 4Q2 12 5 20q7 4 14 0 3-8 0-16Z" />
      <path stroke="#994717" d="M9 6q-1 8 0 15M15 6q1 8 0 15" />
      <ellipse cx="12" cy="4" rx="7" ry="2" fill="#ffc76d" />
      <path
        stroke="#354650"
        strokeWidth="2.5"
        d="M4 9q8 3 16 0M4 15q8 3 16 0"
      />
    </g>
  ),
  ...farm['Holzverarbeitung und Brauerei'],
  ...farm['Ackerbau, Mühle und Zucker'],
  ...farm['Vieh, Fleisch und Molkerei'],
  ...industryMotifs['Bergbau und Baustoffe'],
  ...industryMotifs['Hüttenwerk und Maschinenbau'],
  ...industryMotifs.Konservenfabrik,
  ...industryMotifs['Virtuelle Lieferanten'],
} satisfies Record<Commodity, React.ReactElement>;

const symbols = new Map<string, React.ReactElement>(Object.entries(motifs));

const aliases = new Map([
  ['Kalk', 'Gebrannter Kalk'],
  ['Erz', 'Eisenerz'],
  ['Rüben', 'Zuckerrüben'],
  ['Milch', 'Rohmilch'],
  ['Getreide', 'Getreidesäcke'],
  ['Langholz', 'Rundholz'],
  ['Bretter', 'Schnittholz'],
  ['Walzprofile', 'Stahlprofile'],
  ['Fahrzeuge', 'Größere Fahrzeuge'],
  ['Schweine', 'Vieh'],
  ['Schafe', 'Vieh'],
  ['Geflügel', 'Vieh'],
]);

export function loadSymbol(id: string) {
  const key = aliases.get(id) ?? id;
  return symbols.has(key) ? key : undefined;
}

type Props = { id: string; size?: number; preview?: boolean };

export function CommodityIcon({ id, size = 16, preview = false }: Props) {
  const key = loadSymbol(id);
  if (key === 'Bier' && !preview) return null;
  const motif = key ? symbols.get(key) : undefined;
  return (
    <CommodityGlyph size={size}>
      {motif ?? <path d="M3 5h18v14H3zM3 9h18M10 13h4" />}
    </CommodityGlyph>
  );
}

export function CommodityGlyph({
  size,
  children,
}: {
  size: number;
  children: React.ReactElement;
}) {
  return (
    <svg
      className="commodity-icon"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ verticalAlign: 'middle' }}
    >
      {children}
    </svg>
  );
}
