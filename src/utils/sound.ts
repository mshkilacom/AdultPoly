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

  private playSensualTone(
    freqStart: number, 
    freqEnd: number, 
    type: OscillatorType, 
    duration: number, 
    vol = 0.1, 
    delay = 0,
    attack = 0.1
  ) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime + delay);
    if (freqStart !== freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + delay + duration * 0.8);
    }

    // Smooth envelope for a sensual feel
    gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + delay + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration);
  }

  playBlip() {
    // Soft, breathy pop
    this.playSensualTone(300, 300, 'sine', 0.2, 0.03, 0, 0.05);
  }

  playRollComplete() {
    // Smooth, ascending minor 9th arpeggio
    this.playSensualTone(220, 220, 'sine', 0.8, 0.05, 0, 0.1);    // A3
    this.playSensualTone(261.63, 261.63, 'sine', 0.8, 0.05, 0.1, 0.1); // C4
    this.playSensualTone(329.63, 329.63, 'sine', 0.8, 0.05, 0.2, 0.1); // E4
    this.playSensualTone(415.30, 415.30, 'sine', 1.2, 0.05, 0.3, 0.2); // G#4
  }

  playBuy() {
    // Lush, deep, satisfying major 9th chord (Cmaj9)
    this.playSensualTone(130.81, 130.81, 'triangle', 2.0, 0.08, 0, 0.3); // C3 (Deep bass)
    this.playSensualTone(196.00, 196.00, 'sine', 2.0, 0.05, 0.1, 0.3);   // G3
    this.playSensualTone(246.94, 246.94, 'sine', 2.0, 0.05, 0.2, 0.3);   // B3
    this.playSensualTone(293.66, 293.66, 'sine', 2.0, 0.05, 0.3, 0.3);   // D4
    this.playSensualTone(329.63, 329.63, 'sine', 2.5, 0.05, 0.4, 0.4);   // E4
  }

  playRent() {
    // Slow, deep, descending bass slide (like a sensual sigh)
    this.playSensualTone(150, 60, 'sine', 1.5, 0.1, 0, 0.2);
    this.playSensualTone(200, 80, 'triangle', 1.5, 0.05, 0.1, 0.2);
  }

  playCard() {
    // Mysterious, breathy sweep
    this.playSensualTone(400, 800, 'sine', 1.5, 0.04, 0, 0.5);
    this.playSensualTone(600, 1200, 'sine', 1.5, 0.02, 0.2, 0.5);
  }

  playMove() {
    // Soft, low-mid frequency "thump"
    this.playSensualTone(120, 80, 'sine', 0.3, 0.06, 0, 0.02);
  }

  playBet() {
    // Smooth, enticing chime
    this.playSensualTone(523.25, 523.25, 'sine', 1.0, 0.05, 0, 0.1); // C5
    this.playSensualTone(783.99, 783.99, 'sine', 1.2, 0.03, 0.1, 0.1); // G5
  }

  playWin() {
    // Euphoric, swelling chord
    this.playSensualTone(261.63, 261.63, 'sine', 2.5, 0.06, 0, 0.4); // C4
    this.playSensualTone(329.63, 329.63, 'sine', 2.5, 0.06, 0.1, 0.4); // E4
    this.playSensualTone(392.00, 392.00, 'sine', 2.5, 0.06, 0.2, 0.4); // G4
    this.playSensualTone(523.25, 523.25, 'sine', 3.0, 0.08, 0.3, 0.5); // C5
  }

  playLose() {
    // Soft, disappointed descending breath
    this.playSensualTone(300, 150, 'sine', 1.5, 0.06, 0, 0.3);
    this.playSensualTone(250, 100, 'triangle', 1.5, 0.04, 0.1, 0.3);
  }

  playStriptease() {
    // Seductive, slow, bluesy sax-like melody (using simple oscillators to approximate)
    // "Da-da-da-daaa, da-da-da-daaa" rhythm
    const vol = 0.08;
    
    // First phrase
    this.playSensualTone(220.00, 220.00, 'triangle', 0.4, vol, 0, 0.1);    // A3
    this.playSensualTone(261.63, 261.63, 'triangle', 0.4, vol, 0.4, 0.1);  // C4
    this.playSensualTone(293.66, 293.66, 'triangle', 0.4, vol, 0.8, 0.1);  // D4
    this.playSensualTone(329.63, 311.13, 'triangle', 1.2, vol, 1.2, 0.2);  // E4 sliding to Eb4 (blues note)
    
    // Second phrase
    this.playSensualTone(220.00, 220.00, 'triangle', 0.4, vol, 2.6, 0.1);  // A3
    this.playSensualTone(261.63, 261.63, 'triangle', 0.4, vol, 3.0, 0.1);  // C4
    this.playSensualTone(293.66, 293.66, 'triangle', 0.4, vol, 3.4, 0.1);  // D4
    this.playSensualTone(261.63, 220.00, 'triangle', 1.5, vol, 3.8, 0.2);  // C4 sliding to A3
  }
}

export const sound = new SoundService();
