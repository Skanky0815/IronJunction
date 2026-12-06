import { freightPwTurnState } from '../kit-freight';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'uebergabe-pw-umfahren',
  title: {
    name: 'Testebene',
    kind: 'Übergabelok nach Abstellen des Pw · Umfahren',
  },
  build: freightPwTurnState,
};
