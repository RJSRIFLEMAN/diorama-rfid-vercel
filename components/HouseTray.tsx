"use client";

import { HouseIllustration } from "@/components/illustrations";
import { HOUSES, getHouseByUid, type HouseId } from "@/lib/house-data";
import type { SlotState } from "@/lib/simulation";

interface Props {
  disabled: boolean;
  selectedSlotId: number | null;
  slots: SlotState[];
  onPlaceHouse: (slotId: number, houseId: HouseId) => void;
  onClearSlot: (slotId: number) => void;
}

export function HouseTray({
  disabled,
  selectedSlotId,
  slots,
  onPlaceHouse,
  onClearSlot,
}: Props) {
  const targetSlotId = selectedSlotId ?? 1;
  const usedBySlot = new Map<HouseId, number>();
  for (const s of slots) {
    const h = getHouseByUid(s.detectedUid);
    if (h) usedBySlot.set(h.id, s.slotId);
  }

  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Baki Rumah Adat (Simulasi)</h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Target aktif: <strong>Slot {targetSlotId}</strong>
          </p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onClearSlot(targetSlotId)}
          className="rounded-lg border border-[var(--border-soft)] px-3 py-1.5 text-xs font-medium disabled:opacity-40"
        >
          Kosongkan Slot {targetSlotId}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
        {HOUSES.map((house) => {
          const placedAt = usedBySlot.get(house.id);
          return (
            <button
              key={house.id}
              type="button"
              disabled={disabled}
              onClick={() => onPlaceHouse(targetSlotId, house.id)}
              className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] p-2 text-center hover:border-[var(--ink-primary)] disabled:opacity-40"
            >
              <HouseIllustration houseId={house.id} variant="full" className="h-14 w-16" />
              <span className="text-xs font-medium leading-tight">{house.name}</span>
              {placedAt && (
                <span className="text-[10px] text-[var(--ink-secondary)]">Di Slot {placedAt}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
