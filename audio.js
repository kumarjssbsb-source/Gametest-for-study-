/* ==========================================================================
   ITIHAS ARENA v2 — AUDIO DIRECTOR, ADAPTIVE BGM, VOICE LOCK & HAPTICS
   - 3-Layer Mixer: SFX, BGM, Voice (independent toggles + volume sliders)
   - Adaptive Procedural Web Audio BGM (calm / battle / tension) + auto-ducking
   - Gender-Aware Hindi/Indian TTS with smart Android single-voice pitch fallback
   - Future Hybrid Custom Voice Hook (assets/audio/{clipId}.mp3 -> TTS fallback)
   - SpeechToken Race-Condition Lock (zero ghost lines on rapid Skip/NEXT/Exit)
   ========================================================================== */

(function () {
  'use strict';

  const DEFAULT_AUDIO = {
    sfxOn: true,
    sfxVol: 0.75,
    bgmOn: true,
    bgmVol: 0.35,
    voiceOn: true,
    voiceVol: 1.0,
    hapticsOn: true,
    hybridAudio: false // Set true when user adds custom assets/audio/{id}.mp3 clips
  };

  class AudioDirector {
    constructor() {
      this.settings = { ...DEFAULT_AUDIO };
      this.ctx = null;
      this.unlocked = false;

      // BGM state
      this.bgmGain = null;
      this.bgmTimer = null;
      this.bgmMood = 'calm';
      this.bgmStep = 0;
      this.bgmPaused = false;
      this.isDucked = false;

      // Voice state & critical race-condition lock
      this.speechToken = 0;
      this.voiceTimers = [];
      this.activeAudioEl = null;
      this.voices = [];
      this.voicesLoaded = false;

      this._initVoices();
      this._bindUnlockGate();
    }

    configure(newSettings) {
      this.settings = { ...this.settings, ...newSettings };
      this._updateBgmGain();
      if (!this.settings.bgmOn) {
        this._stopBgmLoop();
      } else if (this.unlocked && !this.bgmPaused) {
        this._startBgmLoop();
      }
      if (!this.settings.voiceOn) {
        this.stopVoice();
      }
    }

    _bindUnlockGate() {
      const unlock = () => {
        if (this.unlocked) return;
        this.unlocked = true;
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC && !this.ctx) {
            this.ctx = new AC();
            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0;
            this.bgmGain.connect(this.ctx.destination);
          }
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          // Prime speechSynthesis silently on first gesture for Android Chrome/Brave
          if ('speechSynthesis' in window) {
            this._loadVoices();
            try {
              const u = new SpeechSynthesisUtterance('');
              u.volume = 0;
              window.speechSynthesis.speak(u);
              window.speechSynthesis.cancel();
            } catch (_) {}
          }
          if (this.settings.bgmOn && !this.bgmPaused) {
            this._startBgmLoop();
          }
        } catch (_) {}
      };

      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(evt => {
        window.addEventListener(evt, unlock, { once: true, passive: true });
      });
    }

    _ensureCtx() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          this.ctx = new AC();
          this.bgmGain = this.ctx.createGain();
          this.bgmGain.gain.value = 0;
          this.bgmGain.connect(this.ctx.destination);
        } catch (_) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    /* ---------------- HAPTICS ---------------- */
    vibrate(pattern) {
      if (!this.settings.hapticsOn) return;
      try {
        if (navigator && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch (_) {}
    }

    /* ---------------- ADAPTIVE PROCEDURAL BGM ---------------- */
    setBgmMood(mood) {
      if (this.bgmMood === mood && this.bgmTimer) return;
      this.bgmMood = mood;
      this.bgmStep = 0;
      if (this.settings.bgmOn && this.unlocked && !this.bgmPaused) {
        this._stopBgmLoop();
        this._startBgmLoop();
      }
    }

    pauseBgm(paused) {
      this.bgmPaused = !!paused;
      if (this.bgmPaused) {
        this._stopBgmLoop();
      } else if (this.settings.bgmOn && this.unlocked) {
        this._startBgmLoop();
      }
    }

    _updateBgmGain() {
      if (!this.ctx || !this.bgmGain) return;
      const base = this.settings.bgmOn ? this.settings.bgmVol * 0.22 : 0;
      const target = this.isDucked ? base * 0.22 : base;
      try {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(target, now, 0.08);
      } catch (_) {}
    }

    setDucking(duck) {
      this.isDucked = !!duck;
      this._updateBgmGain();
    }

    _stopBgmLoop() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    _startBgmLoop() {
      if (!this.settings.bgmOn || this.bgmPaused) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      this._updateBgmGain();
      this._stopBgmLoop();

      const moodConfig = {
        calm: { tempoMs: 520, notes: [110, 0, 146.83, 0, 130.81, 0, 164.81, 0], type: 'sine', dur: 0.36 },
        battle: { tempoMs: 260, notes: [110, 110, 146.83, 130.81, 110, 164.81, 146.83, 130.81], type: 'triangle', dur: 0.16 },
        tension: { tempoMs: 185, notes: [116.54, 0, 116.54, 155.56, 110, 0, 138.59, 116.54], type: 'sawtooth', dur: 0.12 }
      };

      const cfg = moodConfig[this.bgmMood] || moodConfig.calm;

      this.bgmTimer = setInterval(() => {
        if (!this.settings.bgmOn || this.bgmPaused || !this.ctx || this.ctx.state !== 'running') return;
        const freq = cfg.notes[this.bgmStep % cfg.notes.length];
        this.bgmStep++;
        if (!freq) return;

        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const env = this.ctx.createGain();

          osc.type = cfg.type;
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(this.bgmMood === 'tension' ? 680 : 460, now);

          env.gain.setValueAtTime(0.001, now);
          env.gain.linearRampToValueAtTime(0.55, now + 0.02);
          env.gain.exponentialRampToValueAtTime(0.001, now + cfg.dur);

          osc.connect(filter);
          filter.connect(env);
          env.connect(this.bgmGain);

          osc.start(now);
          osc.stop(now + cfg.dur + 0.02);
        } catch (_) {}
      }, cfg.tempoMs);
    }

    /* ---------------- PROCEDURAL SFX SUITE ---------------- */
    playSfx(name) {
      if (!this.settings.sfxOn) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const vol = Math.max(0.01, Math.min(1, this.settings.sfxVol)) * 0.45;
      const now = ctx.currentTime;

      const tone = (freq, endFreq, dur, type = 'sine', gainMult = 1, delay = 0) => {
        try {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + delay);
          if (endFreq && endFreq !== freq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + dur);
          }
          g.gain.setValueAtTime(0.001, now + delay);
          g.gain.linearRampToValueAtTime(vol * gainMult, now + delay + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + delay);
          osc.stop(now + delay + dur + 0.02);
        } catch (_) {}
      };

      const noise = (dur, filterFreq, gainMult = 0.7, delay = 0) => {
        try {
          const bufSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
          const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const flt = ctx.createBiquadFilter();
          flt.type = 'bandpass';
          flt.frequency.setValueAtTime(filterFreq, now + delay);
          const g = ctx.createGain();
          g.gain.setValueAtTime(vol * gainMult, now + delay);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          src.connect(flt);
          flt.connect(g);
          g.connect(ctx.destination);
          src.start(now + delay);
          src.stop(now + delay + dur + 0.01);
        } catch (_) {}
      };

      switch (name) {
        case 'tap':
          tone(520, 320, 0.055, 'triangle', 0.45);
          this.vibrate(10);
          break;
        case 'lock': // READY heavy bass lock
          tone(130, 58, 0.24, 'sawtooth', 0.9);
          tone(260, 130, 0.14, 'triangle', 0.6, 0.04);
          this.vibrate(25);
          break;
        case 'beep': // SET radar beep
          tone(880, 1180, 0.11, 'sine', 0.65);
          tone(1180, 1180, 0.08, 'triangle', 0.5, 0.12);
          this.vibrate(18);
          break;
        case 'deploy': // GO! bright launch burst
          tone(440, 880, 0.18, 'sawtooth', 0.8);
          tone(660, 1320, 0.26, 'triangle', 0.8, 0.06);
          noise(0.16, 1800, 0.6);
          this.vibrate([25, 20, 40]);
          break;
        case 'fire':
          noise(0.09, 1400, 0.65);
          tone(420, 110, 0.09, 'sawtooth', 0.55);
          break;
        case 'hit':
          tone(520, 780, 0.12, 'triangle', 0.75);
          tone(780, 1040, 0.15, 'sine', 0.65, 0.07);
          this.vibrate(20);
          break;
        case 'headshot':
          noise(0.08, 2800, 0.85);
          tone(980, 1560, 0.14, 'triangle', 0.95);
          tone(1560, 2090, 0.22, 'sine', 0.85, 0.08);
          this.vibrate(35);
          break;
        case 'clap':
          noise(0.06, 1900, 0.75, 0);
          noise(0.06, 2200, 0.7, 0.11);
          noise(0.08, 2000, 0.75, 0.22);
          break;
        case 'damage':
          tone(160, 52, 0.24, 'sawtooth', 0.95);
          noise(0.15, 420, 0.8);
          this.vibrate([40, 30, 40]);
          break;
        case 'shield':
          tone(680, 460, 0.14, 'sine', 0.8);
          tone(920, 1240, 0.18, 'triangle', 0.7, 0.05);
          this.vibrate([18, 20, 18]);
          break;
        case 'skill':
          tone(523, 659, 0.1, 'triangle', 0.7, 0);
          tone(659, 784, 0.1, 'triangle', 0.7, 0.08);
          tone(784, 1046, 0.18, 'sine', 0.8, 0.16);
          this.vibrate(22);
          break;
        case 'coin':
          tone(1180, 1560, 0.09, 'sine', 0.55);
          break;
        case 'tick':
          tone(960, 720, 0.045, 'square', 0.35);
          break;
        case 'rankup':
        case 'unlock':
          tone(523.25, 523.25, 0.14, 'triangle', 0.8, 0);
          tone(659.25, 659.25, 0.14, 'triangle', 0.8, 0.12);
          tone(783.99, 783.99, 0.16, 'triangle', 0.85, 0.24);
          tone(1046.5, 1046.5, 0.36, 'sine', 0.95, 0.38);
          this.vibrate([30, 35, 60]);
          break;
        default:
          tone(440, 440, 0.06, 'sine', 0.35);
      }
    }

    /* ---------------- GENDER-AWARE TTS + HYBRID MP3 HOOK ---------------- */
    _initVoices() {
      if (!('speechSynthesis' in window)) return;
      this._loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this._loadVoices();
    }

    _loadVoices() {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length) {
          this.voices = list;
          this.voicesLoaded = true;
        }
      } catch (_) {}
    }

    _pickVoice(gender = 'M') {
      if (!this.voices.length) this._loadVoices();
      const hiVoices = this.voices.filter(v => /hi[-_]?IN/i.test(v.lang));
      const inVoices = hiVoices.length ? hiVoices : this.voices.filter(v => /en[-_]?IN/i.test(v.lang));
      const pool = inVoices.length ? inVoices : this.voices;

      const wantFemale = gender === 'F';
      const femaleRe = /(female|swara|kalpana|heera|lekha|priya|aditi|neerja|google हिन्दी|aria|samantha|zira)/i;
      const maleRe = /(male|madhur|hemant|prabhat|ravi|rishabh|david|daniel|mark)/i;

      let chosen = null;
      if (pool.length > 1) {
        chosen = pool.find(v => wantFemale ? femaleRe.test(v.name) : maleRe.test(v.name)) || null;
      }
      if (!chosen) chosen = pool[0] || null;

      // Smart Android fallback when device has only 1 hi-IN voice
      const matchedGender = chosen && (wantFemale ? femaleRe.test(chosen.name) : maleRe.test(chosen.name));
      let pitch = wantFemale ? 1.15 : 0.94;
      let rate = wantFemale ? 1.02 : 0.98;

      if (!matchedGender || pool.length <= 1) {
        pitch = wantFemale ? 1.28 : 0.86;
        rate = wantFemale ? 1.04 : 0.97;
      }

      return { voice: chosen, pitch, rate };
    }

    stopVoice() {
      this.speechToken++;
      this.voiceTimers.forEach(t => clearTimeout(t));
      this.voiceTimers = [];
      if (this.activeAudioEl) {
        try {
          this.activeAudioEl.pause();
          this.activeAudioEl.currentTime = 0;
        } catch (_) {}
        this.activeAudioEl = null;
      }
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
      this.setDucking(false);
    }

    /**
     * Speaks a single string with gender-aware TTS (or optional custom MP3 hook).
     * Protected by speechToken lock against ghost callbacks.
     */
    speak(text, opts = {}) {
      const { gender = 'M', clipId = null, rateBoost = 1, onStart = null, onEnd = null } = opts;
      this.stopVoice();
      const myToken = this.speechToken;

      if (!text || !this.settings.voiceOn) {
        if (onStart) onStart();
        const est = Math.min(2400, Math.max(650, (text || '').length * 22));
        const t = setTimeout(() => {
          if (myToken !== this.speechToken) return;
          if (onEnd) onEnd();
        }, opts.silentWait ? est : 60);
        this.voiceTimers.push(t);
        return myToken;
      }

      // Future hybrid custom MP3 hook: tries assets/audio/{clipId}.mp3 if enabled
      if (clipId && this.settings.hybridAudio) {
        const audio = new Audio(`assets/audio/${clipId}.mp3`);
        audio.volume = this.settings.voiceVol;
        this.activeAudioEl = audio;
        this.setDucking(true);
        audio.onplay = () => { if (myToken === this.speechToken && onStart) onStart(); };
        audio.onended = () => {
          if (myToken !== this.speechToken) return;
          this.activeAudioEl = null;
          this.setDucking(false);
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          if (myToken !== this.speechToken) return;
          this.activeAudioEl = null;
          this._speakTts(text, gender, rateBoost, myToken, onStart, onEnd);
        };
        audio.play().catch(() => {
          if (myToken !== this.speechToken) return;
          this.activeAudioEl = null;
          this._speakTts(text, gender, rateBoost, myToken, onStart, onEnd);
        });
        return myToken;
      }

      this._speakTts(text, gender, rateBoost, myToken, onStart, onEnd);
      return myToken;
    }

    _speakTts(text, gender, rateBoost, myToken, onStart, onEnd) {
      if (!('speechSynthesis' in window)) {
        if (onStart) onStart();
        const t = setTimeout(() => {
          if (myToken === this.speechToken && onEnd) onEnd();
        }, 900);
        this.voiceTimers.push(t);
        return;
      }

      try {
        const utter = new SpeechSynthesisUtterance(text);
        const picked = this._pickVoice(gender);
        if (picked.voice) utter.voice = picked.voice;
        utter.lang = (picked.voice && picked.voice.lang) || 'hi-IN';
        utter.pitch = picked.pitch;
        utter.rate = Math.min(1.35, Math.max(0.8, picked.rate * rateBoost));
        utter.volume = Math.max(0.05, Math.min(1, this.settings.voiceVol));

        let finished = false;
        const done = () => {
          if (finished || myToken !== this.speechToken) return;
          finished = true;
          this.setDucking(false);
          if (onEnd) onEnd();
        };

        utter.onstart = () => {
          if (myToken !== this.speechToken) return;
          this.setDucking(true);
          if (onStart) onStart();
        };
        utter.onend = done;
        utter.onerror = done;

        // Safety watchdog in case Android WebView drops onend
        const maxMs = Math.max(3500, text.length * 125 + 2500);
        const watchdog = setTimeout(done, maxMs);
        this.voiceTimers.push(watchdog);

        window.speechSynthesis.speak(utter);
      } catch (_) {
        if (myToken === this.speechToken && onEnd) onEnd();
      }
    }

    /**
     * Smooth calm sentence-by-sentence narration with callback per sentence index.
     * Works smoothly both when Voice is ON and when Voice is OFF (calm reading pace).
     */
    speakSentences(lines, opts = {}) {
      const { gender = 'M', onSentence = null, onComplete = null } = opts;
      this.stopVoice();
      const myToken = this.speechToken;
      const cleanLines = (lines || []).map(s => String(s).trim()).filter(Boolean);

      if (!cleanLines.length) {
        if (onComplete) onComplete();
        return myToken;
      }

      let idx = 0;

      const next = () => {
        if (myToken !== this.speechToken) return;
        if (idx >= cleanLines.length) {
          this.setDucking(false);
          if (onComplete) onComplete();
          return;
        }
        const currentIdx = idx;
        const line = cleanLines[currentIdx];
        idx++;

        if (onSentence) onSentence(currentIdx);

        if (!this.settings.voiceOn || !('speechSynthesis' in window)) {
          const readMs = Math.min(3600, Math.max(1500, line.length * 36));
          const t = setTimeout(next, readMs);
          this.voiceTimers.push(t);
          return;
        }

        this._speakTts(line, gender, 1, myToken, null, () => {
          if (myToken !== this.speechToken) return;
          const pause = setTimeout(next, 220);
          this.voiceTimers.push(pause);
        });
      };

      next();
      return myToken;
    }
  }

  window.AudioEngine = new AudioDirector();
})();
