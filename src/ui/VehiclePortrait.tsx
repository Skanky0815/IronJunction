import { schwerinModels } from '../shared/schwerin';
import { saxonTankTypes } from '../shared/saxon-tanks';
import { p42Key } from '../shared/p42-family';
import { ptlModels } from '../shared/ptl-geometry';
import { VicPortrait } from './VicPortrait';
import { bay339Number, isBay339 } from '../shared/bay339';
import { PtlPortrait } from './PtlPortrait';
import { BeerPortrait } from './BeerPortrait';
import { S1Portrait } from './S1Portrait';
import { G10lPortrait } from './G10lPortrait';
import { T161Portrait } from './T161Portrait';
import { ShortPortrait } from './ShortPortrait';
import { NmPortrait } from './NmPortrait';
import { KesselPortrait } from './KesselPortrait';
import { GmlPortrait } from './GmlPortrait';
import { Iic13Portrait } from './Iic13Portrait';
import { A8Portrait } from './A8Portrait';
import { OtPortrait } from './OtPortrait';
import { FischwagenPortrait } from './FischwagenPortrait';
import { PfwPortrait } from './PfwPortrait';
import { SsmlPortrait } from './SsmlPortrait';
import { FlatWagonPortrait } from './FlatWagonPortrait';
import { HrmzPortrait } from './HrmzPortrait';
import { Pw4Portrait } from './Pw4Portrait';
import { OmmkPortrait } from './OmmkPortrait';
import { P8Portrait } from './P8Portrait';
import { S9Portrait } from './S9Portrait';
import { G3Portrait } from './G3Portrait';
import { ExpressPortrait } from './ExpressPortrait';
import { PwPostPortrait } from './PwPostPortrait';
import { CcPortrait } from './CcPortrait';
import { G81Portrait } from './G81Portrait';
import { PwPortrait } from './PwPortrait';
import { pwVehicleMark } from '../rendering/pw-vehicle';
import { SmlPortrait } from './SmlPortrait';
import { smlLoad } from '../rendering/sml-vehicle';
import { T11Portrait } from './T11Portrait';
import { T3Portrait } from './T3Portrait';
import { Pw3Portrait } from './Pw3Portrait';
import { CompartmentCoachPortrait } from './CompartmentCoachPortrait';
import { OmkPortrait } from './OmkPortrait';
import { G10Portrait } from './G10Portrait';
import type { ReactNode } from 'react';
import type { Vehicle } from '../shared/types';
import { vehicleKind } from '../rendering/vehicle-kinds';
import type { VehicleKind } from '../rendering/vehicle-kinds';
import { wagonClass } from '../simulation/wagon-classes';
import { WagonSide } from './catalog/WagonSide';
import { locomotiveClass } from '../simulation/locomotive-classes';

function CssTrain({ vehicle }: { vehicle: Pick<Vehicle, 'model' | 'kind'> }) {
  const tender = !!locomotiveClass(vehicle.model)?.tender;
  return (
    <div
      className={`css-train ${vehicle.kind} ${tender ? 'g8' : ''}`}
      aria-hidden="true"
    >
      <span className="train-cab" />
      <span className="train-hood" />
      <span className="train-front" />
      {tender && <span className="train-tender" />}
      <i />
      <i />
    </div>
  );
}

type PortraitVehicle = Pick<Vehicle, 'model' | 'kind' | 'administration'> & {
  number?: string;
  brakeCab?: boolean;
  length?: number;
  load?: number;
  capacity?: number;
  cargo?: string;
  livery?: string;
};

function Drawing({ vehicle }: { vehicle: PortraitVehicle }) {
  const c = vehicle.kind === 'locomotive' ? null : wagonClass(vehicle.model);
  const cab = vehicle.brakeCab ?? c?.cab === 'always';
  return c ? <WagonSide c={c} cab={cab} /> : <CssTrain vehicle={vehicle} />;
}

