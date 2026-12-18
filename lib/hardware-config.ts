/** Konfigurasi pin perangkat. Harus identik dengan SlotConfig di firmware ESP32. */
export const SPI_PINS = [
  { signal: "SCK", gpio: 18 },
  { signal: "MISO", gpio: 19 },
  { signal: "MOSI", gpio: 23 },
] as const;

export const RST_GPIO = 22;

export const SLOT_SS_GPIO: Readonly<Record<number, number>> = {
  1: 13,
  2: 14,
  3: 25,
  4: 26,
  5: 27,
  6: 32,
};
