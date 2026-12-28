'use strict';

const defaultPrefs = {
  mode:'br', era:'all', diff:'pro', lang:'hi', voiceLang:'hi-IN',
  sfx:true, bgm:true, voiceOn:true, autoNote:true, voiceCallout:true,
  showStory:true, voiceRate:1.0, trainAuto:true, liteGfx:false, charId:'aarav'
};
const defaultStats = { xp:0, matches:0, wins:0, kills:0, trained:0, bestStreak:0, bookmarks:[], mistakes:[] };
let state = { prefs:structuredClone(defaultPrefs), stats:structuredClone(defaultStats) };

function loadStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('itihas_arena_v1');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      state.prefs = { ...defaultPrefs, ...(parsed.prefs || {}) };
      state.stats = { ...defaultStats, ...(parsed.stats || {}) };
      if (!Array.isArray(state.stats.bookmarks)) state.stats.bookmarks = [];
      if (!Array.isArray(state.stats.mistakes)) state.stats.mistakes = [];
    }
  } catch (_e) {}
}
function saveStorage() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_e) {} }

const el = (id) => document.getElementById(id);
let toastTimer = null;
function showToast(msg) {
  const t = el('toast'); t.textContent = msg; t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function getRankName(xp) {
  let rank = RANKS[0].name;
  for (const r of RANKS) if (xp >= r.min) rank = r.name;
  return rank;
}
function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
function debounce(fn, delay = 300) {
  let timer = null;
  return (...args) => { if (timer) clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}
function buildDeck(era) {
  const pool = HISTORY_DATA.filter((item) => era === 'all' || item.era === era || item.tags.includes(era));
  return shuffle(pool.length ? pool : HISTORY_DATA);
}

function renderCharAvatar(boxEl, char) {
  boxEl.className = `char-thumb-box ${char.motion || ''}`;
  boxEl.style.borderColor = char.color || '#f59e0b';
  boxEl.replaceChildren();
  const img = document.createElement('img');
  img.src = char.img; img.alt = char.name;
  img.onerror = () => {
    boxEl.replaceChildren();
    const fb = document.createElement('span'); fb.className = 'char-fallback'; fb.style.color = char.color || '#f8fafc';
    fb.textContent = char.name.charAt(0).toUpperCase(); boxEl.appendChild(fb);
  };
  boxEl.appendChild(img);
}

function getActiveChar() {
  const c = getCharacterById(state.prefs.charId);
  return getUnlockProgress(c, state.stats).unlocked ? c : CHARACTERS[0];
}

/* ==================== CHARACTER MODAL ==================== */
function renderCharsModal() {
  const grid = el('charGrid');
  const frag = document.createDocumentFragment();
  const activeId = getActiveChar().id;
  CHARACTERS.forEach((char) => {
    const prog = getUnlockProgress(char, state.stats);
    const isEq = char.id === activeId;
    const card = document.createElement('div');
    card.className = `char-card${isEq ? ' equipped' : ''}${!prog.unlocked ? ' locked' : ''}`;
    const top = document.createElement('div'); top.className = 'char-card-top';
    const thumb = document.createElement('div'); renderCharAvatar(thumb, char);
    const meta = document.createElement('div'); meta.className = 'char-card-meta';
    const name = document.createElement('div'); name.className = 'char-name';
    name.textContent = `${char.name} (${char.gender === 'female' ? 'F' : 'M'})`;
    const role = document.createElement('div'); role.className = 'char-role'; role.style.color = char.color;
    role.textContent = `${char.title} • ${char.specialty}`;
    meta.append(name, role); top.append(thumb, meta);
    const skill = document.createElement('div'); skill.className = 'char-skill'; skill.textContent = char.skillText;
    const btn = document.createElement('button'); btn.type = 'button';
    btn.className = `tactical-btn btn-sm ${isEq ? 'btn-gold' : (prog.unlocked ? 'btn-cyan' : 'btn-ghost')}`;
    if (!prog.unlocked) { btn.disabled = true; btn.textContent = `Locked (${prog.current}/${prog.target} ${char.unlockLabel.split(' ').slice(1).join(' ')})`; }
    else if (isEq) { btn.disabled = true; btn.textContent = '✓ Equipped'; }
    else { btn.dataset.action = 'equip-char'; btn.dataset.id = char.id; btn.textContent = 'Equip'; }
    card.append(top, skill, btn); frag.appendChild(card);
  });
  grid.replaceChildren(frag);
}

/* ==================== CINEMATIC MISSION INTRO -> STORY -> READY/SET/GO ==================== */
let introPhase = 'brief'; // 'brief' | 'story'
let currentIntroData = null;

function openMissionIntro() {
  SFX.click(); ensureAudio(); startBgm(); stopSpeech();
  currentIntroData = MISSION_INTROS[state.prefs.era] || MISSION_INTROS.all;
  introPhase = 'brief';
  hideAllOverlays();
  el('lobbyScreen').classList.add('hidden');
  el('battleScreen').classList.add('hidden');
  el('trainScreen').classList.add('hidden');
  el('introScreen').classList.remove('hidden');
  playIntroPhase();
}

function playIntroPhase() {
  const isHi = state.prefs.lang === 'hi';
  el('introTitle').textContent = isHi ? currentIntroData.titleHi : currentIntroData.titleEn;
  el('introPurposeText').textContent = isHi ? currentIntroData.purposeHi : currentIntroData.purposeEn;

  if (introPhase === 'brief') {
    el('introPhaseBadge').textContent = 'MISSION BRIEFING';
    el('introNextBtn').textContent = 'कहानी सुनें ▸';
    const text = isHi ? currentIntroData.introHi : currentIntroData.introEn;
    speakDrama(text, el('introDramaStage'), el('introReplayBtn'), null, 'male');
  } else {
    el('introPhaseBadge').textContent = 'STORY SUMMARY';
    el('introNextBtn').textContent = '🚀 LAUNCH MISSION';
    const text = isHi ? currentIntroData.storyHi : currentIntroData.storyEn;
    speakDrama(text, el('introDramaStage'), el('introReplayBtn'), null, 'male');
  }
}

function advanceIntroPhase() {
  SFX.click();
  if (introPhase === 'brief') {
    introPhase = 'story';
    playIntroPhase();
  } else {
    stopSpeech();
    el('introScreen').classList.add('hidden');
    runReadySetGo(() => beginBattleCore());
  }
}

function runReadySetGo(onDone) {
  stopSpeech();
  const ov = el('launchOverlay');
  const word = el('launchWord');
  const line = el('launchLine');
  ov.classList.remove('hidden');

  const steps = [
    { w: 'READY', l: state.prefs.lang === 'hi' ? 'मिशन लॉक हो चुका है...' : 'Mission Locked...', color: '#f59e0b', sfx: SFX.ready, v: 'Ready!' },
    { w: 'SET', l: state.prefs.lang === 'hi' ? 'दिमाग़ तेज़ करो, हथियार तैयार हैं!' : 'Sharpen your mind, gear ready!', color: '#06b6d4', sfx: SFX.set, v: 'Set!' },
    { w: 'GO!', l: state.prefs.lang === 'hi' ? 'चलो, मैदान में उतरो!' : 'Deploy into the Arena!', color: '#10b981', sfx: SFX.go, v: 'Go!' }
  ];

  let i = 0;
  function showStep() {
    if (i >= steps.length) {
      ov.classList.add('hidden');
      onDone();
      return;
    }
    const st = steps[i++];
    word.textContent = st.w;
    word.style.color = st.color;
    line.textContent = st.l;
    word.classList.remove('launch-pop'); void word.offsetWidth; word.classList.add('launch-pop');
    st.sfx();
    speakCallout(st.v, 'male');
    setTimeout(showStep, 980);
  }
  showStep();
}

/* ==================== BR & CS BATTLE ENGINE ==================== */
let match = null, timerId = null, timerDeadline = 0, timerTotalMs = 12000;
let currentQ = null, currentOpts = [], currentHostChar = CHARACTERS[0];
let matchPaused = false, pendingAction = null, vaultFilter = 'all';

function startMatch() {
  if (state.prefs.showStory) {
    openMissionIntro();
  } else {
    SFX.click(); ensureAudio(); startBgm();
    hideAllOverlays();
    el('lobbyScreen').classList.add('hidden');
    runReadySetGo(() => beginBattleCore());
  }
}

function beginBattleCore() {
  const ch = getActiveChar();
  const isBR = state.prefs.mode !== 'cs';
  match = {
    mode: isBR ? 'br' : 'cs',
    charId: ch.id, charName: ch.name,
    reviveLeft: ch.id === 'maharathi' ? 1 : 0,
    hp: 100, ep: isBR ? (40 + (ch.id === 'kala' ? 30 : 0)) : 0, coins: isBR ? 0 : 250,
    kills: 0, streak: 0, bestStreak: 0, answered: 0, correct: 0, alive: 20, zoneIdx: 0,
    hint5050: (isBR ? 2 : 1) + (ch.id === 'kavya' ? 1 : 0),
    medkits: isBR ? 1 : 0, vestActive: false, chronoBonus: ch.id === 'sutra' ? 4 : 0,
    round: 1, youRounds: 0, botRounds: 0, youSquad: 4, botSquad: 4,
    used5050ThisQ: false, usedClueThisQ: false, answeredThisQ: false,
    deck: buildDeck(state.prefs.era), deckIdx: 0, hostIdx: 0
  };

  hideAllOverlays();
  el('lobbyScreen').classList.add('hidden');
  el('introScreen').classList.add('hidden');
  el('trainScreen').classList.add('hidden');
  el('battleScreen').classList.remove('hidden');
  el('battleCharName').textContent = ch.name.toUpperCase();
  nextTurn();
}

function nextTurn() {
  stopTimer(); stopSpeech();
  matchPaused = false;
  match.used5050ThisQ = false; match.usedClueThisQ = false; match.answeredThisQ = false;
  pendingAction = null;

  if (!match.deck.length || match.deckIdx >= match.deck.length) {
    match.deck = buildDeck(state.prefs.era); match.deckIdx = 0;
  }
  currentQ = match.deck[match.deckIdx++];
  // Rotate character who asks each question (Male/Female voice automatically switches!)
  currentHostChar = CHARACTERS[match.hostIdx % CHARACTERS.length];
  match.hostIdx++;

  const rawOpts = state.prefs.lang === 'hi' ? currentQ.optsHi : currentQ.optsEn;
  currentOpts = shuffle(rawOpts.map((label, idx) => ({ label, isCorrect: idx === currentQ.ans })));

  renderBattleHUD();
  renderQuestion();

  if (match.charId === 'itihas' && match.answered === 0) {
    match.usedClueThisQ = true;
    el('clueBanner').textContent = `Itihas Skill: ${state.prefs.lang === 'hi' ? currentQ.hintHi : currentQ.hintEn}`;
    el('clueBanner').classList.remove('hidden');
    el('btnClue').disabled = true;
  }

  // Character asks the question in their own gender voice!
  const qText = state.prefs.lang === 'hi' ? currentQ.qHi : currentQ.qEn;
  speakPlain(qText, el('speakQBtn'), null, currentHostChar.gender);

  startTimer((DIFF_TIMES[state.prefs.diff] || 12) + match.chronoBonus);
}

function startTimer(seconds) {
  stopTimer();
  timerTotalMs = seconds * 1000;
  timerDeadline = Date.now() + timerTotalMs;
  updateTimerUI();
  timerId = setInterval(() => {
    if (matchPaused) return;
    const left = timerDeadline - Date.now();
    if (left <= 0) {
      stopTimer(); el('timerText').textContent = '0s'; el('timerFill').style.transform = 'scaleX(0)';
      resolveAnswer(null); return;
    }
    updateTimerUI();
  }, 100);
}
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
function updateTimerUI() {
  const leftMs = Math.max(0, timerDeadline - Date.now());
  el('timerText').textContent = `${Math.ceil(leftMs / 1000)}s`;
  el('timerFill').style.transform = `scaleX(${Math.max(0, Math.min(1, leftMs / timerTotalMs)).toFixed(3)})`;
}

function renderBattleHUD() {
  const isBR = match.mode === 'br';
  el('modeBadge').textContent = isBR ? 'BR' : `CS R${match.round}`;
  el('modeBadge').className = `hud-pill ${isBR ? 'br' : 'cs'}`;
  el('hpBar').style.transform = `scaleX(${Math.max(0, match.hp / 100).toFixed(2)})`;
  el('epBar').style.transform = `scaleX(${Math.max(0, Math.min(1, match.ep / 100)).toFixed(2)})`;
  el('hpText').textContent = String(match.hp);
  el('coinBadge').textContent = `💰 ${match.coins}`;
  el('streakBadge').textContent = `x${match.streak}`;
  el('voiceHudBtn').classList.toggle('active', !!state.prefs.voiceOn);

  if (isBR) {
    el('primaryScoreBadge').textContent = `ALIVE: ${match.alive}`;
    el('zoneBadge').textContent = ZONES_BR[Math.min(match.zoneIdx, ZONES_BR.length - 1)];
    el('fieldFooterText').textContent = `KILLS: ${match.kills}`;
    el('enemyLabel').textContent = 'RIVAL';
    el('zoneRing').setAttribute('r', String(Math.max(36, 74 - match.zoneIdx * 12)));
    renderPips('leftPips', Math.min(4, Math.ceil(match.hp / 25)), 'ally-on');
    renderPips('rightPips', Math.min(4, Math.ceil(match.alive / 5)), 'bot-on');
  } else {
    el('primaryScoreBadge').textContent = `${match.youRounds} - ${match.botRounds}`;
    el('zoneBadge').textContent = match.vestActive ? 'VEST ACTIVE' : `CS Round ${match.round}`;
    el('fieldFooterText').textContent = `KILLS: ${match.kills}`;
    el('enemyLabel').textContent = 'BOT SQUAD';
    el('zoneRing').setAttribute('r', '66');
    renderPips('leftPips', match.youSquad, 'ally-on');
    renderPips('rightPips', match.botSquad, 'bot-on');
  }
  el('btn5050').textContent = `50-50 (${match.hint5050})`;
  el('btn5050').disabled = match.hint5050 <= 0 || match.used5050ThisQ;
  el('btnMed').textContent = `Med (${match.medkits})`;
  el('btnMed').disabled = match.medkits <= 0 || match.hp >= 100;
  el('btnClue').disabled = match.usedClueThisQ;
}

function renderPips(id, count, cls) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 4; i++) { const s = document.createElement('span'); s.className = 'pip' + (i < count ? ` ${cls}` : ''); frag.appendChild(s); }
  el(id).replaceChildren(frag);
}

