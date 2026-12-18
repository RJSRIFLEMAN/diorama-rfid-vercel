"use client";

import type { SlotState } from "@/lib/simulation";
import { SlotCard } from "./SlotCard";

interface Props {
  slots: SlotState[];
  activeSlotId: number | null;
  onSelectSlot: (slotId: number) => void;
}

export function SlotBoard({ slots, activeSlotId, onSelectSlot }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {slots.map((slot) => (
        <SlotCard
          key={slot.slotId}
          slot={slot}
          selected={slot.slotId === activeSlotId}
          onSelect={() => onSelectSlot(slot.slotId)}
        />
      ))}
    </div>
  );
}
