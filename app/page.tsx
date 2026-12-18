"use client";

import { useEffect, useState } from "react";
import { CelebrationModal } from "@/components/CelebrationModal";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { HeaderBar } from "@/components/HeaderBar";
import { HouseTray } from "@/components/HouseTray";
import { SettingsModal } from "@/components/SettingsModal";
import { SlotBoard } from "@/components/SlotBoard";
import { TeacherPanel } from "@/components/TeacherPanel";
import { playSoftChime, speak, stopSpeech, unlockAudio } from "@/lib/audio";
import { HOUSE_BY_ID, correctMessage } from "@/lib/house-data";
import { countStatus, isComplete } from "@/lib/simulation";
import { actions } from "@/lib/store";
import { useDiorama, useSlots } from "@/lib/use-diorama";
import { useDioramaRuntime } from "@/lib/use-mqtt";

export default function DioramaPage() {
  useDioramaRuntime();

  const state = useDiorama();
  const slots = useSlots();

  const [activeSlotId, setActiveSlotId] = useState<number | null>(1);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const counts = countStatus(slots);
  const allCompleted = isComplete(slots);
  const showCelebration = allCompleted && !state.celebrationDismissed;

  useEffect(() => {
    document.documentElement.dataset.calm = String(state.settings.calmMode);
    document.documentElement.dataset.focus = String(state.settings.focusMode);
  }, [state.settings.calmMode, state.settings.focusMode]);

  useEffect(() => {
    if (!state.feedback) return;
    const expected = HOUSE_BY_ID[state.feedback.houseId];
    if (state.settings.soundEnabled) {
      playSoftChime(state.feedback.kind === "correct" ? "correct" : "wrong");
    }
    if (state.settings.speechEnabled) {
      speak(
        state.feedback.kind === "correct"
          ? `Benar sekali. ${correctMessage(expected)}`
          : `Belum tepat. ${expected.hint}`
      );
    }
    return () => stopSpeech();
  }, [state.feedback, state.settings.soundEnabled, state.settings.speechEnabled]);

  useEffect(() => {
    if (allCompleted && state.settings.soundEnabled) {
      playSoftChime("celebrate");
    }
  }, [allCompleted, state.settings.soundEnabled]);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6">
      <HeaderBar
        state={state}
        completedCount={counts.correct}
        onToggleMode={() =>
          actions.setMode(state.mode === "simulation" ? "hardware" : "simulation")
        }
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTeacher={() => setTeacherOpen(true)}
      />

      <main className="grid flex-1 gap-5 lg:grid-cols-[1fr_320px]">
        <section className="flex flex-col gap-4">
          <SlotBoard
            slots={slots}
            activeSlotId={activeSlotId}
            onSelectSlot={setActiveSlotId}
          />
          <div data-secondary-panel="true">
            <HouseTray
              disabled={state.mode !== "simulation"}
              selectedSlotId={activeSlotId}
              slots={slots}
              onPlaceHouse={(slotId, houseId) => actions.simPlace(slotId, houseId)}
              onClearSlot={(slotId) => actions.simRemove(slotId)}
            />
          </div>
        </section>

        <aside className="flex flex-col gap-4" data-secondary-panel="true">
          <FeedbackPanel
            feedback={state.feedback}
            mode={state.mode}
            onClear={() => actions.setMode(state.mode)}
          />
        </aside>
      </main>

      {showCelebration && (
        <CelebrationModal
          isSimulation={state.mode === "simulation"}
          onPlayAgain={() => actions.playAgain()}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={state.settings}
          onClose={() => setSettingsOpen(false)}
          onUpdate={(key, value) => {
            if (key === "soundEnabled" && value) unlockAudio();
            actions.setSetting(key, value);
          }}
        />
      )}

      {teacherOpen && (
        <TeacherPanel
          state={state}
          isHardwareMode={state.mode === "hardware"}
          onClose={() => setTeacherOpen(false)}
        />
      )}
    </div>
  );
}