function renderQuestion() {
  el('qMetaText').textContent = `Q${match.answered + 1} • ${currentQ.topic}`;
  el('questionText').textContent = state.prefs.lang === 'hi' ? currentQ.qHi : currentQ.qEn;
  el('clueBanner').classList.add('hidden');
  renderCharAvatar(el('qHostThumb'), currentHostChar);
  el('qHostName').textContent = `${currentHostChar.name} (${currentHostChar.gender === 'female' ? 'F' : 'M'}) poochh ${currentHostChar.gender === 'female' ? 'rahi' : 'raha'} hai:`;

  const frag = document.createDocumentFragment();
  const keys = ['A', 'B', 'C', 'D'];
  currentOpts.forEach((opt, idx) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt-btn';
    b.dataset.action = 'answer'; b.dataset.idx = String(idx);
    const k = document.createElement('span'); k.className = 'opt-key'; k.textContent = keys[idx];
    const t = document.createElement('span'); t.textContent = opt.label;
    b.append(k, t); frag.appendChild(b);
  });
  el('optsGrid').replaceChildren(frag);
}

function triggerFX(label, color, isHitSuccess) {
  const line = el('shotLine'), flash = el('muzzleFlash'), burst = el('impactBurst');
  line.setAttribute('stroke', color); line.setAttribute('opacity', '1'); flash.setAttribute('opacity', '1');
  burst.setAttribute('stroke', color); burst.setAttribute('opacity', '1');
  setTimeout(() => { line.setAttribute('opacity', '0'); flash.setAttribute('opacity', '0'); burst.setAttribute('opacity', '0'); }, 220);
  const p = el('playerGroup'), en = el('enemyGroup');
  p.classList.remove('player-recoil'); void p.offsetWidth; p.classList.add('player-recoil');
  if (isHitSuccess) { en.classList.remove('enemy-hit'); void en.offsetWidth; en.classList.add('enemy-hit'); }
  else { const fp = el('fieldPanel'); fp.classList.remove('hit-shake'); void fp.offsetWidth; fp.classList.add('hit-shake'); }
  const d = el('floatDmg'); d.textContent = label; d.style.color = color; d.classList.remove('show'); void d.offsetWidth; d.classList.add('show');
}

