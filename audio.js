'use strict';

/* ==================== SFX + COPYRIGHT-FREE SYNTH BGM ==================== */
let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;
let bgmDucked = false;

function ensureAudio() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    } catch (_e) {}
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(freq, dur, type = 'sine', vol = 0.07, delay = 0) {
  try {
    ensureAudio();
    if (!audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch (_e) {}
}

const SFX = {
  click: () => state.prefs.sfx && playTone(520, 0.05, 'triangle', 0.045),
  correct: () => {
    if (!state.prefs.sfx) return;
    playTone(660, 0.09, 'triangle', 0.08, 0);
    playTone(880, 0.14, 'triangle', 0.08, 0.07);
  },
  headshot: () => {
    if (!state.prefs.sfx) return;
    playTone(980, 0.07, 'sawtooth', 0.07, 0);
    playTone(1320, 0.16, 'triangle', 0.09, 0.05);
  },
  wrong: () => {
    if (!state.prefs.sfx) return;
    playTone(180, 0.22, 'sawtooth', 0.08, 0);
    playTone(130, 0.24, 'square', 0.05, 0.08);
  },
  buy: () => {
    if (!state.prefs.sfx) return;
    playTone(740, 0.08, 'sine', 0.07, 0);
    playTone(1040, 0.14, 'sine', 0.07, 0.07);
  },
  booyah: () => {
    if (!state.prefs.sfx) return;
    [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.09, i * 0.1));
  }
};

// Procedural tactical loop (100% copyright-free, auto-ducks during voice!)
const BGM_BASS = [110, 110, 130.8, 110, 98, 98, 123.5, 110];

function startBgm() {
  if (bgmTimer || !state.prefs.bgm) return;
  ensureAudio();
  bgmTimer = setInterval(() => {
    if (!state.prefs.bgm || !audioCtx || audioCtx.state !== 'running') return;
    const volScale = bgmDucked ? 0.22 : 1.0;
    const note = BGM_BASS[bgmStep % BGM_BASS.length];
    playTone(note, 0.22, 'triangle', 0.022 * volScale, 0);
    if (bgmStep % 2 === 0) playTone(58, 0.08, 'sine', 0.032 * volScale, 0);
    if (bgmStep % 4 === 2) playTone(880, 0.03, 'square', 0.008 * volScale, 0.08);
    bgmStep++;
  }, 310);
  syncBgmButtons();
}

function stopBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  syncBgmButtons();
}

function syncBgmButtons() {
  const on = !!state.prefs.bgm;
  ['bgmLobbyBtn', 'bgmHudBtn', 'bgmTrainBtn'].forEach((id) => {
    const b = el(id);
    if (b) b.classList.toggle('gold-on', on);
  });
  const sb = el('setBgm');
  if (sb) {
    sb.classList.toggle('on', on);
    sb.textContent = on ? 'ON' : 'OFF';
  }
}

/* ==================== SMOOTH SENTENCE-BY-SENTENCE VOICE ENGINE ==================== */
let availableVoices = [];
let sentenceSyncTimer = null;
let readQueueActive = false;
let trainAutoTimer = null;

function refreshVoices() {
  if (!('speechSynthesis' in window)) return;
  try {
    availableVoices = speechSynthesis.getVoices() || [];
  } catch (_e) {
    availableVoices = [];
  }
}
if ('speechSynthesis' in window) {
  refreshVoices();
  if (typeof speechSynthesis.onvoiceschanged !== 'undefined') {
    speechSynthesis.onvoiceschanged = refreshVoices;
  }
}

function pickVoice(targetLang) {
  if (!availableVoices.length) refreshVoices();
  const lower = targetLang.toLowerCase();
  const prefix = lower.split('-')[0];
  return availableVoices.find((v) => v.lang && v.lang.toLowerCase() === lower)
    || availableVoices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix))
    || availableVoices[0] || null;
}

function clearSentenceSync() {
  if (sentenceSyncTimer) {
    clearTimeout(sentenceSyncTimer);
    sentenceSyncTimer = null;
  }
  if (trainAutoTimer) {
    clearTimeout(trainAutoTimer);
    trainAutoTimer = null;
  }
}

