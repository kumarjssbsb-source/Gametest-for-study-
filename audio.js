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

function playClapBurst() {
  if (!state.prefs.sfx) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    [0, 0.14, 0.28, 0.42].forEach((offset) => {
      const dur = 0.07;
      const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.35));
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 1400;
      const gain = audioCtx.createGain(); gain.gain.value = 0.12;
      src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      src.start(audioCtx.currentTime + offset);
    });
  } catch (_e) {}
}

const SFX = {
  click: () => state.prefs.sfx && playTone(520, 0.05, 'triangle', 0.045),
  ready: () => { if (!state.prefs.sfx) return; playTone(160, 0.28, 'sawtooth', 0.09, 0); playTone(80, 0.34, 'sine', 0.12, 0.04); },
  set: () => { if (!state.prefs.sfx) return; playTone(520, 0.09, 'square', 0.06, 0); playTone(680, 0.14, 'triangle', 0.08, 0.09); },
  go: () => { if (!state.prefs.sfx) return; playTone(220, 0.14, 'sawtooth', 0.1, 0); playTone(440, 0.2, 'triangle', 0.11, 0.04); playTone(880, 0.32, 'triangle', 0.1, 0.08); },
  clap: () => playClapBurst(),
  correct: () => { if (!state.prefs.sfx) return; playTone(660, 0.09, 'triangle', 0.08, 0); playTone(880, 0.14, 'triangle', 0.08, 0.07); },
  headshot: () => { if (!state.prefs.sfx) return; playTone(980, 0.07, 'sawtooth', 0.07, 0); playTone(1320, 0.16, 'triangle', 0.09, 0.05); },
  wrong: () => { if (!state.prefs.sfx) return; playTone(180, 0.22, 'sawtooth', 0.08, 0); playTone(130, 0.24, 'square', 0.05, 0.08); },
  buy: () => { if (!state.prefs.sfx) return; playTone(740, 0.08, 'sine', 0.07, 0); playTone(1040, 0.14, 'sine', 0.07, 0.07); },
  booyah: () => { if (!state.prefs.sfx) return; [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.09, i * 0.1)); }
};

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
function stopBgm() { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } syncBgmButtons(); }
function syncBgmButtons() {
  const on = !!state.prefs.bgm;
  ['bgmLobbyBtn', 'bgmHudBtn', 'bgmTrainBtn'].forEach((id) => { const b = el(id); if (b) b.classList.toggle('gold-on', on); });
  const sb = el('setBgm'); if (sb) { sb.classList.toggle('on', on); sb.textContent = on ? 'ON' : 'OFF'; }
}

/* ==================== GENDER-AWARE SMOOTH VOICE ENGINE ==================== */
let availableVoices = [];
let sentenceSyncTimer = null;
let readQueueActive = false;
let trainAutoTimer = null;

function refreshVoices() {
  if (!('speechSynthesis' in window)) return;
  try { availableVoices = speechSynthesis.getVoices() || []; } catch (_e) { availableVoices = []; }
}
if ('speechSynthesis' in window) {
  refreshVoices();
  if (typeof speechSynthesis.onvoiceschanged !== 'undefined') speechSynthesis.onvoiceschanged = refreshVoices;
}

const FEMALE_HINTS = /female|woman|girl|lekha|kalpana|priya|aditi|heera|neerja|swara|zira|samantha/i;
const MALE_HINTS = /male|man|boy|rishi|prabhat|madhav|david|alex|daniel|ravi/i;

function pickVoiceByGender(targetLang, gender) {
  if (!availableVoices.length) refreshVoices();
  const lower = (targetLang || 'hi-IN').toLowerCase();
  const prefix = lower.split('-')[0];
  const langMatches = availableVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
  const pool = langMatches.length ? langMatches : availableVoices;
  if (!pool.length) return { voice: null, matchedGender: false };

  const rx = gender === 'female' ? FEMALE_HINTS : MALE_HINTS;
  const gMatch = pool.find((v) => rx.test(v.name || ''));
  if (gMatch) return { voice: gMatch, matchedGender: true };
  return { voice: pool[0], matchedGender: false };
}