function resolveAnswer(selectedIdx) {
  if (!match || match.answeredThisQ) return;
  match.answeredThisQ = true; stopTimer(); matchPaused = true;

  const ratio = Math.max(0, timerDeadline - Date.now()) / timerTotalMs;
  const buttons = [...el('optsGrid').querySelectorAll('.opt-btn')];
  let correctOptLabel = '', isCorrect = false;
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (currentOpts[idx].isCorrect) { btn.classList.add('correct'); correctOptLabel = currentOpts[idx].label; if (selectedIdx === idx) isCorrect = true; }
    else if (selectedIdx === idx) btn.classList.add('wrong');
  });

  match.answered++;
  let verdictText = '', verdictClass = 'ok', reactionLine = '';

  if (isCorrect) {
    match.correct++; match.streak++;
    if (match.streak > match.bestStreak) match.bestStreak = match.streak;
    const isHeadshot = ratio >= 0.5;
    state.stats.mistakes = state.stats.mistakes.filter((id) => id !== currentQ.id);
    if (match.charId === 'tark' && match.streak % 3 === 0) { match.hp = Math.min(100, match.hp + 25); showToast('Tark Skill: +25 HP!'); }
    const coinMult = (match.charId === 'aarav' ? 1.1 : 1) * (match.charId === 'niti' && isHeadshot ? 2 : 1);

    if (match.mode === 'br') {
      const kGain = isHeadshot ? 2 : 1;
      match.kills += kGain; match.coins += Math.round((isHeadshot ? 60 : 35) * coinMult);
      match.alive = Math.max(1, match.alive - kGain - (Math.random() < 0.65 ? 1 : 0));
      match.zoneIdx = Math.min(3, Math.floor((20 - match.alive) / 5));
      if (match.alive <= 1) pendingAction = () => finishMatch(true);
    } else {
      match.kills++; match.botSquad = Math.max(0, match.botSquad - 1);
      match.coins += Math.round((isHeadshot ? 120 : 80) * coinMult);
      if (match.botSquad <= 0) { match.youRounds++; match.coins += 150; pendingAction = match.youRounds >= 4 ? () => finishMatch(true) : () => openShop('Round Won! +150 Coins'); }
    }
    SFX.clap();
    verdictText = isHeadshot ? 'HEADSHOT! FAST HIT' : 'ELIMINATED!';
    verdictClass = isHeadshot ? 'gold' : 'ok';
    reactionLine = currentHostChar.praiseHi;
    triggerFX(isHeadshot ? 'HEADSHOT!' : '+1 KILL', isHeadshot ? '#f59e0b' : '#10b981', true);
  } else {
    match.streak = 0; SFX.wrong();
    if (!state.stats.mistakes.includes(currentQ.id)) state.stats.mistakes.push(currentQ.id);
    reactionLine = currentHostChar.missHi;

    if (match.mode === 'br') {
      let dmg = selectedIdx === null ? 30 : 35;
      if (match.charId === 'veer') dmg = Math.min(dmg, 20);
      if (match.ep >= 25) { match.ep -= 25; dmg = Math.min(dmg, 12); }
      match.hp = Math.max(0, match.hp - dmg);
      if (match.hp <= 0 && match.reviveLeft > 0) { match.reviveLeft--; match.hp = 15; verdictText = 'MAHARATHI REVIVE!'; verdictClass = 'gold'; triggerFX('REVIVED!', '#eab308', true); }
      else { verdictText = `MISSED! -${dmg} HP`; verdictClass = 'bad'; triggerFX(`-${dmg} HP`, '#ef4444', false); if (match.hp <= 0) pendingAction = () => finishMatch(false); }
    } else if (match.vestActive) { match.vestActive = false; verdictText = 'VEST BLOCKED!'; verdictClass = 'gold'; triggerFX('BLOCKED!', '#06b6d4', true); }
    else {
      match.youSquad = Math.max(0, match.youSquad - 1); match.hp = Math.max(0, match.hp - 25);
      verdictText = 'KNOCKED! -25 HP'; verdictClass = 'bad'; triggerFX('KNOCKED!', '#ef4444', false);
      if (match.youSquad <= 0 || match.hp <= 0) { match.botRounds++; match.coins += 90; pendingAction = match.botRounds >= 4 ? () => finishMatch(false) : () => openShop('Round Lost • +90 Coins'); }
    }
  }

  saveStorage(); renderBattleHUD();

  setTimeout(() => {
    if (!match) return;
    el('intelVerdict').textContent = verdictText;
    el('intelVerdict').className = `intel-verdict ${verdictClass}`;
    renderCharAvatar(el('intelHostThumb'), currentHostChar);
    el('intelHostName').textContent = `${currentHostChar.name}:`;
    el('intelReactionText').textContent = reactionLine;
    el('clapBadge').classList.toggle('hidden', !isCorrect);
    el('intelCorrectAns').textContent = `Sahi Jawab: ${correctOptLabel}`;
    const noteStr = state.prefs.lang === 'hi' ? currentQ.noteHi : currentQ.noteEn;
    el('bookmarkIntelBtn').textContent = state.stats.bookmarks.includes(currentQ.id) ? '★ Saved' : '☆ Save Note';
    el('nextStepBtn').textContent = pendingAction ? 'CONTINUE ▸' : 'NEXT ▸';
    el('intelOverlay').classList.remove('hidden');

    if (state.prefs.autoNote) {
      speakDrama(`${reactionLine} ${noteStr}`, el('intelDramaStage'), el('speakNoteBtn'), null, currentHostChar.gender);
    } else {
      buildDramaSpans(el('intelDramaStage'), noteStr).spans.forEach((s) => s.classList.add('spoken'));
      speakCallout(reactionLine, currentHostChar.gender);
    }
  }, 360);
}

