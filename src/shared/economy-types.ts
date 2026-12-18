export type Commodity =
  | 'Kartoffeln'
  | 'Getreidesäcke'
  | 'Rundholz'
  | 'Schnittholz'
  | 'Schotter'
  | 'Stückgut'
  | 'Expressgut'
  | 'Bier'
  | 'Seefisch'
  | 'Post'
  | 'Kohle';
export type IndustryId =
  | 'falkenried'
  | 'k1'
  | 'f1'
  | 'f2'
  | 'k2'
  | 'l1'
  | 'g4'
  | 'kwCoal'
  | 'kwLogs'
  | 'kwRamp'
  | 'saw'
  | 'mine'
  | 'goodsShed'
  | 'lindenau'
  | 'westhafen'
  | 'bw';
export type LoadingSite =
  | 'k1'
  | 'k1a'
  | 'k3'
  | 'f1a'
  | 'f1'
  | 'f2'
  | 'k2'
  | 'l1'
  | 'g4'
  | 'kwCoal'
  | 'loading'
  | 'kwRamp'
  | 'saw'
  | 'sawLogs'
  | 'mine'
  | 'goodsShed'
  | 'coal2'
  | 'coal';
export type ProductionStatus =
  'active' | 'closed' | 'shortage' | 'full' | 'interrupted';
export type StoreState = {
  commodity: Commodity;
  amount: number;
  produced: number;
  consumed: number;
};
export type RecipeState = {
  running: boolean;
  elapsed: number;
  status: ProductionStatus;
};
export type IndustryState = {
  id: IndustryId;
  stores: StoreState[];
  recipes: RecipeState[];
};
export type DemandKind = 'receive' | 'dispatch';
export type CargoDemand = {
  id: string;
  industryId: IndustryId;
  commodity: Commodity;
  kind: DemandKind;
  amount: number;
  createdAt: number;
  status: 'open' | 'fulfilled' | 'cancelled';
  closedAt: number | null;
};
export type TransportStatus =
  'open' | 'dispatched' | 'inTransit' | 'partial' | 'fulfilled' | 'cancelled';
export type TransportOrder = {
  id: string;
  demandId: string;
  from: IndustryId;
  to: IndustryId;
  commodity: Commodity;
  amount: number;
  assigned: number;
  loaded: number;
  delivered: number;
  createdAt: number;
  cancelled: boolean;
  status: TransportStatus;
  closedAt: number | null;
};
export type Economy = {
  industries: IndustryState[];
  demands: CargoDemand[];
  transports: TransportOrder[];
  nextId: number;
  planAt: number;
};
export type CargoOrder = {
  id: string;
  vehicleId: string;
  transportId: string;
  from: IndustryId;
  to: IndustryId;
  site: LoadingSite;
  operation: 'load' | 'unload';
  commodity: Commodity;
  amount: number;
  duration: number;
  remaining: number;
  phase: 'pending' | 'working' | 'ready' | 'collected';
  parkedAt?: number;
  stockWaitReported?: true;
};
