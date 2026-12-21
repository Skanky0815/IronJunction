import { describePtl } from './asset-lab-ptl';
import { describeS36 } from './asset-lab-s36';
import { describeT18 } from './asset-lab-t18';
import { describeP8 } from './asset-lab-p8';
import { describeS9 } from './asset-lab-s9';
import { describeT161 } from './asset-lab-t161';
import { describeG3 } from './asset-lab-g3';
import { describeG10l } from './asset-lab-g10l';
import { describeG81 } from './asset-lab-g81';
import { describeT11 } from './asset-lab-t11';
import { describeT3 } from './asset-lab-t3';
export function describeEngines() {
  describeT3();
  describeT11();
  describeP8();
  describeS9();
  describeT161();
  describeS36();
  describePtl();
  describeT18();
  describeG3();
  describeG10l();
  describeG81();
}