function applyVoiceProps(utter, gender, rateOverride = null) {
  const langCode = state.prefs.voiceLang || 'hi-IN';
  utter.lang = langCode;
  const baseRate = rateOverride !== null ? rateOverride : (Number(state.prefs.voiceRate) || 1);
  const { voice, matchedGender } = pickVoiceByGender(langCode, gender);
  if (voice) utter.voice = voice;

  if (!matchedGender) {
    // Clear pitch difference when Android only provides 1 Hindi voice
    utter.pitch = gender === 'female' ? 1.28 : 0.86;
    utter.rate = gender === 'female' ? Math.min(1.25, baseRate * 1.03) : Math.max(0.78, baseRate * 0.96);
  } else {
    utter.pitch = gender === 'female' ? 1.04 : 0.96;
    utter.rate = baseRate;
  }
}

function clearSentenceSync() {
  if (sentenceSyncTimer) { clearTimeout(sentenceSyncTimer); sentenceSyncTimer = null; }
  if (trainAutoTimer) { clearTimeout(trainAutoTimer); trainAutoTimer = null; }
}

function stopSpeech() {
  readQueueActive = false;
  bgmDucked = false;
  clearSentenceSync();
  document.querySelectorAll('.speaking-pulse').forEach((n) => n.classList.remove('speaking-pulse'));
  const rBtn = el('readAllBtn');
  if (rBtn) rBtn.textContent = '▶ Read All';
  if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (_e) {} }
}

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

function speakDrama(text, stageEl, btnEl = null, onDone = null, gender = 'male') {
  stopSpeech();
  const { spans, lines } = buildDramaSpans(stageEl, text);
  if (!spans.length) return;
  const rate = Math.min(1.25, Math.max(0.8, Number(state.prefs.voiceRate) || 1));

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
      sentenceSyncTimer = setTimeout(() => playLine(idx + 1), Math.max(1600, Math.min(4800, (lineText.length * 75) / rate)));
      return;
    }
    try {
      bgmDucked = true;
      const utter = new SpeechSynthesisUtterance(lineText);
      applyVoiceProps(utter, gender, rate);
      if (btnEl) btnEl.classList.add('speaking-pulse');
      utter.onend = () => { sentenceSyncTimer = setTimeout(() => playLine(idx + 1), 180); };
      utter.onerror = () => { sentenceSyncTimer = setTimeout(() => playLine(idx + 1), Math.max(1400, (lineText.length * 65) / rate)); };
      speechSynthesis.speak(utter);
    } catch (_e) {
      sentenceSyncTimer = setTimeout(() => playLine(idx + 1), Math.max(1400, (lineText.length * 65) / rate));
    }
  }
  playLine(0);
}

function speakCallout(text, gender = 'male', onDone = null) {
  if (!state.prefs.voiceCallout || !state.prefs.voiceOn || !('speechSynthesis' in window)) {
    if (typeof onDone === 'function') onDone();
    return;
  }
  try {
    const u = new SpeechSynthesisUtterance(text);
    applyVoiceProps(u, gender, 1.02);
    if (onDone) u.onend = onDone;
    speechSynthesis.speak(u);
  } catch (_e) { if (typeof onDone === 'function') onDone(); }
}

function speakPlain(text, btnEl = null, onDone = null, gender = 'male') {
  if (!state.prefs.voiceOn || !('speechSynthesis' in window)) {
    if (typeof onDone === 'function') onDone();
    return;
  }
  stopSpeech();
  try {
    bgmDucked = true;
    const u = new SpeechSynthesisUtterance(text);
    applyVoiceProps(u, gender);
    if (btnEl) btnEl.classList.add('speaking-pulse');
    u.onend = () => {
      bgmDucked = false;
      if (btnEl) btnEl.classList.remove('speaking-pulse');
      if (typeof onDone === 'function') onDone();
    };
    u.onerror = () => {
      bgmDucked = false;
      if (btnEl) btnEl.classList.remove('speaking-pulse');
      if (typeof onDone === 'function') onDone();
    };
    speechSynthesis.speak(u);
  } catch (_e) { bgmDucked = false; }
}
