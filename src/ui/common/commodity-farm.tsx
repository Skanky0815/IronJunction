const milk = (
  <g stroke="#324758" fill="#aec9d4">
    <path d="M7 3h10v4l3 4v10H4V11l3-4Z" />
    <path fill="#f3f8ee" d="M4 11h16v7H4z" />
    <path d="M6 3h12M7 7h10" strokeWidth="2" />
    <path fill="#509ac0" stroke="none" d="M12 12q-5 5 0 5t0-5" />
  </g>
);

export const farm = {
  'Holzverarbeitung und Brauerei': {
    'Leere Fässer': (
      <g stroke="#533724">
        <path fill="#bd8650" d="M5 6q-3 7 0 14 7 4 14 0 3-7 0-14Z" />
        <path
          stroke="#42525b"
          strokeWidth="2"
          d="M4 12q8 4 16 0M4 17q8 4 16 0"
        />
        <ellipse cx="12" cy="6" rx="8" ry="4.5" fill="#eaba78" />
        <ellipse cx="12" cy="6" rx="5" ry="2.4" fill="#38251a" stroke="none" />
      </g>
    ),
    'Leere Stückgutkisten': (
      <g stroke="#603a22" fill="#e1a557">
        <path d="M2 8l6-5h14v12l-6 6H2Z" />
        <path fill="#60422e" d="M2 8l6-5h14l-6 5Z" />
        <path fill="#af6c3e" d="M16 8l6-5v12l-6 6Z" />
        <path d="M2 12h14M2 17h14M5 8v13M13 8v13" />
      </g>
    ),
    Malz: (
      <g stroke="#6b391c" fill="#d78a37">
        <path d="M3 19Q1 8 12 7q1 11-9 12ZM12 21q0-10 10-10 0 10-10 10ZM13 9q0-8 8-8 0 8-8 8Z" />
        <path stroke="#ffe0a2" d="m5 16 4-6m6 8 4-4m-3-8 2-2" />
      </g>
    ),
  },
  'Ackerbau, Mühle und Zucker': {
    Mehl: (
      <g stroke="#745330" fill="#fff5d5">
        <path d="M6 3h12l-1 5q6 9 2 13H5Q1 17 7 8Z" />
        <path fill="#bc7140" d="M6 3h12v4H6Z" />
        <path d="M8 17q4-9 8 0Z" fill="#dcae66" />
      </g>
    ),
    Zuckerrüben: (
      <g stroke="#696333" fill="#fff0bc">
        <path
          fill="#82aa48"
          stroke="#385426"
          d="M12 10Q1 9 3 3q5 0 7 5Q8 1 13 1l1 7q2-6 7-5 0 7-9 7Z"
        />
        <path d="M6 11q6-5 12 0 1 4-6 12 0-3-4-6Z" />
        <path d="M7 14h4m2 3h2" />
      </g>
    ),
    Zucker: (
      <g fill="#fffef4" stroke="#586b7a">
        <path d="m2 12 5-3 6 3v7l-6 3-5-3Z" />
        <path fill="#bed4e0" d="m7 15 6-3v7l-6 3Z" />
        <path d="m2 12 5 3M11 5l6-3 5 3v8l-5 3-6-3Z" />
        <path fill="#bed4e0" d="m17 8 5-3v8l-5 3Z" />
        <path d="m11 5 6 3" />
      </g>
    ),
    Rübenschnitzel: (
      <g stroke="#74502b" fill="#b57538">
        <path d="M2 11h20l-3 9H5Z" />
        <path stroke="#fff1b1" d="M6 15h12" />
        <path
          stroke="#997a35"
          strokeWidth="2.6"
          d="m4 10 5-4 4 4 6-5M8 10l5-7 6 7"
        />
        <path stroke="#f8d67c" d="m6 10 3-2 3 2 5-4" />
      </g>
    ),
  },
  'Vieh, Fleisch und Molkerei': {
    Vieh: (
      <g stroke="#503526" fill="#ac6039">
        <path fill="#f9deaa" d="M9 7Q2 8 2 2q-3 10 7 9M15 7q7 1 7-5 3 10-7 9" />
        <path d="M5 9Q4 4 12 4t7 5l-2 10H7Z" />
        <path fill="#fff2d6" stroke="none" d="M9 5h6l-3 11Z" />
        <rect x="5" y="14" width="14" height="8" rx="4" fill="#f4b39b" />
        <path strokeWidth="2.3" d="M8 10h.1m7.8 0h.1M9 18h.1m5.8 0h.1" />
      </g>
    ),
    Pferde: (
      <g stroke="#4b2a1c" fill="#b86d3e">
        <path fill="#56392b" d="M11 5q10-2 11 16H11Z" />
        <path d="M3 14 8 6 7 2l5 3 3-3v6q4 5 3 13H9l4-9-6 6-5-1Z" />
        <path stroke="#f6ddb0" strokeWidth="2" d="m5 11 4 4" />
        <circle cx="10" cy="9" r="1" />
      </g>
    ),
    Fleisch: (
      <g stroke="#78292a">
        <path fill="#f8c5a8" d="M2 13Q1 5 11 3q9-2 11 6 2 5-6 7-4 7-10 5Z" />
        <path
          fill="#cf5146"
          stroke="none"
          d="M4 12Q4 5 14 5q7 0 6 6-1 2-6 4-5 7-9 2Z"
        />
        <circle cx="14.5" cy="9.5" r="3" fill="#fff4d6" />
      </g>
    ),
    Rohmilch: milk,
    Trinkmilch: milk,
    Käse: (
      <g stroke="#81531b" fill="#f6b82c">
        <path d="M2 11 16 3q6 2 6 8v9H2Z" />
        <path fill="#ffe781" d="M2 11 16 3q6 2 6 8Z" />
        <path
          stroke="#ba7619"
          strokeWidth="3"
          d="M7 16h.1M13 14h.1M18 17h.1M16 8h.1"
        />
      </g>
    ),
  },
};
