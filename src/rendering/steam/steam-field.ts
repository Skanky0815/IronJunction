export const PUFF_FLOATS = 16;
export const GLOBAL_BUDGET = 2048;
export const REBASE_AFTER = 2048;

export type Puff = {
  x: number;
  y: number;
  z: number;
  birth: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  size: number;
  grown: number;
  shade: number;
  alpha: number;
  seed: number;
  rise: number;
  drag: number;
  sway: number;
  lasting?: boolean;
};

function createStore(capacity: number) {
  return {
    capacity,
    data: new Float32Array(capacity * PUFF_FLOATS),
    deaths: new Float64Array(capacity).fill(-Infinity),
    head: 0,
    used: 0,
    epoch: 0,
    version: 0,
    emitted: 0,
    lastDeath: -Infinity,
    livelyUntil: -Infinity,
  };
}
type Store = ReturnType<typeof createStore>;

function clear(store: Store) {
  store.deaths.fill(-Infinity);
  store.head = 0;
  store.used = 0;
  store.lastDeath = -Infinity;
  store.livelyUntil = -Infinity;
  store.version++;
}

function rebase(store: Store, time: number) {
  const shift = time - store.epoch;
  for (let i = 0; i < store.used; i++) store.data[i * PUFF_FLOATS + 3] -= shift;
  store.epoch = time;
}

function write(store: Store, p: Puff) {
  store.data.set(
    [
      p.x,
      p.y,
      p.z,
      p.birth - store.epoch,
      p.vx,
      p.vy,
      p.vz,
      p.life,
      p.size,
      p.grown,
      p.shade,
      p.alpha,
      p.seed,
      p.rise,
      p.drag,
      p.sway,
    ],
    store.head * PUFF_FLOATS,
  );
}

function emit(store: Store, p: Puff) {
  if (store.used && store.lastDeath <= p.birth) clear(store);
  if (!store.used) store.epoch = Math.floor(p.birth);
  if (p.birth - store.epoch > REBASE_AFTER) rebase(store, Math.floor(p.birth));
  write(store, p);
  const death = p.birth + p.life;
  store.deaths[store.head] = death;
  store.head = (store.head + 1) % store.capacity;
  store.used = Math.min(store.capacity, store.used + 1);
  store.lastDeath = Math.max(store.lastDeath, death);
  if (!p.lasting) store.livelyUntil = Math.max(store.livelyUntil, death);
  store.version++;
  store.emitted++;
}

function alive(store: Store, time: number) {
  let count = 0;
  for (let i = 0; i < store.used; i++) if (store.deaths[i] > time) count++;
  return count;
}

export function createSteamField(capacity = GLOBAL_BUDGET) {
  const store = createStore(capacity);
  return {
    capacity,
    data: store.data,
    emit: (p: Puff) => emit(store, p),
    clear: () => clear(store),
    alive: (time: number) => alive(store, time),
    active: (time: number) => store.lastDeath > time,
    lively: (time: number) => store.livelyUntil > time,
    clock: (time: number) => time - store.epoch,
    get used() {
      return store.used;
    },
    get version() {
      return store.version;
    },
    get emitted() {
      return store.emitted;
    },
  };
}
export type SteamField = ReturnType<typeof createSteamField>;