export function VehiclePortrait({
  vehicle,
  caption = true,
}: {
  vehicle: PortraitVehicle;
  caption?: boolean;
}) {
  return (
    <div className="vehicle-preview">
      <PortraitImage vehicle={vehicle} />
      {caption && <span>{portraitCaption(vehicle.model)}</span>}
    </div>
  );
}
type Portrait = (vehicle: PortraitVehicle) => ReactNode;
const PORTRAITS: Partial<Record<VehicleKind, Portrait>> = {
  vib: (v) => <VicPortrait vib number={v.number} />,
  wt5: (v) => <VicPortrait wt5 number={v.number} />,
  vic: (v) => <VicPortrait number={v.number} />,
  gt44: (v) => <PtlPortrait gt44 number={v.number} />,
  itv: (v) => <PtlPortrait itv number={v.number} />,
  dii: (v) => <PtlPortrait dii number={v.number} />,
  r33: (v) => <PtlPortrait r33 number={v.number} />,
  dxi: (v) => <PtlPortrait dxi number={v.number} />,
  ptl: (v) => (
    <PtlPortrait altona={v.model === ptlModels.preussen} number={v.number} />
  ),
  nm: (v) => <NmPortrait model={v.model} number={v.number} />,
  gml: (v) => <GmlPortrait vehicle={v} />,
  iic13: (v) => <Iic13Portrait vehicle={v} />,
  v: (v) => (
    <A8Portrait
      {...v}
      brakeCab={v.brakeCab ?? wagonClass(v.model)?.cab === 'always'}
    />
  ),
  ot: (v) => <OtPortrait {...v} />,
  bierwagen: (v) => (
    <BeerPortrait model={v.model} cab={!!v.brakeCab} number={v.number} />
  ),
  fischwagen: () => <FischwagenPortrait />,
  shortWagon: (v) => <ShortPortrait {...v} />,
  topf: (v) => <KesselPortrait cab={!!v.brakeCab} model={v.model} />,
  kessel: (v) => {
    const type = saxonTankTypes.find((t) => t.model === v.model);
    return (
      <KesselPortrait
        cab={type?.cab ?? !!v.brakeCab}
        number={
          v.number?.endsWith(' P') ? v.number : (type?.number ?? v.number)
        }
        model={v.model}
      />
    );
  },
  pfw: (v) => <PfwPortrait vehicle={v} />,
  ssml: (v) => <SsmlPortrait vehicle={v} />,
  'flat-wagon': (v) => <FlatWagonPortrait vehicle={v} />,
  gwl: (v) => <ExpressPortrait vehicle={v} />,
  pwpostl: (v) => <ExpressPortrait vehicle={v} />,
  local: (v) => <ExpressPortrait vehicle={v} />,
  express: (v) => <ExpressPortrait vehicle={v} />,
  g81: (v) => <G81Portrait model={v.model} number={v.number} />,
  p8: (v) => <P8Portrait model={v.model} number={v.number} />,
  xviiih: (v) => <S9Portrait freight="xviiih" number={v.number} />,
  bay55: (v) => <S9Portrait freight="bay55" number={v.number} />,
  g34h: (v) => <S9Portrait freight="g34h" number={v.number} />,
  p35n: (v) => <S9Portrait passenger number={v.number} />,
  s36: () => <S9Portrait bayern />,
  s9: () => <S9Portrait />,
  p31: (v) => (
    <S1Portrait
      series={v.model === 'Mecklenburgische P 3.1' ? 'p31m' : 'p31'}
      number={v.number}
    />
  ),
  g1: (v) => <S1Portrait series="g1" number={v.number} />,
  g2: (v) => <S1Portrait series="g2" number={v.number} />,
  g41: (v) => <S1Portrait series="g41" number={v.number} />,
  g42: (v) => <S1Portrait series="g42" number={v.number} />,
  g43: (v) => <S1Portrait series="g43" number={v.number} />,
  g51: (v) => <S1Portrait series="g51" number={v.number} />,
  g54: (v) => <S1Portrait series="g54" number={v.number} />,
  p1: (v) => <S1Portrait series="p1" number={v.number} />,
  p2: (v) => (
    <S1Portrait
      series={v.model === 'Mecklenburgische P 2' ? 'p2m' : 'p2'}
      number={v.number}
    />
  ),
  p32: (v) => <S1Portrait series="p32" number={v.number} />,
  viiiv1: (v) => <S1Portrait series="viiiv1" number={v.number} />,
  s2: (v) => <S1Portrait series="s2" number={v.number} />,
  s7: (v) => <S1Portrait series="s7" number={v.number} />,
  p7: (v) => <S1Portrait series="p7" number={v.number} />,
  p10: (v) => <S1Portrait series="p10" number={v.number} />,
  p6: (v) => <S1Portrait series="p6" number={v.number} />,
  xiih2: (v) => <S1Portrait series="xiih2" number={v.number} />,
  p41: (v) => <S1Portrait series="p41" number={v.number} />,
  p42: (v) => (
    <S1Portrait series={p42Key(v.model) ?? 'p42'} number={v.number} />
  ),
  p41o: (v) => <S1Portrait series="p41o" number={v.number} />,
  s52o: (v) => <S1Portrait series="s52o" number={v.number} />,
  s3o: (v) => <S1Portrait series="s3o" number={v.number} />,
  s52: (v) => <S1Portrait series={5.2} number={v.number} />,
  s6: (v) => <S1Portrait series={6} number={v.number} />,
  s10: (v) => <S1Portrait series={10} number={v.number} />,
  s102: (v) => <S1Portrait series={10.2} number={v.number} />,
  s101: (v) => (
    <S1Portrait
      series={
        v.model === 'Elsaß-Lothringische S 10.1 von Borries'
          ? 's101b'
          : v.model === 'Elsaß-Lothringische S 10.1'
            ? 's101el'
            : 10.1
      }
      number={v.number}
    />
  ),
  s51: (v) => (
    <S1Portrait
      series={v.model === 'Elsaß-Lothringische S 5' ? 's5el' : 5.1}
      number={v.number}
    />
  ),
  s4: (v) => <S1Portrait series={4} number={v.number} />,
  s3: (v) => (
    <S1Portrait
      series={
        v.model === 'Elsaß-Lothringische S 4'
          ? 's4el'
          : v.model === 'Elsaß-Lothringische S 3'
            ? 's3el'
            : 3
      }
      number={v.number}
    />
  ),
  s1: (v) => <S1Portrait number={v.number} />,
  g12: (v) => <G10lPortrait model={v.model} number={v.number} />,
  g10l: (v) => <G10lPortrait model={v.model} number={v.number} />,
  g3: (v) => <G3Portrait model={v.model} number={v.number} />,
  post: (v) => <PwPostPortrait post number={v.number} load={v.load} />,
  pwpost: (v) => <PwPostPortrait load={v.load} />,
  pw: (v) => (
    <PwPortrait number={v.number} load={v.load} mark={pwVehicleMark(v)} />
  ),
  hrmz: (v) => (
    <HrmzPortrait
      bayNumber={
        isBay339(v.model)
          ? (v.number ?? bay339Number(1, wagonClass(v.model)?.cab === 'always'))
          : undefined
      }
      loaded={isBay339(v.model) && (v.load ?? 0) > 0}
      administration={v.administration}
      cab={v.brakeCab ?? wagonClass(v.model)?.cab === 'always'}
    />
  ),
  sml: (v) => smlPortrait(v),
  cc: (v) => <CcPortrait vehicle={v} />,
  t18: (v) => <T161Portrait model={v.model} number={v.number} />,
  t161: (v) => <T161Portrait model={v.model} number={v.number} />,
  t11: (v) => <T11Portrait model={v.model} number={v.number} />,
  t3: (v) => <T3Portrait model={v.model} number={v.number} />,
  pw4: (v) => <Pw4Portrait vehicle={v} />,
  pw3: (v) => (
    <Pw3Portrait
      load={v.load}
      number={v.model === schwerinModels.mffepw3 ? v.number : undefined}
    />
  ),
  'compartment-coach': (v) => <CompartmentCoachPortrait vehicle={v} />,
  ommk: (v) => <OmmkPortrait vehicle={v} />,
  omk: (v) => <OmkPortrait vehicle={{ ...v, brakeCab: v.brakeCab ?? false }} />,
  g10: (v) => (
    <G10Portrait
      administration={v.administration}
      number={v.number}
      cab={v.brakeCab ?? false}
    />
  ),
};
function PortraitImage({ vehicle }: { vehicle: PortraitVehicle }) {
  const kind = vehicleKind(vehicle);
  const portrait = kind ? PORTRAITS[kind] : undefined;
  return portrait ? portrait(vehicle) : <Drawing vehicle={vehicle} />;
}
function smlPortrait(vehicle: PortraitVehicle) {
  return (
    <SmlPortrait
      administration={vehicle.administration}
      cab={vehicle.brakeCab ?? false}
      load={smlLoad({ load: vehicle.load ?? 0, cargo: vehicle.cargo ?? '' })}
    />
  );
}

function portraitCaption(model: string) {
  return model.replace('Preußische ', '').replace('Preußischer ', '');
}