function openShop(msg) {
  el('intelOverlay').classList.add('hidden');
  el('shopBanner').textContent = `${msg} | Score: YOU ${match.youRounds} - ${match.botRounds} BOT`;
  el('shopCoins').textContent = `💰 ${match.coins}`;
  const frag = document.createDocumentFragment();
  CS_SHOP_ITEMS.forEach((item) => {
    const card = document.createElement('div'); card.className = 'shop-card';
    const t = document.createElement('div'); t.style.fontWeight = '800'; t.textContent = item.name;
    const d = document.createElement('div'); d.style.fontSize = '12px'; d.style.color = '#93a2ba'; d.textContent = item.desc;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tactical-btn btn-cyan btn-sm';
    b.dataset.action = 'buy-item'; b.dataset.item = item.id;
    const owned = (item.id === 'vest' && match.vestActive) || (item.id === 'medkit' && match.hp >= 100);
    b.textContent = owned ? 'Ready' : `Buy ${item.cost} 💰`; b.disabled = owned || match.coins < item.cost;
    card.append(t, d, b); frag.appendChild(card);
  });
  el('shopGrid').replaceChildren(frag);
  el('shopOverlay').classList.remove('hidden');
}

function buyShopItem(id) {
  const item = CS_SHOP_ITEMS.find((i) => i.id === id);
  if (!item || match.coins < item.cost) return;
  match.coins -= item.cost;
  if (id === 'vest') match.vestActive = true;
  if (id === 'medkit') match.hp = Math.min(100, match.hp + 60);
  if (id === 'scope') match.hint5050 += 1;
  if (id === 'chrono') match.chronoBonus += 5;
  SFX.buy(); openShop('Equipped ' + item.name + '!');
}

