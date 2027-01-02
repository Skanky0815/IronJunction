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
  | 'Kohle'
  | 'Leere Fässer'
  | 'Leere Stückgutkisten'
  | 'Malz'
  | 'Mehl'
  | 'Zuckerrüben'
  | 'Zucker'
  | 'Rübenschnitzel'
  | 'Vieh'
  | 'Pferde'
  | 'Fleisch'
  | 'Rohmilch'
  | 'Trinkmilch'
  | 'Käse'
  | 'Eisenerz'
  | 'Kalkstein'
  | 'Gebrannter Kalk'
  | 'Ton'
  | 'Ziegel'
  | 'Dachpfannen'
  | 'Stahlprofile'
  | 'Schienen'
  | 'Maschinen'
  | 'Größere Fahrzeuge'
  | 'Weißblech'
  | 'Konserven'
  | 'Salz'
  | 'Petroleum'
  | 'Teer';
export type IndustryId = string;
export type LoadingSite = string;
export type ProductionStatus =
  'active' | 'closed' | 'shortage' | 'full' | 'interrupted';
export type StoreState = {
  sold?: number;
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
  awaiting?: true;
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
  plan?: number;
  duration: number;
  remaining: number;
  phase: 'pending' | 'working' | 'ready' | 'collected';
  parkedAt?: number;
  stockWaitReported?: true;
  held?: true;
  settled?: number;
};

export type IsolatedStores = Record<
  string,
  import('../simulation/industry-config').StoreConfig[]
>;
