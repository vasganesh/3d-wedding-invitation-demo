// Procedural romantic felt-harp & warm pad Web Audio synthesizer
// Zero external MP3 dependencies so client demos work reliably offline or online.

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.delay = null;
    this.isPlaying = false;
    this.timerId = null;
    this.step = 0;

    // Gentle romantic Fmaj7 -> Dm9 -> Bbmaj7 -> C6/9 harp arpeggio (frequencies in Hz)
    this.chords = [
      [174.61, 220.0, 261.63, 329.63, 440.0, 523.25], // Fmaj7
      [146.83, 220.0, 261.63, 329.63, 392.0, 440.0], // Dm9
      [116.54, 174.61, 220.0, 293.66, 349.23, 440.0], // Bbmaj7
      [130.81, 196.0, 246.94, 293.66, 392.0, 440.0], // C6/9
    ];
    this.pattern = [0, 1, 2, 4, 3, 5, 4, 2];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;

    // Warm room echo
    this.delay = this.ctx.createDelay(1.0);
    this.delay.delayTime.value = 0.36;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.34;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1600;

    this.delay.connect(feedback);
    feedback.connect(filter);
    filter.connect(this.delay);

    this.master.connect(this.ctx.destination);
    this.master.connect(this.delay);
    this.delay.connect(this.ctx.destination);
  }

  playNote(freq, duration = 2.6, volume = 0.075) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const toneFilter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(1900, now);
    toneFilter.frequency.exponentialRampToValueAtTime(550, now + duration);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.22;

    osc1.connect(toneFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(toneFilter);

    toneFilter.connect(noteGain);
    noteGain.connect(this.master);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playChimeSealBreak() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playNote(f, 2.2, 0.06), idx * 95);
    });
  }

  start() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.isPlaying) return;
    this.isPlaying = true;

    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.001), now);
    this.master.gain.linearRampToValueAtTime(0.75, now + 1.4);

    const tick = () => {
      if (!this.isPlaying) return;
      const chordIdx = Math.floor(this.step / 8) % this.chords.length;
      const noteIdx = this.pattern[this.step % this.pattern.length];
      const freq = this.chords[chordIdx][noteIdx];

      // Bass warmth at start of each bar
      if (this.step % 8 === 0) {
        this.playNote(this.chords[chordIdx][0] * 0.5, 4.2, 0.065);
      }
      this.playNote(freq, 2.8, 0.065);
      this.step += 1;
      this.timerId = setTimeout(tick, 460);
    };

    tick();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.start();
    return true;
  }
}

export const audioEngine = new RomanticAudioEngine();
