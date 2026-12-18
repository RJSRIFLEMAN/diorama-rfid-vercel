"use client";

import type { Settings } from "@/lib/store";

interface Props {
  settings: Settings;
  onClose: () => void;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

export function SettingsModal({ settings, onClose, onUpdate }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-6">
        <h2 className="text-lg font-semibold">Pengaturan Ramah Sensori</h2>
        <div className="mt-4 space-y-3 text-sm">
          {(
            [
              ["calmMode", "Mode Tenang (mengurangi gerak & kontras tajam)"],
              ["focusMode", "Mode Fokus (menyembunyikan baki & panel samping)"],
              ["soundEnabled", "Suara Lembut (Web Audio API)"],
              ["speechEnabled", "Bacaan Suara (Web Speech API id-ID)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => onUpdate(key, e.target.checked)}
                className="h-4 w-4"
              />
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-white"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
