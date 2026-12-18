"use client";

import { useState } from "react";
import { RST_GPIO, SLOT_SS_GPIO, SPI_PINS } from "@/lib/hardware-config";
import { sendCommand } from "@/lib/mqtt-client";
import { connectionLabel, deviceLabel } from "@/lib/labels";
import type { CommandName } from "@/lib/mqtt-types";
import type { DioramaState } from "@/lib/store";
import { formatClock } from "@/lib/utils";

type Tab = "overview" | "wiring" | "commands" | "control";

interface Props {
  state: DioramaState;
  isHardwareMode: boolean;
  onClose: () => void;
}

export function TeacherPanel({ state, isHardwareMode, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("overview");

  function handleSend(cmd: CommandName, enabled?: boolean) {
    sendCommand(cmd, enabled !== undefined ? { enabled } : undefined);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-6">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
          <div>
            <h2 className="text-lg font-semibold">Panel Guru & Diagnostik</h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Broker: {connectionLabel(state.connection)} · Perangkat:{" "}
              {deviceLabel(state.device.status)}
              {state.device.ip ? ` · IP: ${state.device.ip}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-soft)] px-3 py-1.5 text-sm"
          >
            Tutup
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 border-b border-[var(--border-soft)] pb-3 text-sm">
          {(
            [
              ["overview", "Ringkasan"],
              ["wiring", "Kabel & Pin"],
              ["commands", "Log Command"],
              ["control", "Kontrol"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 font-medium ${
                tab === id
                  ? "bg-[var(--ink-primary)] text-white"
                  : "bg-[var(--bg-muted)] text-[var(--ink-secondary)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto text-sm">
          {tab === "overview" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {state.hardwareSlots.map((s) => (
                <div key={s.slotId} className="rounded-xl border border-[var(--border-soft)] p-3">
                  <div className="font-semibold">Slot {s.slotId}</div>
                  <div className="text-xs text-[var(--ink-secondary)]">Status: {s.status}</div>
                  <div className="text-xs text-[var(--ink-secondary)]">
                    UID: {s.detectedUid ?? "-"}
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)]">
                    Terakhir: {formatClock(s.lastReadAt)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "wiring" && (
            <div className="space-y-4">
              <p className="text-xs text-[var(--ink-secondary)]">
                Gunakan suplai 3.3V yang cukup untuk 6x RC522; RST bersama di GPIO {RST_GPIO}.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-soft)] p-3">
                  <div className="mb-1.5 font-semibold">Bus SPI Bersama</div>
                  {SPI_PINS.map((p) => (
                    <div key={p.signal} className="flex justify-between text-xs">
                      <span>{p.signal}</span>
                      <span>GPIO {p.gpio}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[var(--border-soft)] p-3">
                  <div className="mb-1.5 font-semibold">Pin SS Tiap Slot</div>
                  {Object.entries(SLOT_SS_GPIO).map(([slot, gpio]) => (
                    <div key={slot} className="flex justify-between text-xs">
                      <span>Slot {slot}</span>
                      <span>GPIO {gpio}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "commands" && (
            <div className="space-y-2 text-xs">
              {state.commands.length === 0 ? (
                <p className="text-[var(--ink-secondary)]">Belum ada command yang dikirim.</p>
              ) : (
                state.commands.map((cmd) => (
                  <div
                    key={cmd.requestId}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)]/60 p-3"
                  >
                    <div className="flex justify-between font-semibold">
                      <span>{cmd.command}</span>
                      <span className="uppercase">{cmd.status}</span>
                    </div>
                    <div className="mt-0.5 text-[var(--ink-secondary)]">{cmd.message}</div>
                    <div className="mt-0.5 font-mono text-[10px] opacity-70">
                      ID: {cmd.requestId} · Kirim: {formatClock(cmd.sentAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "control" && (
            <div className="space-y-4">
              {!isHardwareMode && (
                <div className="rounded-xl border border-[var(--accent-warn)]/30 bg-[var(--bg-warn)] p-3 text-xs text-[var(--accent-warn)]">
                  Mode Simulasi aktif. Perintah perangkat dinonaktifkan untuk keamanan demo.
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!isHardwareMode}
                  onClick={() => handleSend("sync")}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-4 py-2 font-medium disabled:opacity-40"
                >
                  Sync Snapshot
                </button>
                <button
                  type="button"
                  disabled={!isHardwareMode}
                  onClick={() => handleSend("reset")}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-4 py-2 font-medium disabled:opacity-40"
                >
                  Reset State
                </button>
                <button
                  type="button"
                  disabled={!isHardwareMode}
                  onClick={() => handleSend("calibrate")}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-4 py-2 font-medium disabled:opacity-40"
                >
                  Kalibrasi 6 Reader
                </button>
                <button
                  type="button"
                  disabled={!isHardwareMode}
                  onClick={() => handleSend("scan_mode", true)}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-4 py-2 font-medium disabled:opacity-40"
                >
                  Scan Mode ON
                </button>
                <button
                  type="button"
                  disabled={!isHardwareMode}
                  onClick={() => handleSend("scan_mode", false)}
                  className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-4 py-2 font-medium disabled:opacity-40"
                >
                  Scan Mode OFF
                </button>
              </div>
              {state.lastCalibration && (
                <div className="rounded-xl bg-[var(--bg-muted)] p-3 text-xs">
                  <div className="mb-1 font-semibold">
                    Hasil Kalibrasi ({formatClock(state.lastCalibration.at)})
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {state.lastCalibration.slots.map((s) => (
                      <div key={s.slotId} className="rounded bg-[var(--bg-card)] px-2 py-1">
                        Slot {s.slotId}: {s.readerOk ? "OK" : "FAIL"}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
