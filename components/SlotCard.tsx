"use client";

import { HouseIllustration } from "@/components/illustrations";
import { HOUSE_BY_ID, getHouseByUid } from "@/lib/house-data";
import { slotStatusLabel } from "@/lib/labels";
import type { SlotState } from "@/lib/simulation";

interface Props {
  slot: SlotState;
  selected: boolean;
  onSelect: () => void;
}

export function SlotCard({ slot, selected, onSelect }: Props) {
  const expectedHouse = HOUSE_BY_ID[slot.houseId];
  const detectedHouse = getHouseByUid(slot.detectedUid) ?? null;

  const badgeStyle =
    slot.status === "correct"
      ? "bg-[var(--bg-ok)] text-[var(--accent-ok)]"
      : slot.status === "wrong"
        ? "bg-[var(--bg-warn)] text-[var(--accent-warn)]"
        : "bg-[var(--bg-muted)] text-[var(--ink-secondary)]";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex flex-col items-center gap-3 rounded-2xl border p-4 text-center transition ${
        selected
          ? "border-[var(--ink-primary)] bg-[var(--bg-card)] ring-2 ring-[var(--ink-primary)]/15"
          : "border-[var(--border-soft)] bg-[var(--bg-card)] hover:border-[var(--ink-secondary)]/50"
      }`}
    >
      <div className="flex w-full items-center justify-between text-xs">
        <span className="font-semibold text-[var(--ink-secondary)]">Slot {slot.slotId}</span>
        <span className={`rounded-full px-2.5 py-0.5 font-medium ${badgeStyle}`}>
          {slotStatusLabel(slot.status)}
        </span>
      </div>

      <div className="h-32 w-full overflow-hidden rounded-xl bg-[var(--bg-muted)]/60 p-2">
        <HouseIllustration
          houseId={detectedHouse ? detectedHouse.id : expectedHouse.id}
          variant={detectedHouse ? "full" : "silhouette"}
          className="h-full w-full object-contain"
        />
      </div>

      <div className="space-y-0.5">
        <div className="text-base font-semibold">{expectedHouse.name}</div>
        <div className="text-xs text-[var(--ink-secondary)]">{expectedHouse.origin}</div>
        {slot.status === "wrong" && detectedHouse && (
          <div className="pt-1 text-xs font-medium text-[var(--accent-warn)]">
            Terbaca: {detectedHouse.name}
          </div>
        )}
      </div>
    </button>
  );
}
