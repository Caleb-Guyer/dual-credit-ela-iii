import type { Scene } from './types';

// Pitches in MIDI notes. The space between phrases leaves room for the landscape.
const themes: Record<Scene, number[]> = {
  road: [50, 57, 62, 64, 69],
  bus: [45, 52, 57, 60, 64],
  coast: [48, 55, 60, 62, 67],
  desert: [52, 59, 62, 66, 69],
  town: [53, 60, 64, 67, 69],
  home: [48, 55, 59, 62, 67],
  mountain: [42, 49, 54, 57, 61],
  river: [50, 55, 57, 62, 65],
};
export class FieldAudio {
  private ctx?: AudioContext;
  private output?: GainNode;
  private reverb?: ConvolverNode;
  private noise?: AudioBuffer;
  private bed?: AudioBufferSourceNode;
  private bedFilter?: BiquadFilterNode;
  private timer?: ReturnType<typeof setTimeout>;
  private scene: Scene = 'road';
  private phrase = 0;
  private chapter = 1;
  private lastStep = 0;
  private strings = new Map<number, AudioBuffer>();
  private visibility = () => {
    if (!this.ctx) return;
    if (document.hidden) void this.ctx.suspend().catch(() => {});
    else void this.ctx.resume().catch(() => {});
  };
  async enable() {
    try {
      if (this.ctx) {
        if (!document.hidden) await this.ctx.resume();
        return;
      }
      const ctx = (this.ctx = new AudioContext());
      const mix = (this.output = ctx.createGain());
      mix.gain.value = 0.54;
      mix.connect(ctx.destination);
      const verb = (this.reverb = ctx.createConvolver());
      const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.65), ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const a = impulse.getChannelData(ch);
        for (let i = 0; i < a.length; i++)
          a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3);
      }
      verb.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.21;
      verb.connect(wet).connect(mix);
      const noise = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate));
      const a = noise.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < a.length; i++) {
        prev = prev * 0.86 + (Math.random() * 2 - 1) * 0.25;
        a[i] = prev;
      }
      a[a.length - 1] = a[0];
      const bed = (this.bed = ctx.createBufferSource());
      bed.buffer = noise;
      bed.loop = true;
      const filter = (this.bedFilter = ctx.createBiquadFilter());
      filter.type = 'lowpass';
      const low = ctx.createGain();
      low.gain.value = 0.105;
      bed.connect(filter).connect(low).connect(mix);
      bed.start();
      document.addEventListener('visibilitychange', this.visibility);
      await ctx.resume();
      if (this.ctx !== ctx) return;
      this.environment(this.scene, this.chapter);
      this.score();
    } catch {
      this.stop();
    }
  }
  environment(scene: Scene, chapter: number) {
    this.scene = scene;
    this.chapter = chapter;
    this.phrase = 0;
    const hz = {
      home: 150,
      town: 320,
      road: 560,
      river: 1900,
      coast: 1150,
      bus: 520,
      mountain: 980,
      desert: 430,
    }[scene];
    if (this.ctx) this.bedFilter?.frequency.setTargetAtTime(hz, this.ctx.currentTime, 0.8);
  }
  private pluck(note: number, time: number, level: number) {
    const ctx = this.ctx;
    if (!ctx || !this.output || document.hidden) return;
    let buffer = this.strings.get(note);
    if (!buffer) {
      const frequency = 440 * 2 ** ((note - 69) / 12),
        period = Math.round(ctx.sampleRate / frequency);
      buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2.8), ctx.sampleRate);
      const a = buffer.getChannelData(0);
      for (let i = 0; i < period; i++)
        a[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / period);
      for (let i = period; i < a.length; i++) a[i] = 0.498 * (a[i - period] + a[i - period + 1]);
      this.strings.set(note, buffer);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = level;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.sin(note) * 0.32;
    src.connect(gain).connect(pan).connect(this.output);
    if (this.reverb) pan.connect(this.reverb);
    src.start(time);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      pan.disconnect();
    };
  }
  private score() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (ctx.state === 'running' && !document.hidden) {
      const notes = themes[this.scene];
      const patterns = [
        [0, 1, 3],
        [1, 2, 4, 2],
        [0, 2],
        [0, 1, 2, 3],
      ];
      const pattern = patterns[(this.chapter + this.phrase++) % patterns.length];
      pattern.forEach((i, n) =>
        this.pluck(notes[i], ctx.currentTime + [0, 0.7, 1.72, 2.05][n], n ? 0.36 : 0.47),
      );
    }
    this.timer = setTimeout(() => this.score(), 6200 + (this.phrase % 3) * 1250);
  }
  private rustle(hz: number, duration: number, level: number, offset = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.output || !this.noise || ctx.state !== 'running' || document.hidden) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = 0.64;
    const gain = ctx.createGain(),
      t = ctx.currentTime + offset;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter).connect(gain).connect(this.output);
    src.start(t, Math.random());
    src.stop(t + duration);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }
  step() {
    const now = performance.now();
    if (now - this.lastStep < 165) return;
    this.lastStep = now;
    const freq = {
      road: 610,
      river: 1290,
      bus: 780,
      coast: 1050,
      home: 320,
      town: 460,
      mountain: 1800,
      desert: 950,
    }[this.scene];
    this.rustle(freq * (0.83 + Math.random() * 0.32), 0.17, 0.66);
    this.rustle(110, 0.12, 0.72, 0.025);
  }
  cue(kind: 'find' | 'file' | 'finish' | 'shutter') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (kind === 'shutter') {
      this.rustle(1700, 0.045, 1.8);
      this.rustle(700, 0.07, 1.1, 0.095);
      return;
    }
    if (kind === 'file') {
      this.rustle(1480, 0.24, 0.6);
      return;
    }
    const notes = themes[this.scene];
    (kind === 'finish' ? [0, 1, 2, 4] : [1, 3]).forEach((n, i) =>
      this.pluck(notes[n], this.ctx!.currentTime + i * 0.2, 0.56),
    );
  }
  stop() {
    clearTimeout(this.timer);
    this.timer = undefined;
    document.removeEventListener('visibilitychange', this.visibility);
    this.bed?.stop();
    this.bed = undefined;
    this.bedFilter = undefined;
    this.strings.clear();
    const ctx = this.ctx;
    this.ctx = undefined;
    this.noise = undefined;
    this.output = undefined;
    this.reverb = undefined;
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {});
  }
}
