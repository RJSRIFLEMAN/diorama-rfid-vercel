/**
 * Klien MQTT terpusat (singleton) untuk browser. Hanya dimuat di sisi klien.
 * - Satu koneksi untuk seluruh aplikasi, dibagi lewat acquireMqtt()/release.
 * - Hanya wss:// yang diizinkan.
 * - mqtt.js di-import dinamis di dalam fungsi, sehingga tidak pernah dievaluasi saat SSR.
 * - Status "connected" baru dinyatakan setelah subscribe ke ketiga topic berhasil.
 */
import type { IClientOptions, MqttClient } from "mqtt";
import { MQTT_URL, TOPICS, isSecureWebSocketUrl } from "./mqtt-topics";
import {
  isCommandAckPayload,
  parseCommandAck,
  parseDeviceStatus,
  parseScanEvent,
  parseSnapshot,
  safeJsonParse,
} from "./mqtt-parsers";
import type { CommandName, CommandPayload } from "./mqtt-types";
import { actions } from "./store";
import { randomId } from "./utils";

const COMMAND_TIMEOUT_MS: Record<CommandName, number> = {
  reset: 8000,
  sync: 8000,
  scan_mode: 8000,
  calibrate: 25000,
};

let client: MqttClient | null = null;
let starting = false;
let refCount = 0;
let teardownTimer: ReturnType<typeof setTimeout> | null = null;
const commandTimers = new Map<string, ReturnType<typeof setTimeout>>();

function describeError(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function handleMessage(topic: string, payload: Uint8Array, retained: boolean): void {
  const raw = safeJsonParse(new TextDecoder().decode(payload));
  if (raw === undefined) {
    console.warn("[MQTT] payload bukan JSON valid pada", topic);
    return;
  }

  if (topic === TOPICS.scan) {
    // Event scan tidak pernah di-retain oleh firmware; pesan retained berarti peninggalan lama.
    if (retained) return;
    const evt = parseScanEvent(raw);
    if (evt) actions.applyScanEvent(evt);
    else console.warn("[MQTT] event scan tidak sesuai kontrak", raw);
    return;
  }

  if (topic === TOPICS.state) {
    const snap = parseSnapshot(raw);
    if (snap) actions.applySnapshot(snap);
    else console.warn("[MQTT] snapshot tidak sesuai kontrak", raw);
    return;
  }

  if (topic === TOPICS.status) {
    if (isCommandAckPayload(raw)) {
      const ack = parseCommandAck(raw);
      if (!ack) return;
      const timer = commandTimers.get(ack.requestId);
      if (timer) {
        clearTimeout(timer);
        commandTimers.delete(ack.requestId);
      }
      actions.applyAck(ack);
      return;
    }
    const status = parseDeviceStatus(raw);
    if (status) actions.applyDeviceStatus(status);
  }
}

async function startClient(): Promise<void> {
  if (typeof window === "undefined" || client || starting) return;

  if (!isSecureWebSocketUrl(MQTT_URL)) {
    actions.setConnection("error", "URL MQTT browser harus memakai wss:// (bukan ws:// atau mqtt://).");
    return;
  }

  starting = true;
  actions.setConnection("connecting");
  try {
    const { connect } = await import("mqtt");
    if (refCount <= 0) return; // komponen sudah dilepas selagi modul dimuat

    const options: IClientOptions = {
      clientId: `diorama-web-${randomId(10)}`,
      protocolVersion: 4, // MQTT 3.1.1
      clean: true,
      keepalive: 30,
      connectTimeout: 10_000,
      reconnectPeriod: 3_000, // auto reconnect
      resubscribe: false, // subscribe dilakukan manual di tiap 'connect' agar retained snapshot terkirim ulang
    };

    const c = connect(MQTT_URL, options);
    client = c;

    c.on("connect", () => {
      c.subscribe([TOPICS.scan, TOPICS.state, TOPICS.status], { qos: 0 }, (err, granted) => {
        if (err) {
          actions.setConnection("error", `Gagal subscribe: ${err.message}`);
          return;
        }
        if (granted?.some((g) => g.qos === 128)) {
          actions.setConnection("error", "Broker menolak subscribe ke salah satu topic.");
          return;
        }
        actions.setConnection("connected");
      });
    });
    c.on("reconnect", () => actions.setConnection("reconnecting"));
    c.on("offline", () => actions.setConnection("offline"));
    c.on("error", (err) => actions.setConnection(c.connected ? "connected" : "error", describeError(err)));
    c.on("message", (topic, payload, packet) => {
      try {
        handleMessage(topic, payload, Boolean(packet.retain));
      } catch (err) {
        console.error("[MQTT] gagal memproses pesan", err);
      }
    });
  } catch (err) {
    client = null;
    actions.setConnection("error", `Gagal memuat klien MQTT: ${describeError(err)}`);
  } finally {
    starting = false;
  }
}

function stopClient(): void {
  commandTimers.forEach((t) => clearTimeout(t));
  commandTimers.clear();
  if (client) {
    client.removeAllListeners();
    client.end(true);
    client = null;
  }
  actions.setConnection("idle");
}

/**
 * Meminta koneksi bersama. Mengembalikan fungsi pelepas (panggil di cleanup useEffect).
 * Penundaan kecil sebelum memutus koneksi membuat React StrictMode (mount-unmount-mount)
 * tidak menyebabkan koneksi dibuat dua kali.
 */
export function acquireMqtt(): () => void {
  if (typeof window === "undefined") return () => {};
  refCount += 1;
  if (teardownTimer) {
    clearTimeout(teardownTimer);
    teardownTimer = null;
  }
  void startClient();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    refCount -= 1;
    if (refCount <= 0) {
      refCount = 0;
      teardownTimer = setTimeout(() => {
        teardownTimer = null;
        if (refCount === 0) stopClient();
      }, 1500);
    }
  };
}

export type SendResult = { ok: true; requestId: string } | { ok: false; reason: string };

/**
 * Mengirim command ke ESP32. Hasilnya TIDAK dianggap berhasil di sini: status command
 * tetap "pending" sampai ack dengan request_id yang sama diterima, atau timeout.
 * Command tidak pernah dikirim dengan retain.
 */
export function sendCommand(command: CommandName, enabled?: boolean): SendResult {
  const c = client;
  if (!c || !c.connected) {
    return { ok: false, reason: "Belum terhubung ke broker MQTT, command tidak dikirim." };
  }

  const requestId = `${command}-${randomId(8)}`;
  const payload: CommandPayload = { command, request_id: requestId };
  if (enabled !== undefined) payload.enabled = enabled;

  actions.commandSent({ requestId, command, enabled, sentAt: Date.now() });

  c.publish(TOPICS.command, JSON.stringify(payload), { qos: 1, retain: false }, (err) => {
    if (!err) return;
    const timer = commandTimers.get(requestId);
    if (timer) clearTimeout(timer);
    commandTimers.delete(requestId);
    actions.commandFinished(requestId, "failed", `Gagal mengirim ke broker: ${err.message}`);
  });

  commandTimers.set(
    requestId,
    setTimeout(() => {
      commandTimers.delete(requestId);
      actions.commandFinished(
        requestId,
        "timeout",
        "Tidak ada respons dari perangkat. Pastikan ESP32 menyala dan terhubung ke internet.",
      );
    }, COMMAND_TIMEOUT_MS[command]),
  );

  return { ok: true, requestId };
}
