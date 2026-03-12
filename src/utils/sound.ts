export class SoundService {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol = 0.1, delay = 0) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);

    gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration);
  }

  playBlip() {
    this.playTone(400 + Math.random() * 400, 'square', 0.05, 0.02, 0);
  }

  playRollComplete() {
    this.playTone(800, 'sine', 0.1, 0.05, 0);
    this.playTone(1200, 'sine', 0.2, 0.05, 0.1);
  }

  playBuy() {
    // Happy ascending arpeggio (Cha-ching!)
    this.playTone(523.25, 'sine', 0.2, 0.1, 0);   // C5
    this.playTone(659.25, 'sine', 0.2, 0.1, 0.1); // E5
    this.playTone(783.99, 'sine', 0.4, 0.1, 0.2); // G5
    this.playTone(1046.50, 'sine', 0.6, 0.1, 0.3); // C6
  }

  playRent() {
    // Sad descending tone (Womp womp)
    this.playTone(300, 'sawtooth', 0.3, 0.1, 0);
    this.playTone(280, 'sawtooth', 0.3, 0.1, 0.3);
    this.playTone(250, 'sawtooth', 0.6, 0.1, 0.6);
  }

  playCard() {
    // Mysterious/Exciting sound
    this.playTone(440, 'triangle', 0.1, 0.1, 0);
    this.playTone(880, 'triangle', 0.1, 0.1, 0.1);
    this.playTone(440, 'triangle', 0.1, 0.1, 0.2);
    this.playTone(880, 'triangle', 0.3, 0.1, 0.3);
  }

  playMove() {
    // Simple pop
    this.playTone(600, 'sine', 0.1, 0.05, 0);
  }
}

export const sound = new SoundService();