function finishMatch(didWin) {
  stopTimer(); stopSpeech();
  el('intelOverlay').classList.add('hidden'); el('shopOverlay').classList.add('hidden');
  const acc = match.answered ? Math.round((match.correct / match.answered) * 100) : 0;
  let xpGain = (didWin ? 140 : 45) + (match.kills * 18) + (match.bestStreak * 10);
  if (match.charId === 'maharathi') xpGain = Math.round(xpGain * 1.15);
  state.stats.matches++; if (didWin) state.stats.wins++;
  state.stats.kills += match.kills;
  if (match.bestStreak > state.stats.bestStreak) state.stats.bestStreak = match.bestStreak;
  state.stats.xp += xpGain; saveStorage();

  if (didWin) { SFX.booyah(); speakCallout(state.prefs.voiceLang === 'hi-IN' ? 'बूयाह! शानदार जीत!' : 'Booyah! Victory!', getActiveChar().gender); }
  el('resultTitle').textContent = didWin ? (match.mode === 'br' ? 'BOOYAH! #1 VICTORY' : 'CS VICTORY!') : (match.mode === 'br' ? `ELIMINATED (#${match.alive})` : 'CS DEFEAT');
  el('resultTitle').style.color = didWin ? '#f59e0b' : '#ef4444';
  el('resultXpBadge').textContent = `+${xpGain} XP`;
  el('resultSubtitle').textContent = match.mode === 'br' ? `Battle Royale • ${match.correct}/${match.answered} Sahi` : `Clash Squad: YOU ${match.youRounds} - ${match.botRounds} BOT`;
  el('resScore').textContent = match.mode === 'br' ? String(match.kills) : `${match.youRounds}-${match.botRounds}`;
  el('resScoreLbl').textContent = match.mode === 'br' ? 'Kills' : 'Rounds';
  el('resAcc').textContent = `${acc}%`; el('resStreak').textContent = String(match.bestStreak); el('resRank').textContent = getRankName(state.stats.xp);
  el('resultOverlay').classList.remove('hidden'); renderLobby();
}

