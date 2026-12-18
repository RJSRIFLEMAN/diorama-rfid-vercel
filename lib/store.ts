/**
 * Store terpusat (tanpa dependensi tambahan). Satu-satunya sumber kebenaran untuk UI.
 * - hardwareSlots diisi dari MQTT; simSlots diisi dari mode simulasi.
 * - Semua pembaruan bersifat immutable agar aman dipakai useSyncExternalStore.
 */
import { HOUSE_BY_SLOT, getHouseByUid, type HouseId } from "./house-data";
import type {
  CalibrationSlot,
  CommandAck,
  CommandName,
  ConnectionState,
  DeviceStatusMessage,
  ScanEvent,
  Snapshot,
  SlotStatus,
} from "./mqtt-types";
import {
  createEmptySlots,
  isComplete,
  simulatePlace,
  simulateRemove,
  simulateSolveAll,
  type SlotState,
} from "./simulation";
import { isEpochSeconds } from "./utils";

export type Mode = "hardware" | "simulation";
export type CommandStatus = "pending" | "success" | "failed" | "timeout";

export interface DeviceInfo {
  status: "unknown" | "online" | "offline";
  ip: string | null;
  /** Waktu browser (ms) pesan terakhir dari perangkat (scan/state/status). */
  lastSeenAt: number | null;
  lastOnlineAt: number | null;
  /** Diketahui hanya setelah ack command scan_mode. */
  scanMode: boolean | null;
}

export interface Feedback {
  id: number;
  slotId: number;
  /** Rumah yang seharusnya berada di slot ini. */
  houseId: HouseId;
  /** Rumah yang sebenarnya ditempatkan (bila UID dikenali). */
  detectedHouseId: HouseId | null;
  kind: "correct" | "wrong";
  detectedUid: string | null;
  at: number;
  source: Mode;
}

export interface CommandRecord {
  requestId: string;
  command: CommandName;
  enabled?: boolean;
  status: CommandStatus;
  message: string;
  sentAt: number;
  finishedAt: number | null;
}

export interface Settings {
  soundEnabled: boolean;
  /** Opsional: membacakan umpan balik dengan Web Speech API (id-ID). */
  speechEnabled: boolean;
  calmMode: boolean;
  focusMode: boolean;
}

export interface DioramaState {
  mode: Mode;
  connection: ConnectionState;
  connectionError: string | null;
  lastConnectedAt: number | null;
  device: DeviceInfo;
  hardwareSlots: SlotState[];
  simSlots: SlotState[];
  snapshotReceived: boolean;
  lastSnapshotTs: number;
  feedback: Feedback | null;
  celebrationDismissed: boolean;
  commands: CommandRecord[];
  lastCalibration: { at: number; slots: CalibrationSlot[] } | null;
  settings: Settings;
  preferencesHydrated: boolean;
}

const PREF_KEY = "diorama.preferences.v1";
const MAX_COMMAND_LOG = 20;

export const INITIAL_STATE: DioramaState = {
  mode: "hardware",
  connection: "idle",
  connectionError: null,
  lastConnectedAt: null,
  device: { status: "unknown", ip: null, lastSeenAt: null, lastOnlineAt: null, scanMode: null },
  hardwareSlots: createEmptySlots(),
  simSlots: createEmptySlots(),
  snapshotReceived: false,
  lastSnapshotTs: 0,
  feedback: null,
  celebrationDismissed: false,
  commands: [],
  lastCalibration: null,
  settings: { soundEnabled: false, speechEnabled: false, calmMode: false, focusMode: false },
  preferencesHydrated: false,
};

// ---------------------------------------------------------------------------
// Mekanik store
// ---------------------------------------------------------------------------
let state: DioramaState = INITIAL_STATE;
const listeners = new Set<() => void>();

