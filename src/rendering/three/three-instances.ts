import type { Matrix4, Object3D, Sphere } from 'three';
import {
  closeBatch,
  createBatch,
  disposeBatch,
  writeInstance,
} from './three-batches';
import type { Batch, BatchSource } from './three-batches';

export type Group = {
  source: BatchSource;
  members: number;
  main: Batch[];
  shadow: Batch | null;
  frame: number;
  used: number;
  list: Object3D[] | null;
  casting: boolean;
};
export type Member = { group: Group | null };
type Spot = ArrayLike<number>;
type Slot = { members: Set<Member>; group: Group | null };

const newGroup = (source: BatchSource): Group => ({
  source,
  members: 0,
  main: [],
  shadow: null,
  frame: -1,
  used: 0,
  list: null,
  casting: false,
});

function fresh(group: Group, batch: Batch | null | undefined, bounds?: Sphere) {
  if (batch && batch.capacity >= group.members) {
    batch.count = 0;
    return batch;
  }
  if (batch) disposeBatch(batch);
  return createBatch(group.source, group.members, bounds ?? null);
}

function disposeGroup(group: Group) {
  for (const batch of group.main) disposeBatch(batch);
  if (group.shadow) disposeBatch(group.shadow);
  group.main.length = 0;
  group.shadow = null;
}

function createSlots() {
  const slots = new Map<string, Slot>();
  const leave = (key: string, slot: Slot, member: Member) => {
    slot.members.delete(member);
    if (slot.group) slot.group.members = slot.members.size;
    if (slot.members.size) return;
    if (slot.group) disposeGroup(slot.group);
    slots.delete(key);
  };
  const join = (key: string, member: Member, source: () => BatchSource) => {
    const slot = slots.get(key) ?? { members: new Set(), group: null };
    slots.set(key, slot);
    slot.members.add(member);
    if (slot.members.size > 1) slot.group ??= newGroup(source());
    if (slot.group) {
      slot.group.members = slot.members.size;
      for (const other of slot.members) other.group = slot.group;
    }
    return () => leave(key, slot, member);
  };
  return { slots, join };
}

function groupCount(slots: Map<string, Slot>) {
  let groups = 0;
  for (const slot of slots.values()) if (slot.group) groups++;
  return groups;
}

function releaseShadows(slots: Map<string, Slot>) {
  for (const { group } of slots.values()) {
    if (!group?.shadow) continue;
    disposeBatch(group.shadow);
    group.shadow = null;
  }
}

function disposeSlots(slots: Map<string, Slot>) {
  for (const { group } of slots.values()) if (group) disposeGroup(group);
  slots.clear();
}

function batchOpeners(active: Batch[], shadowBounds: Sphere) {
  return {
    main(group: Group, list: Object3D[]) {
      const batch = fresh(group, group.main[group.used]);
      group.main[group.used++] = batch;
      group.list = list;
      list.push(batch.mesh);
      active.push(batch);
    },
    shadow(group: Group, list: Object3D[]) {
      group.casting = true;
      group.shadow = fresh(group, group.shadow, shadowBounds);
      list.push(group.shadow.mesh);
      active.push(group.shadow);
    },
    close() {
      for (const batch of active) closeBatch(batch);
      active.length = 0;
    },
  };
}

export function createInstancer(shadowBounds: Sphere) {
  const { slots, join } = createSlots(),
    open = batchOpeners([], shadowBounds);
  let frame = 0,
    instances = 0;
  const enter = (group: Group) => {
    if (group.frame === frame) return;
    Object.assign(group, { frame, used: 0, list: null, casting: false });
  };
  return {
    join,
    dispose: () => disposeSlots(slots),
    releaseShadows: () => releaseShadows(slots),
    begin: () => void ((instances = 0), frame++),
    show(group: Group, list: Object3D[], matrix: Matrix4, at: Spot, row = 0) {
      enter(group);
      if (group.list !== list) open.main(group, list);
      writeInstance(group.main[group.used - 1], matrix, at, row);
      instances++;
    },
    cast(group: Group, list: Object3D[], matrix: Matrix4, at: Spot) {
      enter(group);
      if (!group.casting) open.shadow(group, list);
      writeInstance(group.shadow!, matrix, at);
    },
    finish: open.close,
    counts: () => ({ groups: groupCount(slots), instances }),
  };
}
export type Instancer = ReturnType<typeof createInstancer>;
