import { ptlSetup } from './asset-lab-ptl';
import { s36Setup } from './asset-lab-s36';
import { t18Setup } from './asset-lab-t18';
import { goodsSetup } from './asset-lab-goods';
import { townSetup } from './asset-lab-town';
import { gmlSetup } from './asset-lab-gml';
import { ssmlSetup } from './asset-lab-ssml';
import { bay339Setup } from './asset-lab-hrmz';
import { flatWagonsSetup } from './asset-lab-flat-wagons';
import { p8Setup } from './asset-lab-p8';
import { s9Setup } from './asset-lab-s9';
import { t161Setup } from './asset-lab-t161';
import { g3Setup } from './asset-lab-g3';
import { s1Setup, g12Setup, g10lSetup } from './asset-lab-g10l';
import { expressSetup } from './asset-lab-express';
import { ccSetup } from './asset-lab-cc';
import { personnelSetup } from './asset-lab-personnel';
import { g81Setup } from './asset-lab-g81';
import { t11Setup } from './asset-lab-t11';
import { t3Setup } from './asset-lab-t3';
import { pw3Setup } from './asset-lab-pw3';
import { compartmentCoachSetup } from './asset-lab-compartment-coach';
import type { Graphics } from '../rendering/scene';
import { omkSetup } from './asset-lab-omk';
import { g10Setup } from './asset-lab-g10';
import { sleeperSetup, turnoutSleeperSetup } from './asset-lab-sleepers';
import { treeStudySetup } from './asset-lab-tree-study';
import { boardsSetup } from './asset-lab-boards';
import { groundSetup } from './asset-lab-state';

export function drawLabBed(g: Graphics, grid: boolean, track: Graphics) {
  g.clear();
  track.clear();
  if (suppressTrack()) return;
  if (grid)
    for (let x = -80; x <= 80; x++)
      g.moveTo(x, -24)
        .lineTo(x, 24)
        .stroke({ color: 0xb5bda9, width: x % 5 === 0 ? 0.035 : 0.012 });
  if (grid)
    for (let y = -24; y <= 24; y++)
      g.moveTo(-80, y)
        .lineTo(80, y)
        .stroke({ color: 0xb5bda9, width: y % 5 === 0 ? 0.035 : 0.012 });
  if (goodsSetup()) return;
  g.rect(-25, -1.7, 50, 3.4).fill(0xc0c0ab);
  drawDefaultTrack(track);
}

function drawDefaultTrack(g: Graphics) {
  for (let x = -25; x <= 25; x += 0.65)
    g.rect(x - 0.11, -1.25, 0.22, 2.5).fill(0x807861);
  for (const y of [-1.435 / 2, 1.435 / 2])
    g.moveTo(-25, y).lineTo(25, y).stroke({ color: 0x565e54, width: 0.09 });
}

function suppressTrack() {
  return (
    townSetup() ||
    gmlSetup() ||
    ssmlSetup() ||
    flatWagonsSetup() ||
    bay339Setup() ||
    expressSetup() ||
    ccSetup() ||
    personnelSetup() ||
    locomotiveSetup() ||
    pw3Setup() ||
    compartmentCoachSetup() ||
    omkSetup() ||
    g10Setup() ||
    groundSetup() ||
    boardsSetup() ||
    treeStudySetup() ||
    sleeperSetup() ||
    turnoutSleeperSetup()
  );
}

function locomotiveSetup() {
  return (
    p8Setup() ||
    s9Setup() ||
    s36Setup() ||
    ptlSetup() ||
    t18Setup() ||
    t161Setup() ||
    g3Setup() ||
    s1Setup() ||
    g12Setup() ||
    g10lSetup() ||
    g81Setup() ||
    t11Setup() ||
    t3Setup()
  );
}