/* ==================== TRAINING GROUND ==================== */
let trainDeck = [], trainIdx = 0;
function startTraining() {
  SFX.click(); ensureAudio(); startBgm(); stopTimer(); stopSpeech();
  trainDeck = buildDeck(state.prefs.era); trainIdx = 0;
  hideAllOverlays();
  el('lobbyScreen').classList.add('hidden'); el('introScreen').classList.add('hidden'); el('battleScreen').classList.add('hidden');
  el('trainScreen').classList.remove('hidden');
  el('trainAutoChip').textContent = `Auto-Next: ${state.prefs.trainAuto ? 'ON' : 'OFF'}`;
  el('trainAutoChip').classList.toggle('selected', !!state.prefs.trainAuto);
  showTrainCard();
}
function showTrainCard() {
  stopSpeech();
  const item = trainDeck[trainIdx]; if (!item) return;
  const isHi = state.prefs.lang === 'hi';
  el('trainCounter').textContent = `${trainIdx + 1} / ${trainDeck.length}`;
  el('trainTopicBadge').textContent = item.topic;
  el('trainProgressFill').style.transform = `scaleX(${((trainIdx + 1) / trainDeck.length).toFixed(3)})`;
  el('trainQuestionBox').textContent = isHi ? item.qHi : item.qEn;
  speakDrama(isHi ? item.noteHi : item.noteEn, el('trainDramaStage'), el('trainReplayBtn'), () => {
    if (state.prefs.trainAuto && !el('trainScreen').classList.contains('hidden')) {
      trainAutoTimer = setTimeout(() => { if (!el('trainScreen').classList.contains('hidden')) stepTrain(1); }, 1100);
    }
  }, getActiveChar().gender);
}
function stepTrain(delta) { trainIdx = (trainIdx + delta + trainDeck.length) % trainDeck.length; showTrainCard(); }
function fireTrainTarget() {
  SFX.headshot(); const bonus = getActiveChar().id === 'shabd' ? 15 : 0;
  state.stats.trained += 1; state.stats.xp += (10 + bonus); saveStorage();
  const tg = el('trainTargetGroup'); tg.classList.remove('train-target-hit'); void tg.offsetWidth; tg.classList.add('train-target-hit');
  const d = el('trainDmg'); d.textContent = `+${10 + bonus} XP!`; d.style.color = '#10b981'; d.classList.remove('show'); void d.offsetWidth; d.classList.add('show');
  renderLobby();
}

/* ==================== LOBBY, SETTINGS & VAULT ==================== */
function renderLobby() {
  el('rankBadge').textContent = `${getRankName(state.stats.xp)} • ${state.stats.xp} XP`;
  el('statMatches').textContent = String(state.stats.matches);
  el('statWins').textContent = String(state.stats.wins);
  el('statKills').textContent = String(state.stats.kills);
  el('statTrained').textContent = String(state.stats.trained);
  document.querySelectorAll('.mode-card').forEach((c) => c.classList.toggle('selected', c.dataset.mode === state.prefs.mode));
  document.querySelectorAll('#eraChips .chip').forEach((c) => c.classList.toggle('selected', c.dataset.era === state.prefs.era));
  document.querySelectorAll('#diffChips .chip').forEach((c) => c.classList.toggle('selected', c.dataset.diff === state.prefs.diff));
  el('mainStartBtn').textContent = state.prefs.mode === 'train' ? '🎯 START TRAINING' : '▶ START MISSION';
  const ch = getActiveChar(); renderCharAvatar(el('lobbyCharThumb'), ch);
  el('lobbyCharName').textContent = `${ch.name} — ${ch.title}`; el('lobbyCharSkill').textContent = ch.skillText;
  syncBgmButtons();
}

function syncSettingsUI() {
  const setT = (id, on) => { const b = el(id); if (b) { b.classList.toggle('on', !!on); b.textContent = on ? 'ON' : 'OFF'; } };
  setT('setSfx', state.prefs.sfx); setT('setBgm', state.prefs.bgm);
  setT('setAutoNote', state.prefs.autoNote); setT('setStory', state.prefs.showStory);
  el('selLang').value = state.prefs.lang; el('selVoiceLang').value = state.prefs.voiceLang;
  el('rateSlider').value = String(state.prefs.voiceRate); el('rateLabel').textContent = `${Number(state.prefs.voiceRate).toFixed(2)}x`;
}

function getFilteredVaultItems() {
  const q = (el('vaultSearch').value || '').trim().toLowerCase();
  return HISTORY_DATA.filter((item) => {
    if (vaultFilter === 'saved' && !state.stats.bookmarks.includes(item.id)) return false;
    if (vaultFilter === 'mistakes' && !state.stats.mistakes.includes(item.id)) return false;
    if (['ancient','medieval','modern','bihar'].includes(vaultFilter) && item.era !== vaultFilter && !item.tags.includes(vaultFilter)) return false;
    if (!q) return true;
    return `${item.topic} ${item.qHi} ${item.qEn} ${item.noteHi} ${item.noteEn}`.toLowerCase().includes(q);
  });
}

