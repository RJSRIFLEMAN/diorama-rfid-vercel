"use client";

import { FEEDBACK_TEXT, HOUSE_BY_ID, correctMessage } from "@/lib/house-data";
import type { Feedback, Mode } from "@/lib/store";

interface Props {
  feedback: Feedback | null;
  mode: Mode;
  onClear: () => void;
}

export function FeedbackPanel({ feedback, mode, onClear }: Props) {
  if (!feedback) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
          Umpan Balik
        </h2>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          {mode === "simulation"
            ? "Pilih slot di papan, lalu pilih rumah adat di bawah untuk menguji pemasangan."
            : "Tempelkan tag RFID pada miniatur di diorama. Hasil pembacaan akan muncul di sini."}
        </p>
      </div>
    );
  }

  const expected = HOUSE_BY_ID[feedback.houseId];
  const detected = feedback.detectedHouseId ? HOUSE_BY_ID[feedback.detectedHouseId] : null;
  const isCorrect = feedback.kind === "correct";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
          Umpan Balik
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-[var(--ink-secondary)] underline"
        >
          Tutup
        </button>
      </div>

      <div
        className={`rounded-xl border p-4 text-sm leading-relaxed ${
          isCorrect
            ? "border-[var(--accent-ok)]/30 bg-[var(--bg-ok)] text-[var(--accent-ok)]"
            : "border-[var(--accent-warn)]/30 bg-[var(--bg-warn)] text-[var(--accent-warn)]"
        }`}
      >
        <p className="font-semibold">
          {isCorrect ? FEEDBACK_TEXT.correctTitle : FEEDBACK_TEXT.wrongTitle}
        </p>
        {isCorrect ? (
          <>
            <p className="mt-1">{correctMessage(expected)}</p>
            <p className="mt-2 text-xs opacity-90">{expected.fact}</p>
            <p className="mt-2 text-xs font-medium">{FEEDBACK_TEXT.correctClosing}</p>
          </>
        ) : (
          <>
            {detected && (
              <p className="mt-1">
                Yang terbaca: <strong>{detected.name}</strong> ({detected.origin}).
              </p>
            )}
            <p className="mt-2 text-xs opacity-90">Petunjuk: {expected.hint}</p>
          </>
        )}
      </div>
    </div>
  );
}
