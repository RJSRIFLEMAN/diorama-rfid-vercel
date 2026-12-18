/** Utilitas kecil yang dipakai bersama oleh komponen dan lib. */

/** Timestamp ESP32 sebelum NTP sinkron berupa detik sejak boot, bukan epoch. */
export const EPOCH_MIN_SECONDS = 1_700_000_000;

export function isEpochSeconds(ts: number): boolean {
  return Number.isFinite(ts) && ts > EPOCH_MIN_SECONDS;
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** UID RFID valid: 4, 7, atau 10 byte dalam HEX. Hasil selalu huruf besar tanpa pemisah. */
export function normalizeUid(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.replace(/[^0-9a-fA-F]/g, "").toUpperCase();
  return [8, 14, 20].includes(cleaned.length) ? cleaned : null;
}

export function randomId(length = 8): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(length);
    cryptoObj.getRandomValues(bytes);
    for (const b of bytes) out += alphabet[b % alphabet.length];
  } else {
    for (let i = 0; i < length; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

/** Format jam lokal "14:05:09". Mengembalikan "-" bila belum ada data. */
export function formatClock(ms: number | null | undefined): string {
  if (!ms) return "-";
  return new Date(ms).toLocaleTimeString("id-ID", { hour12: false });
}

export function formatDateTime(ms: number | null | undefined): string {
  if (!ms) return "-";
  return new Date(ms).toLocaleString("id-ID", { hour12: false });
}