function renderVaultList() {
  const items = getFilteredVaultItems();
  const frag = document.createDocumentFragment();
  if (!items.length) { const empty = document.createElement('div'); empty.className = 'train-q-box'; empty.style.textAlign = 'center'; empty.textContent = 'Koi note nahi mila.'; frag.appendChild(empty); el('vaultList').replaceChildren(frag); return; }
  items.forEach((item) => {
    const card = document.createElement('div'); card.className = 'vault-item';
    const head = document.createElement('div'); head.className = 'vault-item-head';
    const tag = document.createElement('span'); tag.textContent = item.topic + (state.stats.mistakes.includes(item.id) ? ' • MISTAKE' : '');
    const act = document.createElement('div'); act.style.display = 'flex'; act.style.gap = '6px';
    const p = document.createElement('button'); p.type = 'button'; p.className = 'tactical-btn btn-cyan btn-sm'; p.dataset.action = 'speak-vault'; p.dataset.id = item.id; p.textContent = '🔊 Suno';
    const bm = document.createElement('button'); bm.type = 'button'; bm.className = 'tactical-btn btn-ghost btn-sm'; bm.dataset.action = 'bookmark-vault'; bm.dataset.id = item.id; bm.textContent = state.stats.bookmarks.includes(item.id) ? '★' : '☆';
    act.append(p, bm); head.append(tag, act);
    const body = document.createElement('div'); body.style.fontSize = '13px'; body.style.lineHeight = '1.45'; body.textContent = state.prefs.lang === 'hi' ? item.noteHi : item.noteEn;
    card.append(head, body); frag.appendChild(card);
  });
  el('vaultList').replaceChildren(frag);
}

function readAllVaultNotes() {
  if (readQueueActive) { stopSpeech(); return; }
  const items = getFilteredVaultItems(); if (!items.length) return;
  readQueueActive = true; el('readAllBtn').textContent = '⏹ Stop';
  let i = 0;
  const step = () => {
    if (!readQueueActive || i >= items.length) { stopSpeech(); return; }
    const cur = items[i++];
    speakPlain(`${cur.topic}. ${state.prefs.lang === 'hi' ? cur.noteHi : cur.noteEn}`, null, () => setTimeout(step, 350), getActiveChar().gender);
  };
  step();
}

function hideAllOverlays() {
  ['charsOverlay','intelOverlay','shopOverlay','settingsOverlay','vaultOverlay','resultOverlay','launchOverlay'].forEach((id) => el(id).classList.add('hidden'));
}

