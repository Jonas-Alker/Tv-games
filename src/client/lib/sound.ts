class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public voiceEnabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    volume = 0.14,
    delay = 0
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCorrect(): void {
    this.playTone(523.25, 0.15, "triangle", 0.16, 0);
    this.playTone(659.25, 0.15, "triangle", 0.16, 0.09);
    this.playTone(783.99, 0.28, "triangle", 0.18, 0.18);
  }

  playDice(): void {
    for (let i = 0; i < 4; i++) {
      this.playTone(220 + i * 75, 0.06, "square", 0.08, i * 0.055);
    }
  }

  playHop(): void {
    this.playTone(340, 0.055, "sine", 0.09, 0);
    this.playTone(510, 0.045, "triangle", 0.06, 0.03);
  }

  playBuy(): void {
    this.playTone(587.33, 0.14, "sine", 0.14, 0);
    this.playTone(880, 0.25, "sine", 0.15, 0.1);
  }

  playCard(): void {
    this.playTone(440, 0.18, "triangle", 0.12, 0);
    this.playTone(554.37, 0.24, "triangle", 0.12, 0.09);
  }

  playHeart(): void {
    this.playTone(392, 0.24, "sine", 0.13, 0);
    this.playTone(493.88, 0.26, "sine", 0.13, 0.11);
    this.playTone(587.33, 0.36, "sine", 0.14, 0.22);
  }

  playNight(): void {
    this.playTone(196, 0.65, "sine", 0.14, 0);
    this.playTone(146.83, 0.85, "sine", 0.12, 0.35);
  }

  playWolf(): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.45);
    osc.frequency.exponentialRampToValueAtTime(160, now + 1.0);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.08);
  }

  playMorning(): void {
    this.playTone(440, 0.22, "triangle", 0.12, 0);
    this.playTone(554.37, 0.22, "triangle", 0.12, 0.14);
    this.playTone(659.25, 0.38, "triangle", 0.14, 0.28);
  }

  playDeath(): void {
    this.playTone(220, 0.35, "sawtooth", 0.09, 0);
    this.playTone(164.81, 0.55, "sawtooth", 0.09, 0.26);
  }

  playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, "triangle", 0.16, idx * 0.11);
    });
  }

  speakGerman(text: string): void {
    if (!this.voiceEnabled || !this.enabled || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "de-DE";
      utter.rate = 0.96;
      utter.pitch = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speech synthesis unavailable on TV
    }
  }
}

export const sound = new SoundEngine();

export function vibrate(pattern: number | number[] = 35): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported
    }
  }
}
