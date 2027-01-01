import { useState } from 'react';
import type { GameState } from '../../shared/types';
import type { RegionalFreight } from '../../shared/regional-freight';
import { IndustryTabs, MaterialFlow } from '../economy/IndustryDialog';

type Props = { state: GameState; port: NonNullable<RegionalFreight['port']> };

export function PortIndustries({ state, port }: Props) {
  const [id, select] = useState('g4');
  const view = {
    ...state,
    economy: port.economy,
    linked: { ...state.linked!, regionalSites: port.sites },
  };
  return (
    <>
      <IndustryTabs state={view} id={id} onChange={select} />
      <MaterialFlow state={view} id={id} key={id} />
    </>
  );
}