function toggleFullscreen() {
  try {
    const elem = el('appShell');
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      const req = elem.requestFullscreen || elem.webkitRequestFullscreen;
      if (req) Promise.resolve(req.call(elem)).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => {});
    } else {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) Promise.resolve(ex.call(document)).catch(() => {});
    }
  } catch (_e) {}
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const a = btn.dataset.action;

  if (a === 'set-mode') { SFX.click(); state.prefs.mode = btn.dataset.mode; saveStorage(); renderLobby(); }
  else if (a === 'set-era') { SFX.click(); state.prefs.era = btn.dataset.era; saveStorage(); renderLobby(); }
  else if (a === 'set-diff') { SFX.click(); state.prefs.diff = btn.dataset.diff; saveStorage(); renderLobby(); }
  else if (a === 'start-mode') { state.prefs.mode === 'train' ? startTraining() : startMatch(); }
  else if (a === 'replay-intro-phase') playIntroPhase();
  else if (a === 'intro-next-phase') advanceIntroPhase();
  else if (a === 'skip-intro') { stopSpeech(); el('introScreen').classList.add('hidden'); runReadySetGo(() => beginBattleCore()); }
  else if (a === 'fullscreen') { SFX.click(); toggleFullscreen(); }
  else if (a === 'exit-home') {
    SFX.click(); stopTimer(); stopSpeech(); match = null; hideAllOverlays();
    el('battleScreen').classList.add('hidden'); el('introScreen').classList.add('hidden'); el('trainScreen').classList.add('hidden');
    el('lobbyScreen').classList.remove('hidden'); renderLobby();
  }
  else if (a === 'open-chars') { SFX.click(); renderCharsModal(); el('charsOverlay').classList.remove('hidden'); }
  else if (a === 'close-chars') { SFX.click(); el('charsOverlay').classList.add('hidden'); }
  else if (a === 'equip-char') { SFX.buy(); state.prefs.charId = btn.dataset.id; saveStorage(); renderCharsModal(); renderLobby(); showToast(`${getActiveChar().name} equipped!`); }
  else if (a === 'answer') resolveAnswer(Number(btn.dataset.idx));
  else if (a === 'use-5050' && match && match.hint5050 > 0 && !match.used5050ThisQ) {
    SFX.click(); match.hint5050--; match.used5050ThisQ = true;
    shuffle([...el('optsGrid').querySelectorAll('.opt-btn')].map((b, i) => ({ b, ok: currentOpts[i].isCorrect })).filter((x) => !x.ok))
      .slice(0, 2).forEach((x) => { x.b.disabled = true; x.b.classList.add('eliminated'); });
    renderBattleHUD();
  }
  else if (a === 'use-clue' && match && !match.usedClueThisQ) {
    SFX.click(); match.usedClueThisQ = true; el('clueBanner').textContent = `Hint: ${state.prefs.lang === 'hi' ? currentQ.hintHi : currentQ.hintEn}`;
    el('clueBanner').classList.remove('hidden'); renderBattleHUD();
  }
  else if (a === 'use-medkit' && match && match.medkits > 0 && match.hp < 100) { SFX.buy(); match.medkits--; match.hp = Math.min(100, match.hp + 45); renderBattleHUD(); showToast('+45 HP!'); }
  else if (a === 'speak-question' && currentQ) speakPlain(state.prefs.lang === 'hi' ? currentQ.qHi : currentQ.qEn, btn, null, currentHostChar.gender);
  else if (a === 'speak-intel' && currentQ) speakDrama(state.prefs.lang === 'hi' ? currentQ.noteHi : currentQ.noteEn, el('intelDramaStage'), btn, null, currentHostChar.gender);
  else if (a === 'toggle-bookmark' && currentQ) {
    const exists = state.stats.bookmarks.includes(currentQ.id);
    state.stats.bookmarks = exists ? state.stats.bookmarks.filter((x) => x !== currentQ.id) : [...state.stats.bookmarks, currentQ.id];
    saveStorage(); el('bookmarkIntelBtn').textContent = exists ? '☆ Save Note' : '★ Saved';
  }
  else if (a === 'intel-continue') { SFX.click(); stopSpeech(); el('intelOverlay').classList.add('hidden'); if (pendingAction) { const fn = pendingAction; pendingAction = null; fn(); } else nextTurn(); }
  else if (a === 'buy-item') buyShopItem(btn.dataset.item);
  else if (a === 'start-next-round') { SFX.click(); el('shopOverlay').classList.add('hidden'); match.round++; match.youSquad = 4; match.botSquad = 4; match.hp = Math.min(100, Math.max(match.hp, 75)); nextTurn(); }
  else if (a === 'toggle-bgm') { state.prefs.bgm = !state.prefs.bgm; saveStorage(); state.prefs.bgm ? startBgm() : stopBgm(); showToast(state.prefs.bgm ? 'BGM ON' : 'BGM OFF'); }
  else if (a === 'toggle-voice-quick') { state.prefs.voiceOn = !state.prefs.voiceOn; if (!state.prefs.voiceOn) stopSpeech(); saveStorage(); if (match) renderBattleHUD(); showToast(state.prefs.voiceOn ? 'Voice ON' : 'Voice OFF'); }
  else if (a === 'toggle-train-auto') { state.prefs.trainAuto = !state.prefs.trainAuto; saveStorage(); btn.textContent = `Auto-Next: ${state.prefs.trainAuto ? 'ON' : 'OFF'}`; btn.classList.toggle('selected', !!state.prefs.trainAuto); }
  else if (a === 'train-prev') { SFX.click(); stepTrain(-1); }
  else if (a === 'train-next') { SFX.click(); stepTrain(1); }
  else if (a === 'train-replay') showTrainCard();
  else if (a === 'train-fire') fireTrainTarget();
  else if (a === 'open-settings') { SFX.click(); matchPaused = true; syncSettingsUI(); el('settingsOverlay').classList.remove('hidden'); }
  else if (a === 'close-settings') { SFX.click(); el('settingsOverlay').classList.add('hidden'); if (match && !match.answeredThisQ && el('intelOverlay').classList.contains('hidden')) matchPaused = false; }
  else if (a === 'toggle-pref') { SFX.click(); const k = btn.dataset.key; state.prefs[k] = !state.prefs[k]; saveStorage(); syncSettingsUI(); }
  else if (a === 'reset-stats') { state.stats = structuredClone(defaultStats); state.prefs.charId = 'aarav'; saveStorage(); renderLobby(); showToast('Stats reset!'); }
  else if (a === 'open-vault') { SFX.click(); matchPaused = true; renderVaultList(); el('vaultOverlay').classList.remove('hidden'); }
  else if (a === 'close-vault') { SFX.click(); stopSpeech(); el('vaultOverlay').classList.add('hidden'); if (match && !match.answeredThisQ) matchPaused = false; }
  else if (a === 'set-vault-filter') { vaultFilter = btn.dataset.vf; document.querySelectorAll('#vaultFilterRow .chip').forEach((c) => c.classList.toggle('selected', c.dataset.vf === vaultFilter)); renderVaultList(); }
  else if (a === 'speak-vault') { const it = HISTORY_DATA.find((x) => x.id === btn.dataset.id); if (it) speakPlain(state.prefs.lang === 'hi' ? it.noteHi : it.noteEn, btn, null, getActiveChar().gender); }
  else if (a === 'bookmark-vault') { const id = btn.dataset.id; state.stats.bookmarks = state.stats.bookmarks.includes(id) ? state.stats.bookmarks.filter((x) => x !== id) : [...state.stats.bookmarks, id]; saveStorage(); renderVaultList(); }
  else if (a === 'read-all-notes') readAllVaultNotes();
  else if (a === 'review-mistakes') { el('resultOverlay').classList.add('hidden'); vaultFilter = 'mistakes'; document.querySelectorAll('#vaultFilterRow .chip').forEach((c) => c.classList.toggle('selected', c.dataset.vf === 'mistakes')); renderVaultList(); el('vaultOverlay').classList.remove('hidden'); }
});

el('selLang').addEventListener('change', (e) => { state.prefs.lang = e.target.value; saveStorage(); if (match && !match.answeredThisQ) renderQuestion(); });
el('selVoiceLang').addEventListener('change', (e) => { state.prefs.voiceLang = e.target.value; saveStorage(); });
el('rateSlider').addEventListener('input', (e) => { const v = Number(e.target.value); state.prefs.voiceRate = v; el('rateLabel').textContent = `${v.toFixed(2)}x`; saveStorage(); });
el('vaultSearch').addEventListener('input', debounce(renderVaultList, 300));

loadStorage();
renderLobby();
syncSettingsUI();
