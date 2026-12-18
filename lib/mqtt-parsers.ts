/**
 * Parser aman untuk payload MQTT. Setiap fungsi mengembalikan null bila payload
 * tidak sesuai kontrak, sehingga pesan rusak/asing tidak pernah mengubah tampilan.
 */
import { HOUSE_BY_SLOT, SLOT_COUNT } from "./house-data";
import { DEVICE_ID } from "./mqtt-topics";
import type {
  CalibrationSlot,
  CommandAck,
  DeviceStatusMessage,
  ScanEvent,
  Snapshot,
  SnapshotSlot,
  SlotStatus,
} from "./mqtt-types";
import { normalizeUid } from "./utils";

type Rec = Record<string, unknown>;

function isRecord(v: unknown): v is Rec {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function asNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function asString(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}
function asBool(v: unknown): boolean | null {
  return typeof v === "boolean" ? v : null;
}
function asSlotId(v: unknown): number | null {
  const n = asNumber(v);
  return n !== null && Number.isInteger(n) && n >= 1 && n <= SLOT_COUNT ? n : null;
}
function asStatus(v: unknown): SlotStatus | null {
  return v === "correct" || v === "wrong" || v === "empty" ? v : null;
}
function timestampOf(rec: Rec): number {
  return asNumber(rec.timestamp) ?? Math.floor(Date.now() / 1000);
}
/** Pesan dari perangkat lain yang kebetulan memakai prefix yang sama diabaikan. */
function isOurDevice(rec: Rec): boolean {
  const id = asString(rec.device_id);
  return id === null || id === DEVICE_ID;
}

export function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export function parseScanEvent(raw: unknown): ScanEvent | null {
  if (!isRecord(raw) || !isOurDevice(raw)) return null;
  const slotId = asSlotId(raw.slot_id);
  const status = asStatus(raw.status);
  const event = raw.event;
  if (slotId === null || status === null) return null;
  if (event !== "card_detected" && event !== "card_removed") return null;

  const house = HOUSE_BY_SLOT[slotId];
  const slotName = asString(raw.slot_name);
  if (!house || slotName !== house.id) return null;

  const detectedUid = normalizeUid(raw.detected_uid);
  if (event === "card_detected" && (status === "empty" || !detectedUid)) return null;
  if (event === "card_removed" && status !== "empty") return null;

  return {
    deviceId: asString(raw.device_id) ?? DEVICE_ID,
    slotId,
    slotName,
    event,
    status,
    detectedUid: event === "card_removed" ? null : detectedUid,
    expectedUid: normalizeUid(raw.expected_uid),
    timestamp: timestampOf(raw),
  };
}

export function parseSnapshot(raw: unknown): Snapshot | null {
  if (!isRecord(raw) || !isOurDevice(raw)) return null;
  if (raw.type !== "snapshot" || !Array.isArray(raw.slots)) return null;

  const byId = new Map<number, SnapshotSlot>();
  for (const item of raw.slots) {
    if (!isRecord(item)) continue;
    const slotId = asSlotId(item.slot_id);
    const status = asStatus(item.status);
    const house = slotId !== null ? HOUSE_BY_SLOT[slotId] : undefined;
    if (slotId === null || status === null || !house) continue;
    if (asString(item.slot_name) !== house.id) continue;

    let detectedUid = normalizeUid(item.detected_uid);
    let finalStatus: SlotStatus = status;
    if (finalStatus !== "empty" && !detectedUid) finalStatus = "empty";
    if (finalStatus === "empty") detectedUid = null;

    byId.set(slotId, {
      slotId,
      slotName: house.id,
      status: finalStatus,
      detectedUid,
      expectedUid: normalizeUid(item.expected_uid),
    });
  }
  // Kontrak: snapshot wajib berisi enam slot.
  if (byId.size !== SLOT_COUNT) return null;

  return {
    deviceId: asString(raw.device_id) ?? DEVICE_ID,
    slots: Array.from(byId.values()).sort((a, b) => a.slotId - b.slotId),
    timestamp: timestampOf(raw),
  };
}

export function parseDeviceStatus(raw: unknown): DeviceStatusMessage | null {
  if (!isRecord(raw) || !isOurDevice(raw)) return null;
  if (raw.status !== "online" && raw.status !== "offline") return null;
  return {
    deviceId: asString(raw.device_id) ?? DEVICE_ID,
    status: raw.status,
    ipAddress: asString(raw.ip_address),
    timestamp: timestampOf(raw),
  };
}

export function isCommandAckPayload(raw: unknown): boolean {
  return isRecord(raw) && raw.type === "command_ack";
}

export function parseCommandAck(raw: unknown): CommandAck | null {
  if (!isRecord(raw) || !isOurDevice(raw) || raw.type !== "command_ack") return null;
  const requestId = asString(raw.request_id);
  const command = asString(raw.command);
  const ok = asBool(raw.ok);
  if (!requestId || !command || ok === null) return null;

  let slots: CalibrationSlot[] | null = null;
  if (Array.isArray(raw.slots)) {
    slots = [];
    for (const item of raw.slots) {
      if (!isRecord(item)) continue;
      const slotId = asSlotId(item.slot_id);
      if (slotId === null) continue;
      slots.push({
        slotId,
        readerOk: asBool(item.reader_ok) ?? false,
        chipVersion: asNumber(item.chip_version) ?? 0,
        selfTest: asBool(item.self_test) ?? false,
      });
    }
  }

  return {
    deviceId: asString(raw.device_id) ?? DEVICE_ID,
    command,
    requestId,
    ok,
    message: asString(raw.message) ?? "",
    scanMode: asBool(raw.scan_mode),
    slots,
    timestamp: timestampOf(raw),
  };
}
