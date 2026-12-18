"use client";

import { FEEDBACK_TEXT } from "@/lib/house-data";

interface Props {
  isSimulation: boolean;
  onPlayAgain: () => void;
}

export function CelebrationModal({ isSimulation, onPlayAgain }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-6 text-center">
        <h2 className="text-xl font-semibold">{FEEDBACK_TEXT.celebrationTitle}</h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          {FEEDBACK_TEXT.celebrationBody}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-xl bg-[var(--accent-ok)] px-5 py-2.5 text-sm font-medium text-white"
          >
            {isSimulation ? FEEDBACK_TEXT.playAgain : "Lihat Papan"}
          </button>
        </div>
      </div>
    </div>
  );
}
