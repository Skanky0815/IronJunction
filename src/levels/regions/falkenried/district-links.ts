export const districtLinks = [
  {
    id: 'Westmark',
    name: 'Westmark',
    size: 'provinz',
    at: [110, -120],
    via: 'grossstadt',
    meters: 4000,
    sections: 2,
  },
  {
    id: 'Ostheide',
    name: 'Ostheide',
    size: 'provinz',
    at: [960, 80],
    via: 'oststadt',
    meters: 6000,
    sections: 2,
  },
] as const;

export const viaHarbour = ['grossstadt', 'westhafen', 'rosenburg'] as const;
export const harbourPassenger = { city: 300, dwell: 120, junction: 360 };
