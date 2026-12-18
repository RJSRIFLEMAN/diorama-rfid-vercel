/**
 * Konfigurasi topic dan URL MQTT browser.
 * Nilai bawaan sama persis dengan kontrak proyek dan firmware ESP32.
 * Catatan: process.env.NEXT_PUBLIC_* harus ditulis literal agar Next.js menanamkannya saat build.
 */

export const DEFAULT_MQTT_URL = "wss://broker.hivemq.com:8884/mqtt";
export const DEFAULT_TOPIC_PREFIX = "diorama-ganti-kode-unik-8x2k";

/** Harus sama dengan DEVICE_ID di firmware. */
export const DEVICE_ID = "esp32-diorama-01";

export const MQTT_URL: string = process.env.NEXT_PUBLIC_MQTT_URL || DEFAULT_MQTT_URL;
export const TOPIC_PREFIX: string = process.env.NEXT_PUBLIC_TOPIC_PREFIX || DEFAULT_TOPIC_PREFIX;

export const TOPICS = {
  scan: process.env.NEXT_PUBLIC_MQTT_SCAN_TOPIC || `${TOPIC_PREFIX}/scan`,
  state: process.env.NEXT_PUBLIC_MQTT_STATE_TOPIC || `${TOPIC_PREFIX}/state`,
  status: process.env.NEXT_PUBLIC_MQTT_STATUS_TOPIC || `${TOPIC_PREFIX}/status`,
  command: process.env.NEXT_PUBLIC_MQTT_COMMAND_TOPIC || `${TOPIC_PREFIX}/command`,
} as const;

/** Browser dilarang memakai ws://, mqtt://, atau TCP langsung. */
export function isSecureWebSocketUrl(url: string): boolean {
  return /^wss:\/\//i.test(url.trim());
}
