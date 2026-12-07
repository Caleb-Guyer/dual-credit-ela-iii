// A small plucked-string motif. Each cue starts from a user gesture.
export class FieldAudio {
  private ctx: AudioContext | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private voice(frequency: number, time: number, length: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(time);
    oscillator.stop(time + length + 0.02);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }
  async enable() {
    try {
      this.ctx ??= new AudioContext();
      await this.ctx.resume();
      if (!this.timer && this.ctx && this.ctx.state === 'running') {
        let bar = 0;
        const chords = [
          [146.83, 220, 329.63, 369.99],
          [130.81, 196, 293.66, 329.63],
          [98, 196, 246.94, 293.66],
          [110, 164.81, 246.94, 329.63],
        ];
        const play = () => {
          if (!this.ctx || document.hidden) return;
          const chord = chords[bar++ % chords.length];
          chord.forEach((note, i) =>
            this.voice(note, this.ctx!.currentTime + i * 0.48, 2.8, 0.021),
          );
        };
        play();
        this.timer = setInterval(play, 5500);
      }
    } catch {
      /* Audio is optional. */
    }
  }
  cue(kind: 'find' | 'file' | 'finish') {
    if (!this.ctx || document.hidden) return;
    const notes =
      kind === 'finish'
        ? [293.66, 369.99, 440, 587.33]
        : kind === 'find'
          ? [329.63, 493.88]
          : [293.66, 392];
    notes.forEach((n, i) => this.voice(n, this.ctx!.currentTime + i * 0.13, 0.75, 0.037));
  }
  stop() {
    clearInterval(this.timer);
    this.timer = undefined;
    const ctx = this.ctx;
    this.ctx = undefined;
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {});
  }
}
