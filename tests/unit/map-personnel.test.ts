import { expect, it } from 'vitest';
import { mapPersonnel } from '../helpers/map-personnel';

it.each([
  ['esslingen-rangierer', /^treppe:esslingen-600048:/],
  ['bierwagen-rangierer', /^treppe:bierwagen-601787:/],
  ['nm-rangierer', /^treppe:nm-1:/],
  ['sax-itv-rangierer', /^itv:itv-1:1$/],
  ['sax-itv-rangierer-hinten', /^itv:itv-1:-1$/],
  ['bay243-rangierer', /^bay243:pwg-1:1$/],
  ['bay243-tritt', /^bay243:pwg-1:-1$/],
  ['bay339-rangierer', /^bay339:holz:-1$/],
  ['bay339-tritt', /^bay339:leer:1$/],
  ['bay309-rangierer', /^bay309:bay309cab-0:1$/],
  ['bay313-rangierer', /^bay313:bay313cab-0:1$/],
  ['bay309-tritt', /^bay309:bay309-0:-1$/],
  ['bay313-tritt', /^bay313:bay313-0:-1$/],
  ['sax15-rangierer', /^sax15:sax15-1:/],
  ['sax15-tritt', /^sax15:sax15-2:/],
  ['ptl-vorn', /^ptl:ptl-4529:1$/],
  ['ptl-hinten', /^ptl:ptl-4529:-1$/],
  ['rangierer-abteilwagen', /^c1:cc:1$/],
  ['rangierer-c3', /^c1:c3:1$/],
  ['rangierer-durchgangswagen', /^c1:bc4u:1$/],
  ['rangierer-gepaeckwagen', /^c1:pw4u:1$/],
])('%s: the shunter stands at the access of the vehicle', (level, expected) => {
  const { shunters, figures } = mapPersonnel(level);
  expect(shunters).toMatch(expected);
  expect(figures).toBeGreaterThan(0);
});

it.each([
  ['personal-gezogen', /^c1:wagen-04:-?1$/],
  ['personal-halt', /^c1:wagen-04:-?1$/],
  ['personal-zug', /^$/],
  ['rangierer-steigt', /^c1:wagen-04:-?1:climb$/],
  ['rangierer-geht', /^c1:wagen-04:-?1:walk$/],
  ['rangierer-bueckt', /^c1:wagen-04:-?1:duck$/],
  ['rangierer-aufstehen', /^c\d+:wagen-04:-?1:stand$/],
  ['rangierer-lok', /^c\d+:lok-01:-?1:climb$/],
  ['rangierer-loks', /^(c\d:rangierlok-\d:-?1,?){6}$/],
  ['e2e-rangierer-kuppelt', /^c1:wagen-04:-?1:couple$/],
])('%s shows the expected shunter state', (level, expected) => {
  expect(mapPersonnel(level).shunters).toMatch(expected);
});

it.each([
  ['bay-dii', 'dii-2419'],
  ['bay-dii-rueckwaerts', 'dii-2419'],
  ['bay-r33', 'r33-4701'],
  ['bay-dxi', 'dxi-2021'],
  ['e2e-ptl', 'ptl-4529'],
  ['sax-itv', 'itv-1'],
  ['sax-itv-rueckwaerts', 'itv-1'],
])('%s: the locomotive carries its crew', (level, id) => {
  expect(mapPersonnel(level).crewedLocomotives).toBe(id);
});
