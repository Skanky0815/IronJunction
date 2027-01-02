import { borriesNumber } from '../shared/s101-borries';
import { p42Models } from '../shared/p42-family';
import {
  passengerLiveries,
  type PassengerKey,
} from '../rendering/p42-liveries';
import { purchasedVehicle } from '../simulation/procurement';
import { locomotiveClass } from '../simulation/locomotive-classes';

function preview(model: string, id: string, number: string) {
  const c = locomotiveClass(model)!;
  const vehicle = purchasedVehicle({
    id,
    model: c.model,
    serial: 1,
    time: 0,
    visit: null,
    pickup: null,
  });
  return { ...vehicle, number };
}

export const s3Vehicle = () => preview('Preußische S 3', 's3-233', 'S 3 · 233');
export const s3ElVehicle = () =>
  preview('Elsaß-Lothringische S 3', 's3el-201', 'S 3 · 201');
export const s4ElVehicle = () =>
  preview('Elsaß-Lothringische S 4', 's4el-401', 'S 4 · 401');
export const s4Vehicle = () => preview('Preußische S 4', 's4-52', 'S 4 · 52');
export const s51Vehicle = () =>
  preview('Preußische S 5.1', 's51-505', 'S 5.1 · 505');
export const p42Vehicle = () =>
  preview('Preußische P 4.2', 'p42-1903', 'P 4.2 · 1903');
export const p2MVehicle = () =>
  preview('Mecklenburgische P 2', 'p2m-60', 'P 2 · 60');
export const g1Vehicle = () =>
  preview('Preußische G 1', 'g1-4101', 'G 1 · 4101');
export const g2Vehicle = () =>
  preview('Preußische G 2', 'g2-4102', 'G 2 · 4102');
export const g41Vehicle = () =>
  preview('Preußische G 4.1', 'g41-4104', 'G 4.1 · 4104');
export const g42Vehicle = () =>
  preview('Preußische G 4.2', 'g42-4105', 'G 4.2 · 4105');
export const g43Vehicle = () =>
  preview('Preußische G 4.3', 'g43-4106', 'G 4.3 · 4106');
export const g51Vehicle = () =>
  preview('Preußische G 5.1', 'g51-4107', 'G 5.1 · 4107');
export const g54Vehicle = () =>
  preview('Preußische G 5.4', 'g54-4110', 'G 5.4 · 4110');
export const p1Vehicle = () =>
  preview('Preußische P 1', 'p1-2101', 'P 1 · 2101');
export const p2Vehicle = () =>
  preview('Preußische P 2', 'p2-1501', 'P 2 · 1501');
export const p32Vehicle = () =>
  preview('Preußische P 3.2', 'p32-1731', 'P 3.2 · 1731');
export const p31MVehicle = () =>
  preview('Mecklenburgische P 3.1', 'p31m-101', 'P 3.1 · 101');
export const p31Vehicle = () =>
  preview('Preußische P 3.1', 'p31-1601', 'P 3.1 · 1601');
export const s2Vehicle = () =>
  preview('Preußische S 2', 's2-357', 'S 2 · 357');
export const s7Vehicle = () =>
  preview('Preußische S 7', 's7-703', 'S 7 · 703');
export const p7Vehicle = () =>
  preview('Preußische P 7', 'p7-2303', 'P 7 · 2303');
export const p10Vehicle = () =>
  preview('Preußische P 10', 'p10-2109', 'P 10 · 2109');
export const p6Vehicle = () =>
  preview('Preußische P 6', 'p6-2124', 'P 6 · 2124');
export const xiih2Vehicle = () =>
  preview('Sächsische XII H2', 'xiih2-651', 'XII H2 · 651');
export const p41Vehicle = () =>
  preview('Preußische P 4.1', 'p41-1827', 'P 4.1 · 1827');
export const p41oVehicle = () =>
  preview('Oldenburgische P 4.1', 'p41o-107', 'P 4.1 · 107');
export const s52oVehicle = () =>
  preview('Oldenburgische S 5.2', 's52o-210', 'S 5.2 · 210');
export const s3oVehicle = () =>
  preview('Oldenburgische S 3', 's3o-151', 'S 3 · 151');
export const s52Vehicle = () =>
  preview('Preußische S 5.2', 's52-502', 'S 5.2 · 502');
export const s6Vehicle = () => preview('Preußische S 6', 's6-624', 'S 6 · 624');
export const s102Vehicle = () =>
  preview('Preußische S 10.2', 's102-1201', 'S 10.2 · 1201');
export const s10Vehicle = () =>
  preview('Preußische S 10', 's10-1008', 'S 10 · 1008');
export const s101ElVehicle = () =>
  preview('Elsaß-Lothringische S 10.1', 's101el-1101', 'S 10.1 · 1101');
export const s101Vehicle = () =>
  preview('Preußische S 10.1', 's101-1108', 'S 10.1 · 1108');

export function regionalPassenger(key: PassengerKey) {
  return preview(
    p42Models[key],
    key + '-preview',
    passengerLiveries[key].number,
  );
}

export const viiiv1Vehicle = () =>
  preview('Sächsische VIII V1', 'viiiv1-146', 'VIII V1 · 146');
export const borriesVehicle = () =>
  preview(
    'Elsaß-Lothringische S 10.1 von Borries',
    's101b-1105',
    borriesNumber,
  );

export const s5ElVehicle = () =>
  preview('Elsaß-Lothringische S 5', 's5el-501', 'S 5 · 501');
