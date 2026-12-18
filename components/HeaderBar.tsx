"use client";

import { connectionSummary } from "@/lib/labels";
import type { DioramaState } from "@/lib/store";

interface Props {
  state: DioramaState;
  completedCount: number;
  onToggleMode: () => void;
  onOpenSettings: () => void;
  onOpenTeacher: () => void;
}

const TONE_CLASSES: Record<string, string> = {
  ok: "bg-[var(--bg-ok)] text-[var(--accent-ok)] border-[var(--accent-ok)]/30",
  wait: "bg-[var(--bg-warn)] text-[var(--accent-warn)] border-[var(--accent-warn)]/30",
  problem: "bg-red-50 text-red-800 border-red-200",
  sim: "bg-[var(--bg-sim)] text-[var(--accent-sim)] border-[var(--accent-sim)]/30",
  idle: "bg-[var(--bg-muted)] text-[var(--ink-secondary)] border-[var(--border-soft)]",
};

export function HeaderBar({
  state,
  completedCount,
  onToggleMode,
  onOpenSettings,
  onOpenTeacher,
}: Props) {
  const summary = connectionSummary(state);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-5 py-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Diorama Rumah Adat RFID
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Kemajuan: <strong className="text-[var(--ink-primary)]">{completedCount} / 6</strong> slot tepat
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${TONE_CLASSES[summary.tone]}`}
        >
          {summary.label}
        </span>

        <button
          type="button"
          onClick={onToggleMode}
          className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-muted)] px-3.5 py-2 text-sm font-medium hover:brightness-95"
        >
          {state.mode === "simulation" ? "Pindah ke Hardware" : "Mode Simulasi"}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-muted)]"
        >
          Pengaturan
        </button>

        <button
          type="button"
          onClick={onOpenTeacher}
          className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-muted)]"
        >
          Panel Guru
        </button>
      </div>
    </header>
  );
}