function stopSpeech() {
  readQueueActive = false;
  bgmDucked = false;
  clearSentenceSync();
  document.querySelectorAll('.speaking-pulse').forEach((n) => n.classList.remove('speaking-pulse'));
  const rBtn = el('readAllBtn');
  if (rBtn) rBtn.textContent = '▶ Read All';
  if ('speechSynthesis' in window) {
    try { speechSynthesis.cancel(); } catch (_e) {}
  }
}

// Splits text into calm, readable sentence lines (no distracting fast word flashes!)
function splitIntoSentences(text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^।.!?]+[।.!?]*/g) || [cleaned];
  return raw.map((s) => s.trim()).filter(Boolean);
}

function buildDramaSpans(container, text) {
  const lines = splitIntoSentences(text);
  const frag = document.createDocumentFragment();
  const spans = [];

  lines.forEach((line) => {
    const s = document.createElement('span');
    s.className = 'drama-line';
    s.textContent = line;
    frag.appendChild(s);
    spans.push(s);
  });
  container.replaceChildren(frag);
  return { spans, lines };
}

function highlightLineIndex(spans, activeIdx) {
  spans.forEach((sp, i) => {
    sp.classList.remove('active', 'spoken');
    if (i < activeIdx) sp.classList.add('spoken');
    else if (i === activeIdx) sp.classList.add('active');
  });
}

function speakDrama(text, stageEl, btnEl = null, onDone = null) {
  stopSpeech();
  const { spans, lines } = buildDramaSpans(stageEl, text);
  if (!spans.length) return;

  const rate = Math.min(1.25, Math.max(0.8, Number(state.prefs.voiceRate) || 1));

  // Calm sentence-by-sentence playback so eyes stay relaxed while listening
  function playLine(idx) {
    if (idx >= spans.length) {
      bgmDucked = false;
      highlightLineIndex(spans, spans.length);
      if (btnEl) btnEl.classList.remove('speaking-pulse');
      if (typeof onDone === 'function') onDone();
      return;
    }

    highlightLineIndex(spans, idx);
    const lineText = lines[idx];

    if (!state.prefs.voiceOn || !('speechSynthesis' in window)) {
      const readMs = Math.max(1600, Math.min(4800, (lineText.length * 75) / rate));
      sentenceSyncTimer = setTimeout(() => playLine(idx + 1), readMs);
      return;
    }

    try {
      bgmDucked = true;
      const utter = new SpeechSynthesisUtterance(lineText);
      const langCode = state.prefs.voiceLang || 'hi-IN';
      utter.lang = langCode;
      utter.rate = rate;
      const chosen = pickVoice(langCode);
      if (chosen) utter.voice = chosen;
      if (btnEl) btnEl.classList.add('speaking-pulse');

      utter.onend = () => {
        sentenceSyncTimer = setTimeout(() => playLine(idx + 1), 180);
      };

      utter.onerror = () => {
        const readMs = Math.max(1400, (lineText.length * 65) / rate);
        sentenceSyncTimer = setTimeout(() => playLine(idx + 1), readMs);
      };

      speechSynthesis.speak(utter);
    } catch (_e) {
      const readMs = Math.max(1400, (lineText.length * 65) / rate);
      sentenceSyncTimer = setTimeout(() => playLine(idx + 1), readMs);
    }
  }

  playLine(0);
}

function speakCallout(text) {
  if (!state.prefs.voiceCallout || !state.prefs.voiceOn || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.prefs.voiceLang || 'hi-IN';
    u.rate = 1.05;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (_e) {}
}

function speakPlain(text, btnEl = null, onDone = null) {
  if (!state.prefs.voiceOn || !('speechSynthesis' in window)) return;
  stopSpeech();
  try {
    bgmDucked = true;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.prefs.voiceLang || 'hi-IN';
    u.rate = Number(state.prefs.voiceRate) || 1;
    const v = pickVoice(u.lang);
    if (v) u.voice = v;
    if (btnEl) btnEl.classList.add('speaking-pulse');
    u.onend = () => {
      bgmDucked = false;
      if (btnEl) btnEl.classList.remove('speaking-pulse');
      if (typeof onDone === 'function') onDone();
    };
    u.onerror = () => {
      bgmDucked = false;
      if (btnEl) btnEl.classList.remove('speaking-pulse');
    };
    speechSynthesis.speak(u);
  } catch (_e) {
    bgmDucked = false;
  }
}
