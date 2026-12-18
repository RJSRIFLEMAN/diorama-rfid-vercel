"use client";

import { useSyncExternalStore } from "react";
import { currentSlots, getServerState, getState, subscribe, type DioramaState } from "./store";
import type { SlotState } from "./simulation";

/** State lengkap; komponen dirender ulang saat store berubah. */
export function useDiorama(): DioramaState {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

/** Slot untuk mode yang sedang aktif (hardware atau simulasi). */
export function useSlots(): SlotState[] {
  const s = useDiorama();
  return currentSlots(s);
}
