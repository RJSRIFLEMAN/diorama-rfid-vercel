/**
 * Logika slot dan mode simulasi. Fungsi murni: tidak menyentuh MQTT sama sekali,
 * sehingga mode simulasi tidak pernah menerbitkan event ke broker.
 * Memakai data rumah dan UID yang sama dengan firmware (house-data.ts).
 */
import { HOUSES, HOUSE_BY_ID, SLOT_COUNT, getHouseByUid, type House, type HouseId } from "./house-data";
import type { SlotStatus } from "./mqtt-types";

export interface SlotState {
  slotId: number;
  houseId: HouseId;
  status: SlotStatus;
  detectedUid: string | null;
  /** UID terakhir yang pernah terdeteksi (tetap tersimpan walau kartu dilepas). */
  lastDetectedUid: string | null;
  /** Waktu browser (ms) saat slot terakhir diperbarui. */
  lastReadAt: number | null;
  /** Timestamp perangkat (detik) dari event terakhir yang diterapkan. */
  lastEventTs: number;
}

export function createEmptySlots(): SlotState[] {
  return HOUSES.map((h) => ({
    slotId: h.slotId,
    houseId: h.id,
    status: "empty" as const,
    detectedUid: null,
    lastDetectedUid: null,
    lastReadAt: null,
    lastEventTs: 0,
  }));
}

export interface StatusCounts {
  correct: number;
  wrong: number;
  empty: number;
}

export function countStatus(slots: readonly SlotState[]): StatusCounts {
  const counts: StatusCounts = { correct: 0, wrong: 0, empty: 0 };
  for (const s of slots) counts[s.status] += 1;
  return counts;
}

export function isComplete(slots: readonly SlotState[]): boolean {
  return slots.length === SLOT_COUNT && slots.every((s) => s.status === "correct");
}

/** Rumah yang sedang berada di slot (berdasarkan UID yang terdeteksi). */
export function houseInSlot(slot: SlotState): House | null {
  return getHouseByUid(slot.detectedUid) ?? null;
}

/** Id rumah yang saat ini sedang berada di salah satu slot. */
export function placedHouseIds(slots: readonly SlotState[]): Set<HouseId> {
  const ids = new Set<HouseId>();
  for (const s of slots) {
    const h = houseInSlot(s);
    if (h) ids.add(h.id);
  }
  return ids;
}

function emptied(slot: SlotState, now: number): SlotState {
  return { ...slot, status: "empty", detectedUid: null, lastReadAt: now };
}

export interface PlaceResult {
  slots: SlotState[];
  status: "correct" | "wrong";
}

/**
 * Menaruh sebuah rumah pada slot virtual. Seperti perangkat nyata, satu rumah
 * hanya bisa berada di satu slot, dan satu slot hanya memuat satu rumah.
 */
export function simulatePlace(
  slots: readonly SlotState[],
  slotId: number,
  houseId: HouseId,
  now: number,
): PlaceResult {
  const house = HOUSE_BY_ID[houseId];
  const status: "correct" | "wrong" = house.slotId === slotId ? "correct" : "wrong";
  const next = slots.map((slot) => {
    if (slot.slotId === slotId) {
      return {
        ...slot,
        status,
        detectedUid: house.uid,
        lastDetectedUid: house.uid,
        lastReadAt: now,
      } satisfies SlotState;
    }
    if (slot.detectedUid === house.uid) return emptied(slot, now);
    return slot;
  });
  return { slots: next, status };
}

export function simulateRemove(slots: readonly SlotState[], slotId: number, now: number): SlotState[] {
  return slots.map((slot) => (slot.slotId === slotId && slot.status !== "empty" ? emptied(slot, now) : slot));
}

export function simulateSolveAll(now: number): SlotState[] {
  return HOUSES.map((h) => ({
    slotId: h.slotId,
    houseId: h.id,
    status: "correct" as const,
    detectedUid: h.uid,
    lastDetectedUid: h.uid,
    lastReadAt: now,
    lastEventTs: 0,
  }));
}
