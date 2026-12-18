/**
 * Suara lembut dengan Web Audio API (nada sinus pelan) dan Web Speech API opsional.
 * AudioContext dibuat malas dan hanya setelah ada interaksi pengguna (lihat unlockAudio).
 */
type Kind = "correct" | "wrong" | "celebrate";

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

/** Panggil dari handler klik/ketuk (mis. saat Suara Lembut dinyalakan). */
export function unlockAudio(): void {
  const c = getContext();
  if (c && c.state === "suspended") void c.resume();
}

function tone(c: AudioContext, freq: number, startAt: number, duration: number, peak: number): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(peak, startAt + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

export function playSoftChime(kind: Kind): void {
  const c = getContext();
  if (!c || c.state !== "running") return;
  const t = c.currentTime + 0.02;
  const peak = 0.05;
  if (kind === "correct") {
    tone(c, 523.25, t, 0.6, peak);
    tone(c, 659.25, t + 0.18, 0.7, peak);
  } else if (kind === "celebrate") {
    tone(c, 523.25, t, 0.7, peak);
    tone(c, 659.25, t + 0.2, 0.7, peak);
    tone(c, 783.99, t + 0.4, 0.9, peak);
  } else {
    tone(c, 392, t, 0.5, peak * 0.7);
  }
}

export function speak(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "id-ID";
    u.rate = 0.9;
    u.volume = 0.7;
    window.speechSynthesis.speak(u);
  } catch {
    /* opsional; abaikan bila tidak didukung */
  }
}

export function stopSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
