export type LedgerCategory =
  | 'Fracht'
  | 'Zugleistung'
  | 'Kohle'
  | 'Wasser'
  | 'Reparatur'
  | 'Unterhalt'
  | 'Beschaffung'
  | 'Personal'
  | 'Strafen';
export type LedgerEntry = {
  id: number;
  time: number;
  amount: number;
  category: LedgerCategory;
  text: string;
  ref: string | null;
};
export type LedgerPeriod = {
  period: number;
  income: number;
  expenses: number;
};
export type CoalDelivery = { id: number; amount: number; dueAt: number };
export type Ledger = {
  balance: number;
  totals: Record<LedgerCategory, number>;
  entries: LedgerEntry[];
  nextId: number;
  upkeepDue: number;
  upkeepAt: number;
  coalDeliveries: CoalDelivery[];
  hours: LedgerPeriod[];
  days: LedgerPeriod[];
};
