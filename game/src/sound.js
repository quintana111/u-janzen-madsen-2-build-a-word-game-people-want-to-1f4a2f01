// Sound for BLEND LAB: small WebAudio oscillator beeps only, no audio files.
// Every call guards against a missing AudioContext so the game never
// crashes without audio.

let audioContext = null;

function getContext() {
  try {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  } catch (error) {
    return null;
  }
}

function beep(frequency, startAt, duration) {
  const context = getContext();
  if (!context) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.12, context.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + startAt + duration
    );
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + startAt);
    oscillator.stop(context.currentTime + startAt + duration);
  } catch (error) {
    // Audio must never break the game.
  }
}

export const sound = {
  muted: false,

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  },

  click() {
    if (this.muted) return;
    beep(660, 0, 0.07);
  },

  correct() {
    if (this.muted) return;
    beep(523, 0, 0.12);
    beep(784, 0.12, 0.18);
  },

  wrong() {
    if (this.muted) return;
    beep(196, 0, 0.25);
  },
};