function commit(next: DioramaState): void {
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
}
function update(fn: (s: DioramaState) => DioramaState): void {
  commit(fn(state));
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export const getState = (): DioramaState => state;
/** Snapshot server harus konstan agar hidrasi konsisten. */
export const getServerState = (): DioramaState => INITIAL_STATE;

/** Hanya untuk pengujian. */
export function __resetStoreForTests(): void {
  state = {
    ...INITIAL_STATE,
    hardwareSlots: createEmptySlots(),
    simSlots: createEmptySlots(),
  };
  listeners.forEach((l) => l());
}

// ---------------------------------------------------------------------------
// Helper turunan
// ---------------------------------------------------------------------------
export function currentSlots(s: DioramaState): SlotState[] {
  return s.mode === "simulation" ? s.simSlots : s.hardwareSlots;
}

let feedbackSeq = 0;
function makeFeedback(
  slotId: number,
  kind: "correct" | "wrong",
  detectedUid: string | null,
  source: Mode,
  at: number,
): Feedback {
  const expected = HOUSE_BY_SLOT[slotId];
  return {
    id: ++feedbackSeq,
    slotId,
    houseId: expected.id,
    detectedHouseId: getHouseByUid(detectedUid)?.id ?? null,
    kind,
    detectedUid,
    at,
    source,
  };
}

function withCelebrationReset(s: DioramaState): DioramaState {
  if (s.celebrationDismissed && !isComplete(currentSlots(s))) {
    return { ...s, celebrationDismissed: false };
  }
  return s;
}

function touchDevice(d: DeviceInfo, now: number): DeviceInfo {
  return { ...d, lastSeenAt: now };
}

function replaceSlot(slots: SlotState[], next: SlotState): SlotState[] {
  return slots.map((x) => (x.slotId === next.slotId ? next : x));
}

function persistPreferences(s: DioramaState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREF_KEY, JSON.stringify({ settings: s.settings, mode: s.mode }));
  } catch {
    /* penyimpanan bisa diblokir; abaikan */
  }
}

