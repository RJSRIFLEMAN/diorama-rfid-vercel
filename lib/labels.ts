import type { ConnectionState } from "./mqtt-types";
import type { DioramaState } from "./store";

export function connectionLabel(c: ConnectionState): string {
  switch (c) {
    case "connected":
      return "Terhubung ke broker";
    case "connecting":
      return "Sedang menghubungkan";
    case "reconnecting":
      return "Menyambung ulang";
    case "offline":
      return "Terputus";
    case "error":
      return "Gagal terhubung";
    default:
      return "Belum dimulai";
  }
}

export type Tone = "ok" | "wait" | "problem" | "sim" | "idle";

export interface ConnectionSummary {
  tone: Tone;
  label: string;
}

/** Ringkasan ramah anak untuk indikator di header. */
export function connectionSummary(s: DioramaState): ConnectionSummary {
  if (s.mode === "simulation") return { tone: "sim", label: "Mode simulasi" };
  switch (s.connection) {
    case "connected":
      if (s.device.status === "online") return { tone: "ok", label: "Perangkat terhubung" };
      if (s.device.status === "offline") return { tone: "wait", label: "Perangkat belum menyala" };
      return { tone: "wait", label: "Menunggu perangkat" };
    case "connecting":
    case "reconnecting":
      return { tone: "wait", label: "Menghubungkan..." };
    case "offline":
    case "error":
      return { tone: "problem", label: "Belum terhubung" };
    default:
      return { tone: "idle", label: "Menyiapkan..." };
  }
}

export function deviceLabel(status: DioramaState["device"]["status"]): string {
  if (status === "online") return "Online";
  if (status === "offline") return "Offline";
  return "Belum diketahui";
}

export function slotStatusLabel(status: "correct" | "wrong" | "empty"): string {
  if (status === "correct") return "Benar";
  if (status === "wrong") return "Belum tepat";
  return "Kosong";
}
