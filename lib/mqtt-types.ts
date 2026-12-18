/**
 * Tipe kontrak MQTT. Format di kabel (JSON dari/ke ESP32) memakai snake_case;
 * parser di mqtt-parsers.ts menormalkannya ke bentuk camelCase di bawah ini.
 */

export type SlotStatus = "correct" | "wrong" | "empty";
export type ScanEventKind = "card_detected" | "card_removed";
export type CommandName = "reset" | "sync" | "scan_mode" | "calibrate";

export type ConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "offline"
  | "error";

/** Pesan di topic /scan */
export interface ScanEvent {
  deviceId: string;
  slotId: number;
  slotName: string;
  event: ScanEventKind;
  status: SlotStatus;
  detectedUid: string | null;
  expectedUid: string | null;
  timestamp: number;
}

export interface SnapshotSlot {
  slotId: number;
  slotName: string;
  status: SlotStatus;
  detectedUid: string | null;
  expectedUid: string | null;
}

/** Pesan di topic /state (retained) */
export interface Snapshot {
  deviceId: string;
  slots: SnapshotSlot[];
  timestamp: number;
}

/** Pesan online/offline di topic /status */
export interface DeviceStatusMessage {
  deviceId: string;
  status: "online" | "offline";
  ipAddress: string | null;
  timestamp: number;
}

export interface CalibrationSlot {
  slotId: number;
  readerOk: boolean;
  chipVersion: number;
  selfTest: boolean;
}

/** Balasan command di topic /status dengan type "command_ack" */
export interface CommandAck {
  deviceId: string;
  command: string;
  requestId: string;
  ok: boolean;
  message: string;
  scanMode: boolean | null;
  slots: CalibrationSlot[] | null;
  timestamp: number;
}

/** Payload yang dikirim website ke topic /command */
export interface CommandPayload {
  command: CommandName;
  request_id: string;
  enabled?: boolean;
}
