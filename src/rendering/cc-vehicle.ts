import { bccModels, ccModels } from '../shared/coach-templates';
import type { Vehicle } from '../shared/types';
import type { CcVariant } from './cc-spec';
export const SAX_C95_MODEL = 'C Sa 95 · Sächsischer Zweiachser';
export const SAX_BC01_MODEL = 'BC · Sächsischer Zweiachser';
export const SAX_C13_MODEL = 'C4 Sa 13 · Sächsischer Abteilwagen III. Klasse';
export const SAX_AB97_MODEL =
  'B4 Sa 97 · Sächsischer Abteilwagen I./II. Klasse';
export const SAX_BC97_MODEL =
  'BC4 Sa 97 · Sächsischer Abteilwagen II./III. Klasse';
export const SAX_AB_MODEL = 'ABB · Sächsischer Abteilwagen I./II. Klasse';
export const SAX_BC_MODEL = 'BCC · Sächsischer Abteilwagen II./III. Klasse';
export const SAX3322_MODEL = 'C4 Sa 11 · Sächsischer Abteilwagen III. Klasse';
export const SAX_ONE_MODEL =
  'C4 Sa 11 · Sächsischer Abteilwagen III. Klasse mit einem Zwischenabteil';
export const ABC4_MODEL = 'ABC4 · Vierachsiger Abteilwagen I./II./III. Klasse';
export const AB4_MODEL = 'AB4 · Vierachsiger Abteilwagen I./II. Klasse';
export const ccDrafts = {
  cc12: 'CC pr 12 · Ib 4a II',
  cc12a: 'CC pr 12a · Ib 4a III',
};
export const CC_MODEL = 'CC · Vierachsiger Abteilwagen III. Klasse';
const ccVehicleModels = new Set<string>([
  SAX_C95_MODEL,
  SAX_BC01_MODEL,
  CC_MODEL,
  ...Object.values(ccDrafts),
  ...Object.values(ccModels),
  ...Object.values(bccModels),
  ABC4_MODEL,
  AB4_MODEL,
  SAX3322_MODEL,
  SAX_ONE_MODEL,
  SAX_BC_MODEL,
  SAX_AB_MODEL,
  SAX_BC97_MODEL,
  SAX_AB97_MODEL,
  SAX_C13_MODEL,
]);
export function isCcVehicle(v: Pick<Vehicle, 'kind' | 'model'>) {
  return v.kind === 'coach' && ccVehicleModels.has(v.model);
}
export function ccVehicleVariant(v: Pick<Vehicle, 'model'>): CcVariant {
  if (v.model === ccDrafts.cc12) return 'cc12';
  if (v.model === ccDrafts.cc12a) return 'cc12a';
  if (v.model === ccModels.cc04) return 'cc04';
  if (v.model === ccModels.cc06) return 'cc06';
  if (v.model === bccModels.bcc05) return 'bcc05';
  if (v.model === bccModels.bcc07) return 'bcc07';
  if (v.model === SAX_C95_MODEL) return 'saxC95';
  if (v.model === SAX_BC01_MODEL) return 'saxBC01';
  if (v.model === SAX_C13_MODEL) return 'saxC13';
  if (v.model === SAX_AB97_MODEL) return 'saxAB97';
  if (v.model === SAX_BC97_MODEL) return 'saxBC97';
  if (v.model === SAX_AB_MODEL) return 'saxAB';
  if (v.model === SAX_BC_MODEL) return 'saxBC';
  if (v.model === SAX_ONE_MODEL) return 'saxOne';
  if (v.model === SAX3322_MODEL) return 'sax3322';
  return v.model === AB4_MODEL ? 'ab4' : v.model === ABC4_MODEL ? 'abcc' : 'cc';
}
