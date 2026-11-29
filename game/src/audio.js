// Sound. One clear job: every sound is synthesized with WebAudio —
// hits, blocks, jumps, KOs and a bass-driven loop. No audio files.

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, low) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = low || 2400;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
  }

  play(name) {
    this.ensure();
    if (!this.ctx) return;
    switch (name) {
      case "hit": this.noise(0.09, 0.4, 1800); this.tone(160, 0.08, "square", 0.25, 60); break;
      case "block": this.tone(520, 0.06, "triangle", 0.22, 380); this.noise(0.05, 0.15, 4000); break;
      case "ko": this.noise(0.5, 0.5, 900); this.tone(90, 0.5, "sawtooth", 0.3, 30); break;
      case "start": this.tone(440, 0.1, "square", 0.2); this.tone(660, 0.14, "square", 0.2); break;
      case "jump": this.tone(280, 0.12, "sine", 0.15, 520); break;
      case "surge": this.noise(0.25, 0.3, 3200); this.tone(120, 0.25, "sawtooth", 0.25, 900); break;
      default: break;
    }
  }

  // A short looping bass line with a hat tick, scheduled on a timer.
  startMusic() {
    this.ensure();
    if (!this.ctx || this.musicTimer) return;
    const bass = [55, 0, 55, 65.4, 55, 0, 82.4, 73.4];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const note = bass[this.musicStep % bass.length];
      if (note) this.tone(note, 0.22, "triangle", 0.16);
      if (this.musicStep % 2 === 0) this.noise(0.03, 0.05, 6000);
      this.musicStep += 1;
    }, 170);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