// ---------------------------------------------------------------------------
// Aksi
// ---------------------------------------------------------------------------
export const actions = {
  // ---- Koneksi ----
  setConnection(connection: ConnectionState, error?: string): void {
    update((s) => {
      const now = Date.now();
      return {
        ...s,
        connection,
        connectionError: error !== undefined ? error : connection === "connected" ? null : s.connectionError,
        lastConnectedAt: connection === "connected" ? now : s.lastConnectedAt,
      };
    });
  },

  // ---- Data dari perangkat ----
  applyScanEvent(evt: ScanEvent): void {
    update((s) => {
      const slot = s.hardwareSlots[evt.slotId - 1];
      if (!slot) return s;

      // Buang event basi. Timestamp hanya dibandingkan bila keduanya epoch asli;
      // sebelum NTP sinkron ESP32 memakai detik sejak boot, jadi urutan kedatangan yang berlaku.
      if (isEpochSeconds(evt.timestamp) && isEpochSeconds(slot.lastEventTs) && evt.timestamp < slot.lastEventTs) {
        return s;
      }

      const status: SlotStatus = evt.event === "card_removed" ? "empty" : evt.status;
      const detectedUid = status === "empty" ? null : evt.detectedUid;
      if (status !== "empty" && !detectedUid) return s;

      const now = Date.now();
      const changed = slot.status !== status || slot.detectedUid !== detectedUid;
      const bothEpoch = isEpochSeconds(evt.timestamp) && isEpochSeconds(slot.lastEventTs);
      const nextSlot: SlotState = {
        ...slot,
        status,
        detectedUid,
        lastDetectedUid: detectedUid ?? slot.lastDetectedUid,
        lastReadAt: now,
        lastEventTs: bothEpoch ? Math.max(evt.timestamp, slot.lastEventTs) : evt.timestamp,
      };

      let feedback = s.feedback;
      if (changed) {
        if (status === "empty") {
          if (feedback && feedback.source === "hardware" && feedback.slotId === slot.slotId) feedback = null;
        } else {
          feedback = makeFeedback(slot.slotId, status, detectedUid, "hardware", now);
        }
      }

      return withCelebrationReset({
        ...s,
        hardwareSlots: replaceSlot(s.hardwareSlots, nextSlot),
        feedback,
        device: touchDevice(s.device, now),
      });
    });
  },

  applySnapshot(snap: Snapshot): void {
    update((s) => {
      const snapEpoch = isEpochSeconds(snap.timestamp);
      if (snapEpoch && isEpochSeconds(s.lastSnapshotTs) && snap.timestamp < s.lastSnapshotTs) return s;

      const now = Date.now();
      const hardwareSlots = s.hardwareSlots.map((slot) => {
        const incoming = snap.slots.find((x) => x.slotId === slot.slotId);
        if (!incoming) return slot;
        // Snapshot lebih tua dari event slot ini: jangan timpa kondisi yang lebih baru.
        if (snapEpoch && isEpochSeconds(slot.lastEventTs) && snap.timestamp < slot.lastEventTs) return slot;
        const same = slot.status === incoming.status && slot.detectedUid === incoming.detectedUid;
        return {
          ...slot,
          status: incoming.status,
          detectedUid: incoming.detectedUid,
          lastDetectedUid: incoming.detectedUid ?? slot.lastDetectedUid,
          lastReadAt: same ? slot.lastReadAt : now,
          lastEventTs: snapEpoch ? snap.timestamp : slot.lastEventTs,
        } satisfies SlotState;
      });

      // Snapshot memulihkan kondisi tanpa memicu umpan balik baru; umpan balik yang
      // tidak lagi sesuai dengan kondisi slot dibuang.
      let feedback = s.feedback;
      if (feedback && feedback.source === "hardware") {
        const fs = hardwareSlots.find((x) => x.slotId === feedback!.slotId);
        if (!fs || fs.status !== feedback.kind) feedback = null;
      }

      return withCelebrationReset({
        ...s,
        hardwareSlots,
        snapshotReceived: true,
        lastSnapshotTs: snapEpoch ? snap.timestamp : s.lastSnapshotTs,
        feedback,
        device: touchDevice(s.device, now),
      });
    });
  },

  applyDeviceStatus(msg: DeviceStatusMessage): void {
    update((s) => {
      const now = Date.now();
      const becameOnline = msg.status === "online" && s.device.status !== "online";
      const device: DeviceInfo = {
        ...s.device,
        status: msg.status,
        ip: msg.status === "online" ? (msg.ipAddress ?? s.device.ip) : s.device.ip,
        lastSeenAt: msg.status === "online" ? now : s.device.lastSeenAt,
        lastOnlineAt: msg.status === "online" ? now : s.device.lastOnlineAt,
      };
      // Perangkat yang baru menyala/terhubung ulang bisa memulai ulang timestamp-nya.
      if (becameOnline) {
        return {
          ...s,
          device,
          lastSnapshotTs: 0,
          hardwareSlots: s.hardwareSlots.map((x) => ({ ...x, lastEventTs: 0 })),
        };
      }
      return { ...s, device };
    });
  },

  // ---- Command ----
  commandSent(rec: { requestId: string; command: CommandName; enabled?: boolean; sentAt: number }): void {
    update((s) => ({
      ...s,
      commands: [
        { ...rec, status: "pending" as const, message: "Menunggu respons perangkat...", finishedAt: null },
        ...s.commands,
      ].slice(0, MAX_COMMAND_LOG),
    }));
  },

  commandFinished(requestId: string, status: Exclude<CommandStatus, "pending">, message: string): void {
    update((s) => {
      const idx = s.commands.findIndex((c) => c.requestId === requestId);
      if (idx === -1 || s.commands[idx].status !== "pending") return s;
      const commands = s.commands.slice();
      commands[idx] = { ...commands[idx], status, message, finishedAt: Date.now() };
      return { ...s, commands };
    });
  },

  applyAck(ack: CommandAck): void {
    update((s) => {
      const idx = s.commands.findIndex((c) => c.requestId === ack.requestId);
      // Ack untuk command yang bukan dari sesi ini (atau sudah selesai) diabaikan.
      if (idx === -1 || s.commands[idx].status !== "pending") return s;
      const now = Date.now();
      const commands = s.commands.slice();
      commands[idx] = {
        ...commands[idx],
        status: ack.ok ? "success" : "failed",
        message: ack.message || (ack.ok ? "Berhasil." : "Perangkat menolak command."),
        finishedAt: now,
      };
      return {
        ...s,
        commands,
        device: {
          ...touchDevice(s.device, now),
          scanMode: ack.scanMode !== null ? ack.scanMode : s.device.scanMode,
        },
        lastCalibration: ack.slots && ack.ok ? { at: now, slots: ack.slots } : s.lastCalibration,
      };
    });
  },

  // ---- Mode & simulasi ----
  setMode(mode: Mode): void {
    update((s) => {
      if (s.mode === mode) return s;
      const next = withCelebrationReset({ ...s, mode, feedback: null });
      persistPreferences(next);
      return next;
    });
  },

  simPlace(slotId: number, houseId: HouseId): void {
    update((s) => {
      const now = Date.now();
      const result = simulatePlace(s.simSlots, slotId, houseId, now);
      const slot = result.slots.find((x) => x.slotId === slotId);
      return withCelebrationReset({
        ...s,
        simSlots: result.slots,
        feedback: makeFeedback(slotId, result.status, slot?.detectedUid ?? null, "simulation", now),
      });
    });
  },

  simRemove(slotId: number): void {
    update((s) => {
      const feedback =
        s.feedback && s.feedback.source === "simulation" && s.feedback.slotId === slotId ? null : s.feedback;
      return withCelebrationReset({
        ...s,
        simSlots: simulateRemove(s.simSlots, slotId, Date.now()),
        feedback,
      });
    });
  },

  simReset(): void {
    update((s) =>
      withCelebrationReset({
        ...s,
        simSlots: createEmptySlots(),
        feedback: s.feedback?.source === "simulation" ? null : s.feedback,
      }),
    );
  },

  simSolveAll(): void {
    update((s) => ({ ...s, simSlots: simulateSolveAll(Date.now()), feedback: null }));
  },

  // ---- Perayaan ----
  /** "Main Lagi": simulasi direset; mode hardware cukup menutup layar perayaan sampai ada slot yang berubah. */
  playAgain(): void {
    update((s) => {
      if (s.mode === "simulation") {
        return { ...s, simSlots: createEmptySlots(), feedback: null, celebrationDismissed: false };
      }
      return { ...s, celebrationDismissed: true };
    });
  },

  // ---- Preferensi sensorik ----
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void {
    update((s) => {
      const next = { ...s, settings: { ...s.settings, [key]: value } };
      persistPreferences(next);
      return next;
    });
  },

  hydratePreferences(): void {
    if (typeof window === "undefined") return;
    let loaded: { settings?: Partial<Settings>; mode?: Mode } = {};
    try {
      const raw = window.localStorage.getItem(PREF_KEY);
      if (raw) loaded = JSON.parse(raw) as typeof loaded;
    } catch {
      loaded = {};
    }
    update((s) => {
      const ls = loaded.settings ?? {};
      return {
        ...s,
        mode: loaded.mode === "simulation" || loaded.mode === "hardware" ? loaded.mode : s.mode,
        settings: {
          soundEnabled: typeof ls.soundEnabled === "boolean" ? ls.soundEnabled : s.settings.soundEnabled,
          speechEnabled: typeof ls.speechEnabled === "boolean" ? ls.speechEnabled : s.settings.speechEnabled,
          calmMode: typeof ls.calmMode === "boolean" ? ls.calmMode : s.settings.calmMode,
          focusMode: typeof ls.focusMode === "boolean" ? ls.focusMode : s.settings.focusMode,
        },
        preferencesHydrated: true,
      };
    });
  },
};
