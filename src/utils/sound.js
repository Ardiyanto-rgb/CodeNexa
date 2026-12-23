/**
 * sound.js
 * Web Audio API Synthesizer + BGM Manager untuk Mini Game
 * CodeNexa | Informatika SMA Kelas X
 */

export const GameBGM = {
  audio: null,
  shouldPlay: false,

  init() {
    if (!this.audio) {
      try {
        this.audio = new Audio('/audio/game-bgm.mp3');
        this.audio.loop = true;
        this.audio.preload = 'auto';
        this.audio.volume = 0.45;
      } catch (e) {
        console.warn('BGM audio init failed:', e);
      }
    }
  },

  start() {
    this.shouldPlay = true;
    this.init();
    if (!this.audio || !SoundFX.enabled) return;
    try {
      this.audio.currentTime = 0;
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch (e) {
      console.warn('BGM play error:', e);
    }
  },

  pause() {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  },

  resume() {
    if (!this.shouldPlay || !SoundFX.enabled) return;
    this.init();
    if (!this.audio) return;
    try {
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch (e) {
      console.warn('BGM resume error:', e);
    }
  },

  stop() {
    this.shouldPlay = false;
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
  }
};

export const SoundFX = {
  ctx: null,
  enabled: true,

  init() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      } catch (e) {
        console.warn('AudioContext not supported:', e);
      }
    }
  },

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (this.enabled) {
      GameBGM.resume();
    } else {
      GameBGM.pause();
    }
    return this.enabled;
  },

  toggle() {
    return this.setEnabled(!this.enabled);
  },

  play(type) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'hit') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(500, t);
        osc.frequency.exponentialRampToValueAtTime(150, t + 0.12);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.12);
        osc.start(t);
        osc.stop(t + 0.12);
      } else if (type === 'bomb') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.25);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.25);
        osc.start(t);
        osc.stop(t + 0.25);
      } else if (type === 'flip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(580, t + 0.06);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.06);
        osc.start(t);
        osc.stop(t + 0.06);
      } else if (type === 'match') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, t);
        osc.frequency.setValueAtTime(659.25, t + 0.08);
        osc.frequency.setValueAtTime(783.99, t + 0.16);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.28);
        osc.start(t);
        osc.stop(t + 0.28);
      } else if (type === 'win') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.connect(g);
          g.connect(this.ctx.destination);
          o.frequency.value = freq;
          g.gain.setValueAtTime(0.18, t + idx * 0.09);
          g.gain.linearRampToValueAtTime(0.01, t + idx * 0.09 + 0.22);
          o.start(t + idx * 0.09);
          o.stop(t + idx * 0.09 + 0.22);
        });
      }
    } catch (e) {
      console.warn('Sound play error:', e);
    }
  }
};
