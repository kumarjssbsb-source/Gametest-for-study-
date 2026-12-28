/* ==========================================================================
   इतिहास अखाड़ा v2 — गेम डायरेक्टर इंजन (FSM + कॉम्बैट + रिटेंशन + जूस)
   शुद्ध हिंदी देवनागरी लिपि UI एवं वॉयस • 60 FPS मोबाइल लैंडस्केप
   ========================================================================== */

(function () {
  'use strict';

  const SAVE_KEY = 'itihas_arena_v2_save';
  const LEGACY_KEYS = ['itihas_arena_v1_save', 'itihas_arena_save'];

  const FSM = Object.freeze({
    LOBBY: 'LOBBY',
    INTRO_BRIEF: 'INTRO_BRIEF',
    INTRO_STORY: 'INTRO_STORY',
    FACEOFF: 'FACEOFF',
    LAUNCH: 'LAUNCH',
    BATTLE_Q: 'BATTLE_Q',
    BATTLE_RESOLVE: 'BATTLE_RESOLVE',
    INTEL_NOTE: 'INTEL_NOTE',
    SHOP: 'SHOP',
    RESULT: 'RESULT',
    TRAINING: 'TRAINING',
    UNLOCK_REVEAL: 'UNLOCK_REVEAL'
  });

  const ERA_LABEL_HI = {
    all: 'सभी काल',
    ancient: 'प्राचीन काल',
    medieval: 'मध्यकाल',
    modern: 'आधुनिक काल',
    bihar: 'बिहार विशेष'
  };

  function getEraName(eraId) {
    return ERA_LABEL_HI[eraId] || 'इतिहास';
  }

  /* ---------------- दिनांक एवं स्टोरेज सहायक ---------------- */
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createDefaultSave() {
    return {
      version: 2,
      ftueDone: false,
      equippedChar: 'aarav',
      unlockedChars: ['aarav'],
      mode: 'br',
      era: 'all',
      difficulty: 'easy',
      stats: {
        xp: 0,
        kills: 0,
        wins: 0,
        drills: 0,
        headshots: 0,
        bestStreak: 0,
        revengeCleared: 0,
        mistakes: [],
        masteredIds: [],
        savedNotes: [],
        eraCorrectCounts: { ancient: 0, medieval: 0, modern: 0, bihar: 0 }
      },
      streak: {
        dayStreak: 1,
        lastDate: getTodayKey()
      },
      daily: {
        date: '',
        items: []
      },
      settings: {
        sfxOn: true,
        sfxVol: 0.75,
        bgmOn: true,
        bgmVol: 0.35,
        voiceOn: true,
        voiceVol: 1.0,
        hapticsOn: true,
        shakeOn: true,
        liteGfx: false,
        hybridAudio: false
      }
    };
  }

  function safeReadStorage() {
    const base = createDefaultSave();
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        for (const oldKey of LEGACY_KEYS) {
          const legacy = localStorage.getItem(oldKey);
          if (legacy) { raw = legacy; break; }
        }
      }
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return mergeSave(base, parsed);
    } catch (e) {
      console.warn('[ItihasArena] Storage read failed, using fresh save:', e);
      return base;
    }
  }

  function mergeSave(base, parsed) {
    if (!parsed || typeof parsed !== 'object') return base;
    const out = {
      ...base,
      ...parsed,
      version: 2,
      stats: {
        ...base.stats,
        ...(parsed.stats || {}),
        eraCorrectCounts: {
          ...base.stats.eraCorrectCounts,
          ...((parsed.stats && parsed.stats.eraCorrectCounts) || {})
        }
      },
      streak: { ...base.streak, ...(parsed.streak || {}) },
      daily: { ...base.daily, ...(parsed.daily || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) }
    };
    if (!Array.isArray(out.unlockedChars) || !out.unlockedChars.length) out.unlockedChars = ['aarav'];
    if (!Array.isArray(out.stats.mistakes)) out.stats.mistakes = [];
    if (!Array.isArray(out.stats.masteredIds)) out.stats.masteredIds = [];
    if (!Array.isArray(out.stats.savedNotes)) out.stats.savedNotes = [];
    return out;
  }

  function safeWriteStorage(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('[ItihasArena] Storage write failed:', e);
    }
  }

  /* ---------------- स्टार्टअप डेटा सैनिटी जाँच ---------------- */
  function runDataSanityCheck() {
    const pack = window.ITIHAS_DATA && window.ITIHAS_DATA.getActivePack();
    if (!pack || !Array.isArray(pack.questions)) {
      console.error('[SanityCheck] Missing active subject pack or questions array.');
      return;
    }
    const seen = new Set();
    let warnings = 0;
    pack.questions.forEach((q, idx) => {
      if (!q.id || seen.has(q.id)) {
        console.warn(`[SanityCheck] Duplicate or missing question id at index ${idx}:`, q.id);
        warnings++;
      }
      seen.add(q.id);
      if (!q.qHi || !q.noteHi) {
        console.warn(`[SanityCheck] Missing qHi or noteHi for ${q.id}`);
        warnings++;
      }
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.ans < 0 || q.ans > 3) {
        console.warn(`[SanityCheck] Invalid options/ans bounds for ${q.id}:`, q.ans);
        warnings++;
      }
    });
    if (warnings === 0) {
      console.info(`[इतिहास अखाड़ा v2] डेटा जाँच सफल: ${pack.questions.length} प्रश्न एवं ${pack.oneLiners.length} वन-लाइनर सत्यापित।`);
    }
  }

  /* ---------------- गेम डायरेक्टर कंट्रोलर ---------------- */
  class ItihasGame {
    constructor() {
      this.save = safeReadStorage();
      this.state = FSM.LOBBY;

      this.countdownTimer = null;
      this.phaseTimers = [];
      this.killFeedTimer = null;
      this.toastTimer = null;
      this.skillTimer = null;
      this.paused = false;

      this.pendingUnlocks = [];
      this.activeUnlockChar = null;
      this.match = null;

      this.training = {
        era: 'all',
        deck: [],
        index: 0,
        autoNext: false,
        sessionHits: 0,
        sessionXp: 0
      };

      this._syncDailyAndStreak();
      this._applySettingsToRuntime();
      this._bindGlobalEvents();
      runDataSanityCheck();
      this.transitionTo(FSM.LOBBY);
    }

    /* ---------------- दैनिक स्ट्रीक एवं दिनांक-आधारित बाउंटी ---------------- */
    _syncDailyAndStreak() {
      const today = getTodayKey();
      const prev = this.save.streak.lastDate;
      if (prev && prev !== today) {
        const dPrev = new Date(prev + 'T00:00:00');
        const dNow = new Date(today + 'T00:00:00');
        const diffDays = Math.round((dNow - dPrev) / 86400000);
        if (diffDays === 1) {
          this.save.streak.dayStreak = (this.save.streak.dayStreak || 1) + 1;
        } else if (diffDays > 1) {
          this.save.streak.dayStreak = 1;
        }
        this.save.streak.lastDate = today;
      }

      if (this.save.daily.date !== today || !Array.isArray(this.save.daily.items) || this.save.daily.items.length !== 3) {
        const pool = [...window.ITIHAS_DATA.bountyPool];
        const seed = hashString(today + '_itihas_v2');
        const chosen = [];
        let s = seed;
        while (chosen.length < 3 && pool.length) {
          s = (s * 1664525 + 1013904223) >>> 0;
          const idx = s % pool.length;
          const item = pool.splice(idx, 1)[0];
          chosen.push({
            id: item.id,
            title: item.title,
            metric: item.metric,
            target: item.target,
            rewardXp: item.rewardXp,
            icon: item.icon,
            progress: 0,
            claimed: false
          });
        }
        this.save.daily = { date: today, items: chosen };
      } else {
        // पुराने Hinglish बाउंटी शीर्षक को हिंदी देवनागरी में अपडेट करें (अगर सेव पहले से हो)
        this.save.daily.items.forEach(item => {
          const fresh = window.ITIHAS_DATA.bountyPool.find(p => p.id === item.id);
          if (fresh) item.title = fresh.title;
        });
      }
      safeWriteStorage(this.save);
    }

    _updateBountyProgress(metric, amount = 1, isAbsoluteMax = false) {
      let changed = false;
      this.save.daily.items.forEach(b => {
        if (b.metric !== metric || b.claimed) return;
        const nextVal = isAbsoluteMax ? Math.max(b.progress, amount) : b.progress + amount;
        if (nextVal !== b.progress) {
          b.progress = Math.min(b.target, nextVal);
          changed = true;
        }
      });
      if (changed) safeWriteStorage(this.save);
    }

    /* ---------------- सेटिंग्स सिंक ---------------- */
    _applySettingsToRuntime() {
      const s = this.save.settings;
      document.body.classList.toggle('lite-gfx', !!s.liteGfx);
      window.AudioEngine.configure({
        sfxOn: s.sfxOn,
        sfxVol: s.sfxVol,
        bgmOn: s.bgmOn,
        bgmVol: s.bgmVol,
        voiceOn: s.voiceOn,
        voiceVol: s.voiceVol,
        hapticsOn: s.hapticsOn,
        hybridAudio: s.hybridAudio
      });

      const bgmBtn = document.getElementById('btnQuickBgm');
      if (bgmBtn) bgmBtn.textContent = s.bgmOn ? '🎵' : '🔇';
    }

    /* ---------------- केंद्रीय स्टेट मशीन (FSM) ---------------- */
    _clearAllTimers() {
      if (this.countdownTimer) { clearInterval(this.countdownTimer); this.countdownTimer = null; }
      if (this.killFeedTimer) { clearInterval(this.killFeedTimer); this.killFeedTimer = null; }
      this.phaseTimers.forEach(t => clearTimeout(t));
      this.phaseTimers = [];
    }

    _schedule(fn, ms) {
      const id = setTimeout(() => {
        this.phaseTimers = this.phaseTimers.filter(t => t !== id);
        fn();
      }, ms);
      this.phaseTimers.push(id);
      return id;
    }

    transitionTo(nextState, payload = {}) {
      this._clearAllTimers();
      window.AudioEngine.stopVoice();
      this.paused = false;
      this.state = nextState;

      this._closeAllModals();
      const intelOverlay = document.getElementById('intelNoteOverlay');
      if (intelOverlay && nextState !== FSM.INTEL_NOTE) intelOverlay.classList.add('hidden');
      this._setTensionVignette(false);

      document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));

      const showScreen = id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('active');
      };

      switch (nextState) {
        case FSM.LOBBY:
          showScreen('screen-lobby');
          window.AudioEngine.setBgmMood('calm');
          this._renderLobby();
          break;
        case FSM.INTRO_BRIEF:
          showScreen('screen-briefing');
          window.AudioEngine.setBgmMood('calm');
          this._renderBriefing();
          break;
        case FSM.INTRO_STORY:
          showScreen('screen-story');
          window.AudioEngine.setBgmMood('calm');
          this._renderStory();
          break;
        case FSM.FACEOFF:
          showScreen('screen-faceoff');
          window.AudioEngine.setBgmMood('battle');
          this._runFaceOff();
          break;
        case FSM.LAUNCH:
          showScreen('screen-launch');
          window.AudioEngine.setBgmMood('battle');
          this._runLaunchSequence();
          break;
        case FSM.BATTLE_Q:
          showScreen('screen-battle');
          this._updateBattleBgmMood();
          this._renderCurrentQuestion();
          break;
        case FSM.BATTLE_RESOLVE:
          showScreen('screen-battle');
          break;
        case FSM.INTEL_NOTE:
          showScreen('screen-battle');
          this._showIntelNoteOverlay(payload);
          break;
        case FSM.SHOP:
          showScreen('screen-battle');
          window.AudioEngine.setBgmMood('calm');
          this._openShopModal();
          break;
        case FSM.TRAINING:
          showScreen('screen-training');
          window.AudioEngine.setBgmMood('calm');
          this._enterTraining();
          break;
        case FSM.RESULT:
          showScreen('screen-result');
          window.AudioEngine.setBgmMood('calm');
          this._renderResult(payload);
          break;
        case FSM.UNLOCK_REVEAL:
          showScreen('screen-result');
          this._showNextUnlockReveal();
          break;
      }
    }

    /* ---------------- स्टेज A: लॉबी रेंडर ---------------- */
    _getRank(xp) {
      const ranks = window.ITIHAS_DATA.ranks;
      let cur = ranks[0];
      for (const r of ranks) {
        if (xp >= r.minXp) cur = r;
      }
      return cur;
    }

    _renderLobby() {
      const pack = window.ITIHAS_DATA.getActivePack();
      const s = this.save.stats;
      const rank = this._getRank(s.xp);
      const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);

      document.getElementById('lobbySubjectSub').textContent = pack.subtitle;
      document.getElementById('statRank').textContent = `${rank.icon} ${rank.name}`;
      document.getElementById('statXp').textContent = s.xp;
      document.getElementById('statKills').textContent = s.kills;
      document.getElementById('statWins').textContent = s.wins;
      document.getElementById('statDayStreak').textContent = `🔥 दिन ${this.save.streak.dayStreak}`;
      document.getElementById('notesCountBadge').textContent = s.savedNotes.length;

      const hasClaimable = this.save.daily.items.some(b => !b.claimed && b.progress >= b.target);
      document.getElementById('bountyDot').classList.toggle('hidden', !hasClaimable);

      const heroCard = document.getElementById('lobbyHeroCard');
      heroCard.innerHTML = `
        <div class="hero-top">
          ${window.ITIHAS_CHARS.renderPortrait(hero, 'state-idle', 'portrait-lg')}
          <div>
            <h2 class="hero-name">${hero.name}</h2>
            <p class="hero-role">${hero.role}</p>
          </div>
        </div>
        <div class="hero-skill">
          <strong>⚡ ${hero.skillTitle}</strong>
          ${hero.skillDesc}
        </div>
        <button type="button" class="btn-secondary" data-action="open-heroes">🛡️ योद्धा बदलें (${this.save.unlockedChars.length}/10)</button>
      `;

      const achEl = document.getElementById('lobbyAchievements');
      achEl.innerHTML = window.ITIHAS_DATA.achievements.map(a => {
        const done = a.check(s);
        return `<div class="ach-pill ${done ? 'unlocked' : ''}" title="${a.desc}"><span>${a.icon}</span><span>${a.title}</span></div>`;
      }).join('');

      const revengeBtn = document.getElementById('btnRevengeMode');
      const mCount = s.mistakes.length;
      revengeBtn.classList.toggle('hidden', mCount === 0);
      document.getElementById('revengeCountSub').textContent = `${mCount} कमज़ोर सवाल`;
      if (this.save.mode === 'revenge' && mCount === 0) this.save.mode = 'br';

      document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === this.save.mode);
      });

      const masteredSet = new Set(s.masteredIds);
      const eraGrid = document.getElementById('eraGrid');
      eraGrid.innerHTML = pack.eras.map(era => {
        const qs = era.id === 'all' ? pack.questions : pack.questions.filter(q => q.era === era.id);
        const mastered = qs.filter(q => masteredSet.has(q.id)).length;
        const pct = qs.length ? Math.round((mastered / qs.length) * 100) : 0;
        const stars = pct >= 90 ? 3 : pct >= 55 ? 2 : pct >= 20 ? 1 : 0;
        const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        const active = this.save.era === era.id ? 'active' : '';
        return `
          <button type="button" class="era-btn ${active}" data-action="set-era" data-era="${era.id}">
            <div class="era-top"><span>${era.icon}</span><span>${era.short}</span></div>
            <div class="era-stars">${starStr}</div>
            <div class="era-bar"><i style="width:${pct}%"></i></div>
          </button>
        `;
      }).join('');

      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === this.save.difficulty);
      });

      const ftueChip = document.getElementById('ftueChip');
      const startBtn = document.getElementById('btnStartMission');
      const showFtue = !this.save.ftueDone;
      ftueChip.classList.toggle('hidden', !showFtue);
      startBtn.classList.toggle('ftue-pulse', showFtue);
      startBtn.textContent = this.save.mode === 'training' ? 'ट्रेनिंग शुरू करें ▸'
        : this.save.mode === 'revenge' ? 'रिवेंज ड्रिल शुरू करें ▸'
        : 'मिशन शुरू करें ▸';
    }

    /* ---------------- मिशन शुरुआत ---------------- */
    _startSelectedMission() {
      window.AudioEngine.playSfx('tap');
      if (!this.save.ftueDone) {
        this.save.ftueDone = true;
        safeWriteStorage(this.save);
      }

      if (this.save.mode === 'training') {
        this.training.era = this.save.era;
        this.transitionTo(FSM.TRAINING);
        return;
      }

      this._initMatchRuntime(this.save.mode, this.save.era, this.save.difficulty);
      if (this.save.mode === 'revenge') {
        this.transitionTo(FSM.FACEOFF);
      } else {
        this.transitionTo(FSM.INTRO_BRIEF);
      }
    }

    _initMatchRuntime(mode, era, difficultyKey) {
      const pack = window.ITIHAS_DATA.getActivePack();
      const diff = window.ITIHAS_DATA.difficulties[difficultyKey] || window.ITIHAS_DATA.difficulties.easy;
      const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);

      let pool = [];
      if (mode === 'revenge') {
        const mSet = new Set(this.save.stats.mistakes);
        pool = pack.questions.filter(q => mSet.has(q.id));
        if (!pool.length) pool = [...pack.questions];
      } else if (era === 'all') {
        pool = [...pack.questions];
      } else {
        pool = pack.questions.filter(q => q.era === era);
      }

      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      const totalQ = mode === 'br' ? Math.min(8, pool.length)
        : mode === 'cs' ? Math.min(12, pool.length)
        : Math.min(8, pool.length);

      const hostOrder = window.ITIHAS_CHARS.list.map(c => c.id);
      for (let i = hostOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [hostOrder[i], hostOrder[j]] = [hostOrder[j], hostOrder[i]];
      }

      this.match = {
        mode,
        era,
        diff,
        hero,
        questions: pool.slice(0, totalQ),
        qIndex: 0,
        hostOrder,
        hp: 100,
        maxHp: 100,
        ep: (mode === 'br' && hero.skillKey === 'start_ep') ? 30 : 0,
        coins: mode === 'cs' ? 35 : 0,
        kills: 0,
        correct: 0,
        wrong: 0,
        headshots: 0,
        streak: 0,
        bestStreak: 0,
        reviveUsed: false,
        vestActive: false,
        chronoBonusNext: 0,
        lifelines: {
          fifty: hero.skillKey === 'extra_5050' ? 2 : 1,
          hint: 1,
          medkit: 1
        },
        csRound: 1,
        csYou: 0,
        csEnemy: 0,
        csRoundQ: 0,
        csRoundHits: 0,
        timeLeft: diff.time,
        maxTime: diff.time,
        used5050ThisQ: false,
        usedHintThisQ: false,
        currentHost: hero,
        lastOutcome: null,
        kalaBannerShown: false,
        kavyaBannerShown: false
      };
    }

    /* ---------------- स्टेज B: मिशन ब्रीफिंग ---------------- */
    _renderBriefing() {
      const pack = window.ITIHAS_DATA.getActivePack();
      const mission = pack.missions[this.match.era] || pack.missions.all;
      const hero = this.match.hero;
      const modeName = this.match.mode === 'cs' ? 'क्लैश स्क्वाड' : 'बैटल रॉयल';

      document.getElementById('briefEraTag').textContent = `${modeName} • ${getEraName(this.match.era)}`;
      document.getElementById('briefTitle').textContent = mission.title;
      document.getElementById('briefPurpose').textContent = mission.purpose;
      document.getElementById('briefSpeech').textContent = mission.speechHi;
      document.getElementById('briefPortrait').innerHTML = `
        ${window.ITIHAS_CHARS.renderPortrait(hero, 'state-speaking', 'portrait-lg')}
        <span>${hero.name}</span>
      `;

      window.AudioEngine.speak(mission.speechHi, {
        gender: hero.gender,
        clipId: `brief_${this.match.era}`
      });
    }

    /* ---------------- स्टेज C: कहानी सार ---------------- */
    _renderStory() {
      const pack = window.ITIHAS_DATA.getActivePack();
      const mission = pack.missions[this.match.era] || pack.missions.all;
      const hero = this.match.hero;

      document.getElementById('storyEraTag').textContent = `${getEraName(this.match.era)} • कहानी सार`;
      document.getElementById('storyTitle').textContent = mission.title;

      const box = document.getElementById('storyLinesContainer');
      box.innerHTML = mission.storyLines.map((line, i) => `
        <div class="story-line" data-line-idx="${i}">${line}</div>
      `).join('');

      this._playSentenceHighlight(box, mission.storyLines, hero.gender);
    }

    _playSentenceHighlight(containerEl, lines, gender, onComplete = null) {
      const nodes = Array.from(containerEl.querySelectorAll('.story-line'));
      nodes.forEach(n => n.classList.remove('is-active', 'is-done'));

      window.AudioEngine.speakSentences(lines, {
        gender,
        onSentence: idx => {
          nodes.forEach((n, i) => {
            n.classList.toggle('is-active', i === idx);
            n.classList.toggle('is-done', i < idx);
          });
          const activeNode = nodes[idx];
          if (activeNode) activeNode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        },
        onComplete: () => {
          nodes.forEach(n => { n.classList.remove('is-active'); n.classList.add('is-done'); });
          if (onComplete) onComplete();
        }
      });
    }

    /* ---------------- स्टेज D: फेस-ऑफ एवं लॉन्च ---------------- */
    _runFaceOff() {
      const m = this.match;
      const cmdKey = m.mode === 'revenge' ? 'revenge' : (m.era || 'all');
      const enemy = window.ITIHAS_DATA.commanders[cmdKey] || window.ITIHAS_DATA.commanders.all;

      const badge = document.getElementById('faceoffRoundBadge');
      const isMatchPoint = m.mode === 'cs' && (m.csYou === 2 || m.csEnemy === 2);
      badge.classList.toggle('final-round', isMatchPoint);

      if (m.mode === 'cs') {
        badge.textContent = isMatchPoint
          ? `🔥 निर्णायक राउंड • मैच पॉइंट (${m.csYou} - ${m.csEnemy})`
          : `क्लैश स्क्वाड • राउंड ${m.csRound} (${m.csYou} - ${m.csEnemy})`;
      } else if (m.mode === 'revenge') {
        badge.textContent = `💀 रिवेंज ड्रिल • ${m.questions.length} कमज़ोर सवाल`;
      } else {
        badge.textContent = `🪂 बैटल रॉयल • ${getEraName(m.era)} ड्रॉप`;
      }

      document.getElementById('faceoffPlayer').innerHTML = `
        ${window.ITIHAS_CHARS.renderPortrait(m.hero, 'state-idle', 'portrait-lg')}
        <strong>${m.hero.name}</strong>
        <span class="modal-sub">${m.hero.role}</span>
      `;
      document.getElementById('faceoffEnemy').innerHTML = `
        <div class="char-portrait portrait-lg" style="--char-accent:#ef4444">
          <div class="char-fallback" style="display:flex"><span>${enemy.badge}</span></div>
        </div>
        <strong>${enemy.name}</strong>
        <span class="modal-sub">${enemy.squad}</span>
      `;

      window.AudioEngine.playSfx('lock');
      this._schedule(() => {
        if (this.state === FSM.FACEOFF) this.transitionTo(FSM.LAUNCH);
      }, 1450);
    }

    _runLaunchSequence() {
      const wordEl = document.getElementById('launchWord');
      const subEl = document.getElementById('launchSub');
      const hero = this.match.hero;

      const steps = [
        { word: 'तैयार', sub: 'मिशन लॉक हो चुका है...', sfx: 'lock', voice: 'तैयार! मिशन लॉक हो चुका है।', go: false, delay: 0 },
        { word: 'सेट', sub: 'दिमाग तेज़ करो, हथियार तैयार हैं!', sfx: 'beep', voice: 'सेट! दिमाग तेज़ करो, हथियार तैयार हैं!', go: false, delay: 900 },
        { word: 'शुरू!', sub: 'चलो, मैदान में उतरो!', sfx: 'deploy', voice: 'शुरू! चलो मैदान में उतरो!', go: true, delay: 1800 }
      ];

      steps.forEach(st => {
        this._schedule(() => {
          if (this.state !== FSM.LAUNCH) return;
          wordEl.classList.remove('pop', 'is-go');
          void wordEl.offsetWidth;
          wordEl.textContent = st.word;
          subEl.textContent = st.sub;
          wordEl.classList.add('pop');
          if (st.go) {
            wordEl.classList.add('is-go');
            this._triggerShake('shake-punch');
            this._spawnParticles(window.innerWidth / 2, window.innerHeight / 2, '#10b981', 12, true);
          } else {
            this._triggerShake('shake-light');
          }
          window.AudioEngine.playSfx(st.sfx);
          window.AudioEngine.speak(st.voice, { gender: hero.gender, rateBoost: 1.08 });
        }, st.delay);
      });

      this._schedule(() => {
        if (this.state === FSM.LAUNCH) this.transitionTo(FSM.BATTLE_Q);
      }, 2650);
    }

    /* ---------------- स्टेज E: जीवंत बैटल अखाड़ा ---------------- */
    _renderCurrentQuestion() {
      const m = this.match;
      if (!m || m.qIndex >= m.questions.length) {
        this._finishMatch(true);
        return;
      }

      const q = m.questions[m.qIndex];
      const hostId = m.hostOrder[m.qIndex % m.hostOrder.length];
      const host = window.ITIHAS_CHARS.getById(hostId);
      m.currentHost = host;
      m.used5050ThisQ = false;
      m.usedHintThisQ = false;

      if (m.qIndex === 0) {
        if (m.mode === 'br' && m.hero.skillKey === 'start_ep' && !m.kalaBannerShown) {
          m.kalaBannerShown = true;
          this._showSkillBanner('⚡ कला कौशल: +30 अतिरिक्त EP कवच!');
        } else if (m.hero.skillKey === 'extra_5050' && !m.kavyaBannerShown) {
          m.kavyaBannerShown = true;
          this._showSkillBanner('⚡ काव्या कौशल: +1 अतिरिक्त 50-50 स्कोप!');
        }
      }

      let t = m.diff.time;
      if (m.hero.skillKey === 'extra_time') {
        t += 4;
        if (m.qIndex === 0) this._showSkillBanner('⚡ सूत्र कौशल: +4 सेकंड अतिरिक्त समय!');
      }
      if (m.chronoBonusNext > 0) {
        t += m.chronoBonusNext;
        m.chronoBonusNext = 0;
      }
      m.maxTime = t;
      m.timeLeft = t;

      this._updateBattleHud();
      this._updateStreakAura();
      this._startKillFeedIfBr();

      const opener = window.ITIHAS_CHARS.pickLine(host, 'askOpeners');
      document.getElementById('hostPortrait').innerHTML = window.ITIHAS_CHARS.renderPortrait(host, 'state-speaking', 'portrait-sm');
      document.getElementById('hostLine').textContent = opener;
      document.getElementById('qCounter').textContent = `प्रश्न ${m.qIndex + 1}/${m.questions.length}`;

      const hintBox = document.getElementById('hintInline');
      hintBox.classList.add('hidden');
      hintBox.textContent = '';

      if (m.qIndex === 0 && m.hero.skillKey === 'q1_hint' && q.hintHi) {
        m.usedHintThisQ = true;
        hintBox.textContent = `💡 इतिहास निःशुल्क संकेत: ${q.hintHi}`;
        hintBox.classList.remove('hidden');
        this._showSkillBanner('⚡ इतिहास कौशल: स्वतः निःशुल्क संकेत अनलॉक!');
      }

      document.getElementById('questionText').textContent = q.qHi;
      const letters = ['क', 'ख', 'ग', 'घ'];
      const optGrid = document.getElementById('optionsGrid');
      optGrid.innerHTML = q.options.map((opt, idx) => `
        <button type="button" class="opt-btn" data-action="answer" data-opt="${idx}">
          <span class="opt-key">${letters[idx]}</span>
          <span>${opt}</span>
        </button>
      `).join('');

      window.AudioEngine.speak(q.qHi, { gender: host.gender, clipId: `q_${q.id}` });
      this._startQuestionTimer();
    }

    _updateBattleHud() {
      const m = this.match;
      if (!m) return;

      const zoneIdx = Math.min(window.ITIHAS_DATA.zones.length - 1, Math.floor((m.qIndex / Math.max(1, m.questions.length)) * window.ITIHAS_DATA.zones.length));
      const zone = window.ITIHAS_DATA.zones[zoneIdx];

      const modeTag = document.getElementById('hudModeTag');
      const telemetry = document.getElementById('stageTelemetry');
      const csPips = document.getElementById('csPips');
      const zoneCircle = document.getElementById('zoneCircle');

      if (m.mode === 'cs') {
        modeTag.textContent = `CS राउंड ${m.csRound} • ${m.csYou}-${m.csEnemy}`;
        telemetry.textContent = '3 राउंड जीतने पर विजय';
        csPips.classList.remove('hidden');
        const youPips = [0, 1, 2].map(i => `<i class="pip-diamond ${i < m.csYou ? 'ally' : ''}"></i>`).join('');
        const botPips = [0, 1, 2].map(i => `<i class="pip-diamond ${i < m.csEnemy ? 'enemy' : ''}"></i>`).join('');
        csPips.innerHTML = `<span>आप ${youPips}</span><span>|</span><span>${botPips} विरोधी</span>`;
        if (zoneCircle) zoneCircle.setAttribute('r', '34');
      } else if (m.mode === 'revenge') {
        modeTag.textContent = '💀 रिवेंज ड्रिल';
        telemetry.textContent = `${m.questions.length - m.qIndex} लक्ष्य शेष`;
        csPips.classList.add('hidden');
        if (zoneCircle) zoneCircle.setAttribute('r', '26');
      } else {
        modeTag.textContent = `BR • ज़ोन ${zoneIdx + 1}`;
        const alive = Math.max(2, zone.alive - m.kills);
        telemetry.textContent = `${zone.name} • ${alive} शेष`;
        csPips.classList.add('hidden');
        if (zoneCircle) zoneCircle.setAttribute('r', String(zone.radius));
      }

      const hpPct = Math.max(0, Math.min(100, Math.round((m.hp / m.maxHp) * 100)));
      const epPct = Math.max(0, Math.min(100, Math.round((m.ep / 50) * 100)));
      document.getElementById('hpFill').style.width = `${hpPct}%`;
      document.getElementById('hpText').textContent = `HP ${m.hp}`;
      document.querySelector('.hp-bar').classList.toggle('low', m.hp <= 30);

      document.getElementById('epFill').style.width = `${epPct}%`;
      document.getElementById('epText').textContent = `EP ${m.ep}`;
      document.getElementById('vestBadge').classList.toggle('hidden', !m.vestActive);

      document.getElementById('hudCoins').textContent = `🪙 ${m.coins}`;
      document.getElementById('hudScore').textContent = m.mode === 'cs' ? `⚔️ ${m.csYou}-${m.csEnemy}` : `☠️ ${m.kills}`;
      document.getElementById('streakPill').textContent = `🔥 x${m.streak}`;

      const timerEl = document.getElementById('battleTimer');
      timerEl.textContent = `${m.timeLeft}से.`;
      timerEl.classList.toggle('urgent', m.timeLeft < 4);

      document.getElementById('cnt5050').textContent = m.lifelines.fifty;
      document.getElementById('cntHint').textContent = m.lifelines.hint;
      document.getElementById('cntMedkit').textContent = m.lifelines.medkit;
      document.getElementById('btn5050').disabled = m.lifelines.fifty <= 0 || m.used5050ThisQ;
      document.getElementById('btnHint').disabled = m.lifelines.hint <= 0 || m.usedHintThisQ;
      document.getElementById('btnMedkit').disabled = m.lifelines.medkit <= 0 || m.hp >= m.maxHp;

      this._setTensionVignette(m.hp <= 30 || m.timeLeft < 4);
    }

    _updateBattleBgmMood() {
      const m = this.match;
      if (!m) return;
      const isFinalZone = m.mode === 'br' && m.qIndex >= m.questions.length - 2;
      const isMatchPoint = m.mode === 'cs' && (m.csYou === 2 || m.csEnemy === 2);
      if (m.hp <= 30 || isFinalZone || isMatchPoint) {
        window.AudioEngine.setBgmMood('tension');
      } else {
        window.AudioEngine.setBgmMood('battle');
      }
    }

    _updateStreakAura() {
      const screen = document.getElementById('screen-battle');
      screen.classList.remove('aura-tier1', 'aura-tier2', 'aura-tier3');
      const st = this.match ? this.match.streak : 0;
      if (st >= 7) screen.classList.add('aura-tier3');
      else if (st >= 5) screen.classList.add('aura-tier2');
      else if (st >= 3) screen.classList.add('aura-tier1');
    }

    _startKillFeedIfBr() {
      if (this.killFeedTimer) { clearInterval(this.killFeedTimer); this.killFeedTimer = null; }
      const ticker = document.getElementById('killFeedTicker');
      if (!this.match || this.match.mode !== 'br') {
        ticker.classList.remove('show');
        return;
      }
      const flashLine = () => {
        const lines = window.ITIHAS_DATA.killFeedLines;
        ticker.textContent = `📡 ${lines[Math.floor(Math.random() * lines.length)]}`;
        ticker.classList.add('show');
        this._schedule(() => ticker.classList.remove('show'), 2800);
      };
      flashLine();
      this.killFeedTimer = setInterval(() => {
        if (this.state === FSM.BATTLE_Q && !this.paused) flashLine();
      }, 6500);
    }

    _startQuestionTimer() {
      if (this.countdownTimer) clearInterval(this.countdownTimer);
      this.countdownTimer = setInterval(() => {
        if (this.state !== FSM.BATTLE_Q || this.paused) return;
        this.match.timeLeft--;
        this._updateBattleHud();
        if (this.match.timeLeft > 0 && this.match.timeLeft < 4) {
          window.AudioEngine.playSfx('tick');
        }
        if (this.match.timeLeft <= 0) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
          this._resolveAnswer(-1);
        }
      }, 1000);
    }

    /* ---------------- लाइफलाइन्स ---------------- */
    _use5050() {
      const m = this.match;
      if (this.state !== FSM.BATTLE_Q || m.lifelines.fifty <= 0 || m.used5050ThisQ) return;
      const q = m.questions[m.qIndex];
      const wrongIndices = [0, 1, 2, 3].filter(i => i !== q.ans);
      for (let i = wrongIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
      }
      wrongIndices.slice(0, 2).forEach(idx => {
        const btn = document.querySelector(`.opt-btn[data-opt="${idx}"]`);
        if (btn) btn.classList.add('eliminated');
      });
      m.lifelines.fifty--;
      m.used5050ThisQ = true;
      window.AudioEngine.playSfx('skill');
      this._updateBattleHud();
    }

    _useHint() {
      const m = this.match;
      if (this.state !== FSM.BATTLE_Q || m.lifelines.hint <= 0 || m.usedHintThisQ) return;
      const q = m.questions[m.qIndex];
      m.lifelines.hint--;
      m.usedHintThisQ = true;
      const hintBox = document.getElementById('hintInline');
      hintBox.textContent = `💡 संकेत: ${q.hintHi || 'प्रश्न के मुख्य शब्द पर ध्यान दें।'}`;
      hintBox.classList.remove('hidden');
      window.AudioEngine.playSfx('beep');
      this._updateBattleHud();
    }

    _useMedkit() {
      const m = this.match;
      if (this.state !== FSM.BATTLE_Q || m.lifelines.medkit <= 0 || m.hp >= m.maxHp) return;
      m.lifelines.medkit--;
      m.hp = Math.min(m.maxHp, m.hp + 35);
      window.AudioEngine.playSfx('skill');
      this._showToast('🩹 मेडकिट उपयोग किया गया: +35 HP रिकवरी!');
      this._updateBattleHud();
      this._updateBattleBgmMood();
    }

    /* ---------------- स्टेज F: कॉम्बैट निर्णय एवं ऑटो-नोट ---------------- */
    _resolveAnswer(selectedIdx) {
      if (this.state !== FSM.BATTLE_Q) return;
      if (this.countdownTimer) { clearInterval(this.countdownTimer); this.countdownTimer = null; }
      this.state = FSM.BATTLE_RESOLVE;
      window.AudioEngine.stopVoice();

      const m = this.match;
      const q = m.questions[m.qIndex];
      const host = m.currentHost;
      const isTimeout = selectedIdx === -1;
      const isCorrect = selectedIdx === q.ans;
      const isHeadshot = isCorrect && (m.timeLeft / Math.max(1, m.maxTime)) >= 0.5;

      document.querySelectorAll('.opt-btn').forEach(btn => {
        btn.disabled = true;
        const idx = Number(btn.dataset.opt);
        if (idx === q.ans) btn.classList.add('correct');
        else if (idx === selectedIdx) btn.classList.add('wrong');
      });

      const stageEl = document.getElementById('combatStage');
      let verdictType = 'correct';
      let verdictLabel = 'सही निशाना!';
      let deltaText = '';
      let dialogue = '';
      let hitstopMs = 0;

      if (isCorrect) {
        m.correct++;
        m.kills++;
        m.streak++;
        if (m.streak > m.bestStreak) m.bestStreak = m.streak;
        if (m.mode === 'cs') m.csRoundHits++;

        let coinsGain = Math.round((isHeadshot ? 30 : 18) * m.diff.coinMult);
        if (m.hero.skillKey === 'coin_boost') {
          coinsGain = Math.round(coinsGain * 1.1);
        }
        if (isHeadshot && m.hero.skillKey === 'headshot_2x_coin') {
          coinsGain *= 2;
          this._showSkillBanner('⚡ नीति कौशल: हेडशॉट पर दोगुने कॉइन!');
        }
        m.coins += coinsGain;

        this.save.stats.kills++;
        if (isHeadshot) {
          m.headshots++;
          this.save.stats.headshots++;
          this._updateBountyProgress('headshots', 1);
        }
        if (m.bestStreak > this.save.stats.bestStreak) {
          this.save.stats.bestStreak = m.bestStreak;
        }
        this._updateBountyProgress('correct', 1);
        this._updateBountyProgress('maxStreak', m.streak, true);

        if (!this.save.stats.masteredIds.includes(q.id)) {
          this.save.stats.masteredIds.push(q.id);
        }
        if (q.era && this.save.stats.eraCorrectCounts[q.era] !== undefined) {
          this.save.stats.eraCorrectCounts[q.era]++;
        }

        if (m.mode === 'revenge') {
          const prevLen = this.save.stats.mistakes.length;
          this.save.stats.mistakes = this.save.stats.mistakes.filter(id => id !== q.id);
          if (this.save.stats.mistakes.length < prevLen) {
            this.save.stats.revengeCleared++;
            this.save.stats.xp += 15;
            deltaText = '💀 कमज़ोर सवाल समाप्त! +15 XP';
          }
        }

        if (m.hero.skillKey === 'streak_heal' && m.streak > 0 && m.streak % 3 === 0) {
          m.hp = Math.min(m.maxHp, m.hp + 25);
          this._showSkillBanner('⚡ तर्क कौशल: +25 HP रिकवरी!');
          window.AudioEngine.playSfx('skill');
        } else if (m.streak === 3 && m.mode === 'br') {
          this._showToast('📦 3-स्ट्रीक एयरड्रॉप: +10 EP बोनस!');
          m.ep = Math.min(50, m.ep + 10);
        }

        stageEl.classList.remove('firing', 'enemy-hit');
        void stageEl.offsetWidth;
        stageEl.classList.add('firing', 'enemy-hit');

        if (isHeadshot) {
          verdictType = 'headshot';
          verdictLabel = '🎯 हेडशॉट!';
          if (!deltaText) deltaText = `+${coinsGain} कॉइन • तेज़ बोनस`;
          dialogue = window.ITIHAS_CHARS.pickLine(host, 'headshotLines');
          hitstopMs = 80;
          window.AudioEngine.playSfx('fire');
          this._schedule(() => window.AudioEngine.playSfx('headshot'), 55);
          this._schedule(() => window.AudioEngine.playSfx('clap'), 220);
          this._triggerHitstop(80);
          this._triggerShake('shake-punch');
          this._spawnFloatPop('हेडशॉट! -100', 'headshot');
          this._spawnParticles(window.innerWidth * 0.78, window.innerHeight * 0.25, '#f59e0b', 12, true);
        } else {
          verdictType = 'correct';
          verdictLabel = '✅ सटीक प्रहार!';
          if (!deltaText) deltaText = `+${coinsGain} कॉइन`;
          dialogue = window.ITIHAS_CHARS.pickLine(host, 'praiseLines');
          window.AudioEngine.playSfx('fire');
          this._schedule(() => window.AudioEngine.playSfx('hit'), 60);
          this._schedule(() => window.AudioEngine.playSfx('clap'), 210);
          this._triggerShake('shake-light');
          this._spawnFloatPop('सटीक! -65', 'hit');
          this._spawnParticles(window.innerWidth * 0.78, window.innerHeight * 0.25, '#10b981', 8, false);
        }
      } else {
        m.wrong++;
        m.streak = 0;

        if (!this.save.stats.mistakes.includes(q.id)) {
          this.save.stats.mistakes.push(q.id);
        }

        let rawDmg = m.diff.dmg;
        if (m.mode === 'br' && m.hero.skillKey === 'dmg_cap' && rawDmg > 20) {
          rawDmg = 20;
          this._showSkillBanner('⚡ वीर कौशल: डैमेज -20 HP तक सीमित!');
        }

        if (m.vestActive) {
          m.vestActive = false;
          verdictType = 'shield';
          verdictLabel = '🛡️ वेस्ट से बचाव!';
          deltaText = '0 HP नुकसान';
          hitstopMs = 75;
          window.AudioEngine.playSfx('shield');
          this._triggerHitstop(75);
          this._spawnFloatPop('वेस्ट सुरक्षित!', 'shield');
          this._spawnParticles(window.innerWidth * 0.22, window.innerHeight * 0.25, '#06b6d4', 10, true);
        } else {
          let rem = rawDmg;
          if (m.ep > 0) {
            const absorbed = Math.min(m.ep, rem);
            m.ep -= absorbed;
            rem -= absorbed;
          }
          m.hp = Math.max(0, m.hp - rem);

          if (m.hp === 0 && m.hero.skillKey === 'legend_revive' && !m.reviveUsed) {
            m.reviveUsed = true;
            m.hp = 15;
            this._showSkillBanner('⚡ महारथी कौशल: 15 HP पर निःशुल्क रिवाइव!');
            window.AudioEngine.playSfx('rankup');
            deltaText = '⚡ 15 HP पर रिवाइव!';
          } else {
            deltaText = `-${rawDmg} डैमेज • रिवेंज सूची में दर्ज`;
          }

          verdictType = 'wrong';
          verdictLabel = isTimeout ? '⏱️ समय समाप्त!' : '❌ निशाना चूक गया';
          window.AudioEngine.playSfx('damage');
          this._triggerShake('shake-dmg');
          this._spawnFloatPop(`-${rawDmg} HP`, 'dmg');
        }

        dialogue = window.ITIHAS_CHARS.pickLine(host, 'missLines');
      }

      safeWriteStorage(this.save);
      this._updateBattleHud();
      this._updateStreakAura();
      this._updateBattleBgmMood();

      this._schedule(() => {
        if (this.state !== FSM.BATTLE_RESOLVE) return;
        this.transitionTo(FSM.INTEL_NOTE, {
          q,
          host,
          isCorrect,
          isHeadshot,
          verdictType,
          verdictLabel,
          deltaText,
          dialogue
        });
      }, 460 + hitstopMs);
    }

    _showIntelNoteOverlay(data) {
      const { q, host, isCorrect, verdictType, verdictLabel, deltaText, dialogue } = data;
      this.match.lastOutcome = data;

      const overlay = document.getElementById('intelNoteOverlay');
      overlay.classList.remove('hidden');

      const stateClass = isCorrect ? 'state-celebrate' : 'state-alert';
      document.getElementById('intelHostPortrait').innerHTML = window.ITIHAS_CHARS.renderPortrait(host, stateClass, 'portrait-md');

      const vBadge = document.getElementById('intelVerdict');
      vBadge.className = `verdict-badge ${verdictType}`;
      vBadge.textContent = verdictLabel;

      document.getElementById('intelDelta').textContent = deltaText;
      document.getElementById('intelDialogue').textContent = dialogue;
      document.getElementById('intelCorrectAns').textContent = `✅ सही उत्तर: ${q.options[q.ans]}`;

      const sentences = q.noteHi
        .split(/(?<=[।.!?])\s+/)
        .map(s => s.trim())
        .filter(Boolean);
      if (!sentences.length) sentences.push(q.noteHi);

      const noteBox = document.getElementById('intelNoteLines');
      noteBox.innerHTML = sentences.map((s, i) => `<div class="story-line" data-line-idx="${i}">${s}</div>`).join('');

      this._syncSaveNoteBtn(q.id);

      const allLines = [dialogue, ...sentences];
      const nodes = Array.from(noteBox.querySelectorAll('.story-line'));
      window.AudioEngine.speakSentences(allLines, {
        gender: host.gender,
        onSentence: idx => {
          const noteIdx = idx - 1;
          nodes.forEach((n, i) => {
            n.classList.toggle('is-active', i === noteIdx);
            n.classList.toggle('is-done', i < noteIdx);
          });
          if (noteIdx >= 0 && nodes[noteIdx]) {
            nodes[noteIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        },
        onComplete: () => {
          nodes.forEach(n => { n.classList.remove('is-active'); n.classList.add('is-done'); });
        }
      });
    }

    _syncSaveNoteBtn(qId) {
      const btn = document.getElementById('btnSaveNote');
      const saved = this.save.stats.savedNotes.some(n => n.id === qId);
      btn.textContent = saved ? '✅ वॉल्ट में सेव है' : '📌 नोट सेव करें';
      btn.classList.toggle('btn-gold-solid', saved);
    }

    _toggleSaveCurrentNote() {
      const last = this.match && this.match.lastOutcome;
      if (!last) return;
      const q = last.q;
      const list = this.save.stats.savedNotes;
      const idx = list.findIndex(n => n.id === q.id);
      if (idx >= 0) {
        list.splice(idx, 1);
        this._showToast('नोट वॉल्ट से हटाया गया');
      } else {
        list.unshift({
          id: q.id,
          era: q.era,
          qHi: q.qHi,
          ansText: q.options[q.ans],
          noteHi: q.noteHi
        });
        this._updateBountyProgress('notesSaved', 1);
        this._showToast('📌 नोट वॉल्ट में सेव हो गया!');
      }
      safeWriteStorage(this.save);
      this._syncSaveNoteBtn(q.id);
      this._checkNewUnlocks();
    }

    _advanceAfterNote() {
      window.AudioEngine.stopVoice();
      window.AudioEngine.playSfx('tap');
      const m = this.match;
      if (!m) { this.transitionTo(FSM.LOBBY); return; }

      if (m.hp <= 0) {
        this._finishMatch(false);
        return;
      }

      m.qIndex++;

      if (m.mode === 'cs') {
        m.csRoundQ++;
        if (m.csRoundQ >= 2 || m.qIndex >= m.questions.length) {
          const wonRound = m.csRoundHits >= 1;
          if (wonRound) {
            m.csYou++;
            m.coins += 30;
            this._showToast(`⚔️ राउंड ${m.csRound} जीता! +30 कॉइन`);
          } else {
            m.csEnemy++;
            m.coins += 15;
            this._showToast(`विरोधी ने राउंड ${m.csRound} जीता (+15 कॉइन)`);
          }
          m.csRound++;
          m.csRoundQ = 0;
          m.csRoundHits = 0;

          if (m.csYou >= 3) { this._finishMatch(true); return; }
          if (m.csEnemy >= 3 || m.qIndex >= m.questions.length) {
            this._finishMatch(m.csYou >= m.csEnemy);
            return;
          }

          this.transitionTo(FSM.SHOP);
          return;
        }
      }

      if (m.qIndex >= m.questions.length) {
        this._finishMatch(true);
      } else {
        this.transitionTo(FSM.BATTLE_Q);
      }
    }

    /* ---------------- क्लैश स्क्वाड टैक्टिकल शॉप ---------------- */
    _openShopModal() {
      const m = this.match;
      document.getElementById('shopRoundSub').textContent = `स्कोर: आप ${m.csYou} - ${m.csEnemy} विरोधी • राउंड ${m.csRound} से पहले अपग्रेड खरीदें`;
      document.getElementById('shopCoins').textContent = `🪙 ${m.coins}`;

      const grid = document.getElementById('shopGrid');
      grid.innerHTML = window.ITIHAS_DATA.csShop.map(item => {
        const cantAfford = m.coins < item.cost;
        const alreadyOwned = (item.id === 'vest' && m.vestActive) || (item.id === 'medkit' && m.hp >= m.maxHp);
        return `
          <div class="shop-item">
            <div class="shop-item-info">
              <strong>${item.icon} ${item.name}</strong>
              <span class="modal-sub">${item.desc}</span>
            </div>
            <button type="button" class="btn-gold-solid" data-action="buy-item" data-item="${item.id}" ${cantAfford || alreadyOwned ? 'disabled' : ''}>
              ${alreadyOwned ? 'तैयार' : `🪙 ${item.cost}`}
            </button>
          </div>
        `;
      }).join('');

      document.getElementById('modal-shop').classList.remove('hidden');
    }

    _buyShopItem(itemId) {
      const m = this.match;
      const item = window.ITIHAS_DATA.csShop.find(i => i.id === itemId);
      if (!item || m.coins < item.cost) return;

      m.coins -= item.cost;
      if (itemId === 'vest') m.vestActive = true;
      else if (itemId === 'medkit') m.hp = Math.min(m.maxHp, m.hp + 40);
      else if (itemId === 'scope') m.lifelines.fifty++;
      else if (itemId === 'chrono') m.chronoBonusNext += 5;

      window.AudioEngine.playSfx('coin');
      this._showToast(`${item.icon} ${item.name} सक्रिय हो गया!`);
      this._openShopModal();
    }

    /* ---------------- स्टेज G: ट्रेनिंग ग्राउंड ---------------- */
    _enterTraining() {
      const pack = window.ITIHAS_DATA.getActivePack();
      const pills = document.getElementById('trainEraPills');
      pills.innerHTML = pack.eras.map(e => `
        <button type="button" class="btn-chip ${this.training.era === e.id ? 'btn-gold' : ''}" data-action="train-era" data-era="${e.id}">${e.short}</button>
      `).join('');

      this.training.deck = this.training.era === 'all'
        ? [...pack.oneLiners]
        : pack.oneLiners.filter(o => o.era === this.training.era);
      this.training.index = 0;

      const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);
      const hitXp = hero.skillKey === 'training_xp' ? 25 : 10;
      document.getElementById('trainBonusTag').textContent = hero.skillKey === 'training_xp' ? '+25 XP (शब्द बोनस!)' : '+10 XP';
      document.getElementById('rangePop').textContent = `+${hitXp} XP`;
      this._renderTrainingCard();
    }

    _renderTrainingCard() {
      const deck = this.training.deck;
      if (!deck.length) return;
      if (this.training.index < 0) this.training.index = deck.length - 1;
      if (this.training.index >= deck.length) this.training.index = 0;

      const card = deck[this.training.index];
      const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);

      document.getElementById('trainSessionHits').textContent = this.training.sessionHits;
      document.getElementById('trainSessionXp').textContent = `+${this.training.sessionXp}`;
      document.getElementById('trainDeckCount').textContent = `कार्ड ${this.training.index + 1} / ${deck.length}`;
      document.getElementById('trainCardEra').textContent = getEraName(card.era);
      document.getElementById('trainCardTitle').textContent = card.title;
      document.getElementById('btnAutoNext').textContent = `ऑटो-नेक्स्ट: ${this.training.autoNext ? 'चालू' : 'बंद'}`;

      const box = document.getElementById('trainLinesBox');
      box.innerHTML = card.lines.map((l, i) => `<div class="story-line" data-line-idx="${i}">${l}</div>`).join('');

      this._playSentenceHighlight(box, card.lines, hero.gender, () => {
        if (this.state === FSM.TRAINING && this.training.autoNext) {
          this._schedule(() => {
            if (this.state === FSM.TRAINING && this.training.autoNext) {
              this.training.index++;
              this._renderTrainingCard();
            }
          }, 800);
        }
      });
    }

    _trainingHitTarget() {
      if (this.state !== FSM.TRAINING) return;
      const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);
      const isShabd = hero.skillKey === 'training_xp';
      const gain = isShabd ? 25 : 10;

      this.training.sessionHits++;
      this.training.sessionXp += gain;
      this.save.stats.drills++;
      this.save.stats.xp += gain;
      this._updateBountyProgress('drills', 1);
      safeWriteStorage(this.save);

      document.getElementById('trainSessionHits').textContent = this.training.sessionHits;
      document.getElementById('trainSessionXp').textContent = `+${this.training.sessionXp}`;

      const target = document.getElementById('rangeTarget');
      const pop = document.getElementById('rangePop');
      target.classList.add('hit-pulse');
      pop.classList.remove('show');
      void pop.offsetWidth;
      pop.textContent = `+${gain} XP`;
      pop.classList.add('show');
      this._schedule(() => target.classList.remove('hit-pulse'), 130);

      window.AudioEngine.playSfx('hit');
      const rect = target.getBoundingClientRect();
      this._spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, '#f59e0b', 9, false);

      if (isShabd && this.training.sessionHits === 1) {
        this._showSkillBanner('⚡ शब्द कौशल: +15 अतिरिक्त ट्रेनिंग XP!');
      }

      this._checkNewUnlocks(true);
    }

    /* ---------------- स्टेज H: मैच परिणाम, रैंक-अप एवं अनलॉक ---------------- */
    _finishMatch(victory) {
      const m = this.match;
      const prevRank = this._getRank(this.save.stats.xp);

      const baseXp = m.correct * 20;
      const hsXp = m.headshots * 12;
      const winBonus = victory ? 50 : 15;
      const diffMult = m.diff.xpMult;
      let totalXp = Math.round((baseXp + hsXp + winBonus) * diffMult);
      let maharathiBonus = 0;
      if (m.hero.skillKey === 'legend_revive') {
        maharathiBonus = Math.round(totalXp * 0.15);
        totalXp += maharathiBonus;
      }

      this.save.stats.xp += totalXp;
      if (victory && (m.mode === 'br' || m.mode === 'cs')) {
        this.save.stats.wins++;
        this._updateBountyProgress('wins', 1);
      }

      const newRank = this._getRank(this.save.stats.xp);
      const rankedUp = newRank.id !== prevRank.id;
      safeWriteStorage(this.save);

      this._checkNewUnlocks(false);

      this.transitionTo(FSM.RESULT, {
        victory,
        totalXp,
        baseXp,
        hsXp,
        winBonus,
        maharathiBonus,
        rankedUp,
        newRank
      });
    }

    _renderResult(res) {
      const m = this.match;
      const banner = document.getElementById('resBanner');
      banner.classList.toggle('defeat', !res.victory);
      if (m.mode === 'revenge') {
        banner.textContent = res.victory ? '💀 रिवेंज ड्रिल पूर्ण!' : 'रिवेंज अभ्यास समाप्त';
      } else if (m.mode === 'cs') {
        banner.textContent = res.victory ? `🏆 क्लैश स्क्वाड विजय (${m.csYou}-${m.csEnemy})` : `पराजय (${m.csYou}-${m.csEnemy})`;
      } else {
        banner.textContent = res.victory ? '🏆 महाविजय! ज़ोन फ़तह किया' : 'अच्छा प्रयास — अगली बार जीत पक्की!';
      }

      const rankBox = document.getElementById('resRankUp');
      if (res.rankedUp) {
        rankBox.textContent = `🎉 नई रैंक अनलॉक! ${res.newRank.icon} ${res.newRank.name} हासिल की!`;
        rankBox.classList.remove('hidden');
        window.AudioEngine.playSfx('rankup');
        this._spawnParticles(window.innerWidth / 2, window.innerHeight * 0.3, '#f59e0b', 14, true);
      } else {
        rankBox.classList.add('hidden');
        if (res.victory) {
          window.AudioEngine.playSfx('rankup');
          this._spawnParticles(window.innerWidth / 2, window.innerHeight * 0.3, '#10b981', 12, false);
        }
      }

      const totalAttempted = Math.max(1, m.correct + m.wrong);
      const acc = Math.round((m.correct / totalAttempted) * 100);
      document.getElementById('resPrimaryLabel').textContent = m.mode === 'cs' ? 'राउंड स्कोर' : 'किल्स';
      document.getElementById('resPrimaryVal').textContent = m.mode === 'cs' ? `${m.csYou}-${m.csEnemy}` : m.kills;
      document.getElementById('resAccVal').textContent = `${acc}%`;
      document.getElementById('resStreakVal').textContent = `x${m.bestStreak}`;

      const xpEl = document.getElementById('resXpVal');
      this._animateCounter(xpEl, 0, res.totalXp, '+', '');

      const parts = [
        `सही उत्तर: +${res.baseXp}`,
        `हेडशॉट (${m.headshots}): +${res.hsXp}`,
        `${res.victory ? 'विजय बोनस' : 'प्रयास बोनस'}: +${res.winBonus}`,
        `स्तर गुणक: ${m.diff.xpMult}x`
      ];
      if (res.maharathiBonus > 0) parts.push(`⚡ महारथी +15%: +${res.maharathiBonus}`);
      document.getElementById('resXpBreakdown').innerHTML = parts.map(p => `<span>• ${p}</span>`).join('');

      document.getElementById('btnResultRevenge').classList.toggle('hidden', this.save.stats.mistakes.length === 0);

      if (this.pendingUnlocks.length > 0) {
        this._schedule(() => {
          if (this.state === FSM.RESULT) this.transitionTo(FSM.UNLOCK_REVEAL);
        }, 900);
      }
    }

    _checkNewUnlocks(showImmediately = false) {
      const newlyUnlocked = [];
      window.ITIHAS_CHARS.list.forEach(c => {
        if (!this.save.unlockedChars.includes(c.id) && window.ITIHAS_CHARS.isUnlocked(c, this.save.stats)) {
          this.save.unlockedChars.push(c.id);
          newlyUnlocked.push(c);
        }
      });
      if (newlyUnlocked.length) {
        safeWriteStorage(this.save);
        this.pendingUnlocks.push(...newlyUnlocked);
        if (showImmediately) this._showNextUnlockReveal();
      }
    }

    _showNextUnlockReveal() {
      if (!this.pendingUnlocks.length) {
        document.getElementById('modal-unlock').classList.add('hidden');
        return;
      }
      const c = this.pendingUnlocks.shift();
      this.activeUnlockChar = c;

      document.getElementById('unlockPortraitWrap').innerHTML = window.ITIHAS_CHARS.renderPortrait(c, 'state-celebrate', 'portrait-xl');
      document.getElementById('unlockName').textContent = c.name;
      document.getElementById('unlockRole').textContent = c.role;
      document.getElementById('unlockSkill').textContent = `⚡ ${c.skillTitle}: ${c.skillDesc}`;
      document.getElementById('modal-unlock').classList.remove('hidden');

      window.AudioEngine.playSfx('unlock');
      this._spawnParticles(window.innerWidth / 2, window.innerHeight * 0.4, c.accent, 14, true);
      window.AudioEngine.speak(c.unlockLine, { gender: c.gender });
    }

    /* ---------------- मोडल प्रबंधन ---------------- */
    _closeAllModals() {
      document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    }

    _openHeroesModal() {
      const grid = document.getElementById('heroesGrid');
      grid.innerHTML = window.ITIHAS_CHARS.list.map(c => {
        const unlocked = this.save.unlockedChars.includes(c.id) || window.ITIHAS_CHARS.isUnlocked(c, this.save.stats);
        if (unlocked && !this.save.unlockedChars.includes(c.id)) this.save.unlockedChars.push(c.id);
        const equipped = this.save.equippedChar === c.id;
        const prog = window.ITIHAS_CHARS.getUnlockProgress(c, this.save.stats);
        const genderLabel = c.gender === 'F' ? 'महिला' : 'पुरुष';
        return `
          <div class="roster-card ${equipped ? 'equipped' : ''} ${unlocked ? '' : 'locked'}">
            <div class="roster-top">
              ${window.ITIHAS_CHARS.renderPortrait(c, equipped ? 'state-idle' : '', 'portrait-md')}
              <div>
                <strong>${c.name} (${genderLabel})</strong>
                <div class="modal-sub">${c.role}</div>
              </div>
            </div>
            <div class="roster-skill">⚡ <strong>${c.skillTitle}:</strong> ${c.skillDesc}</div>
            ${unlocked
              ? `<button type="button" class="${equipped ? 'btn-gold-solid' : 'btn-secondary'}" data-action="equip-hero" data-hero="${c.id}" ${equipped ? 'disabled' : ''}>${equipped ? '✓ चयनित' : 'इस योद्धा को चुनें'}</button>`
              : `<div>
                   <div class="modal-sub">अनलॉक शर्त: ${c.unlock.label} (${prog.current}/${prog.target})</div>
                   <div class="prog-track"><i style="width:${prog.pct}%"></i></div>
                 </div>`
            }
          </div>
        `;
      }).join('');
      document.getElementById('modal-heroes').classList.remove('hidden');
    }

    _openBountiesModal() {
      this._syncDailyAndStreak();
      document.getElementById('bountyDateLabel').textContent = `दिनांक: ${this.save.daily.date} • प्रतिदिन स्वतः नए लक्ष्य`;
      const list = document.getElementById('bountyList');
      list.innerHTML = this.save.daily.items.map(b => {
        const done = b.progress >= b.target;
        return `
          <div class="bounty-row">
            <div style="flex:1">
              <strong>${b.icon} ${b.title}</strong>
              <div class="modal-sub">प्रगति: ${b.progress} / ${b.target} • इनाम: +${b.rewardXp} XP</div>
              <div class="prog-track" style="margin-top:4px"><i style="width:${Math.round((b.progress / b.target) * 100)}%"></i></div>
            </div>
            <button type="button" class="${done && !b.claimed ? 'btn-gold-solid' : 'btn-secondary'}"
                    data-action="claim-bounty" data-bounty="${b.id}" ${!done || b.claimed ? 'disabled' : ''}>
              ${b.claimed ? '✓ प्राप्त' : done ? `इनाम लें +${b.rewardXp}` : 'जारी है'}
            </button>
          </div>
        `;
      }).join('');
      document.getElementById('modal-bounties').classList.remove('hidden');
    }

    _claimBounty(id) {
      const b = this.save.daily.items.find(x => x.id === id);
      if (!b || b.claimed || b.progress < b.target) return;
      b.claimed = true;
      this.save.stats.xp += b.rewardXp;
      safeWriteStorage(this.save);
      window.AudioEngine.playSfx('rankup');
      this._showToast(`🎯 दैनिक लक्ष्य पूर्ण: +${b.rewardXp} XP प्राप्त!`);
      this._openBountiesModal();
      this._renderLobby();
      this._checkNewUnlocks(true);
    }

    _openNotesModal() {
      if (this.state === FSM.BATTLE_Q) this.paused = true;
      const list = document.getElementById('notesList');
      const notes = this.save.stats.savedNotes;
      if (!notes.length) {
        list.innerHTML = `<div class="modal-sub" style="padding:16px;text-align:center">अभी कोई नोट सेव नहीं है। बैटल के बाद "📌 नोट सेव करें" बटन दबाएँ ताकि परीक्षा रिवीजन के लिए यहाँ सुरक्षित रहें।</div>`;
      } else {
        list.innerHTML = notes.map((n, i) => `
          <div class="note-item">
            <div class="note-item-head">
              <span>${getEraName(n.era)} • ${n.qHi}</span>
            </div>
            <div class="note-item-body"><strong>सही उत्तर:</strong> ${n.ansText}<br>${n.noteHi}</div>
            <div class="note-item-actions">
              <button type="button" class="btn-chip" data-action="speak-saved-note" data-idx="${i}">🔊 सुनें</button>
              <button type="button" class="btn-danger" data-action="delete-saved-note" data-idx="${i}">हटाएँ</button>
            </div>
          </div>
        `).join('');
      }
      document.getElementById('modal-notes').classList.remove('hidden');
    }

    _openSettingsModal() {
      const s = this.save.settings;
      document.getElementById('setVoiceOn').checked = s.voiceOn;
      document.getElementById('setVoiceVol').value = s.voiceVol;
      document.getElementById('setSfxOn').checked = s.sfxOn;
      document.getElementById('setSfxVol').value = s.sfxVol;
      document.getElementById('setBgmOn').checked = s.bgmOn;
      document.getElementById('setBgmVol').value = s.bgmVol;
      document.getElementById('setLiteGfx').checked = s.liteGfx;
      document.getElementById('setShakeOn').checked = s.shakeOn;
      document.getElementById('setHapticsOn').checked = s.hapticsOn;
      document.getElementById('setHybridAudio').checked = s.hybridAudio;
      document.getElementById('modal-settings').classList.remove('hidden');
    }

    _pauseActiveBattle(showModal = true) {
      if (this.state !== FSM.BATTLE_Q && this.state !== FSM.INTEL_NOTE) return;
      this.paused = true;
      window.AudioEngine.stopVoice();
      window.AudioEngine.pauseBgm(true);
      if (showModal) document.getElementById('modal-pause').classList.remove('hidden');
    }

    _resumeActiveBattle() {
      this.paused = false;
      document.getElementById('modal-pause').classList.add('hidden');
      window.AudioEngine.pauseBgm(false);
    }

    /* ---------------- बैकअप एक्सपोर्ट / इम्पोर्ट ---------------- */
    _exportSaveJson() {
      try {
        const blob = new Blob([JSON.stringify(this.save, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `itihas-arena-v2-backup-${getTodayKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        this._showToast('⬇ बैकअप JSON फ़ाइल डाउनलोड हो गई!');
      } catch (e) {
        this._showToast('इस ब्राउज़र में बैकअप डाउनलोड नहीं हो सका।');
      }
    }

    _importSaveJson(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.stats) throw new Error('Invalid backup format');
          this.save = mergeSave(createDefaultSave(), parsed);
          safeWriteStorage(this.save);
          this._applySettingsToRuntime();
          this._closeAllModals();
          this._renderLobby();
          this._showToast('✅ प्रगति बैकअप सफलतापूर्वक लोड हो गया!');
        } catch (e) {
          this._showToast('❌ यह सही JSON बैकअप फ़ाइल नहीं है।');
        }
      };
      reader.readAsText(file);
    }

    /* ---------------- डायरेक्टर विज़ुअल इफ़ेक्ट्स ---------------- */
    _setTensionVignette(active) {
      const el = document.getElementById('tensionVignette');
      if (el) el.classList.toggle('active', !!active && !this.save.settings.liteGfx);
    }

    _triggerShake(cls) {
      if (!this.save.settings.shakeOn || this.save.settings.liteGfx) return;
      const shell = document.getElementById('appShell');
      shell.classList.remove('shake-light', 'shake-punch', 'shake-dmg');
      void shell.offsetWidth;
      shell.classList.add(cls);
    }

    _triggerHitstop(ms) {
      if (this.save.settings.liteGfx) return;
      const shell = document.getElementById('appShell');
      shell.classList.add('hitstop-freeze');
      setTimeout(() => shell.classList.remove('hitstop-freeze'), ms);
    }

    _spawnFloatPop(text, cls) {
      const layer = document.getElementById('floatDmgLayer');
      if (!layer) return;
      const el = document.createElement('div');
      el.className = `float-pop ${cls}`;
      el.textContent = text;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    _spawnParticles(x, y, color, count = 10, withRing = false) {
      if (this.save.settings.liteGfx) return;
      const layer = document.getElementById('fxLayer');
      if (!layer) return;

      if (withRing) {
        const ring = document.createElement('div');
        ring.className = 'fx-ring';
        ring.style.left = `${x}px`;
        ring.style.top = `${y}px`;
        ring.style.borderColor = color;
        layer.appendChild(ring);
        setTimeout(() => ring.remove(), 460);
      }

      for (let i = 0; i < count; i++) {
        const sp = document.createElement('div');
        sp.className = 'fx-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4);
        const dist = 28 + Math.random() * 44;
        sp.style.left = `${x}px`;
        sp.style.top = `${y}px`;
        sp.style.background = color;
        sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
        layer.appendChild(sp);
        setTimeout(() => sp.remove(), 600);
      }
    }

    _showSkillBanner(msg) {
      const el = document.getElementById('skillBanner');
      if (!el) return;
      if (this.skillTimer) clearTimeout(this.skillTimer);
      el.textContent = msg;
      el.classList.add('show');
      this.skillTimer = setTimeout(() => el.classList.remove('show'), 1450);
    }

    _showToast(msg) {
      const el = document.getElementById('toastBar');
      if (!el) return;
      if (this.toastTimer) clearTimeout(this.toastTimer);
      el.textContent = msg;
      el.classList.add('show');
      this.toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
    }

    _animateCounter(el, from, to, prefix = '', suffix = '') {
      const start = performance.now();
      const dur = 520;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        const val = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        el.textContent = `${prefix}${val}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    async _requestRotateFullscreen() {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch (_) {
        this._showToast('बेहतरीन 16:9 व्यू के लिए फ़ोन को लैंडस्केप में घुमाएँ!');
      }
    }

    async _toggleFullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      } catch (_) {}
    }

    /* ---------------- केंद्रीय इवेंट डेलीगेशन एवं ऑटो-पॉज़ ---------------- */
    _bindGlobalEvents() {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          window.AudioEngine.stopVoice();
          window.AudioEngine.pauseBgm(true);
          if (this.state === FSM.BATTLE_Q) {
            this._pauseActiveBattle(true);
          }
        } else {
          if (this.state !== FSM.BATTLE_Q || !this.paused) {
            window.AudioEngine.pauseBgm(false);
          }
        }
      });

      const bindSetting = (id, key, isRange = false) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          this.save.settings[key] = isRange ? parseFloat(el.value) : el.checked;
          safeWriteStorage(this.save);
          this._applySettingsToRuntime();
        });
      };
      bindSetting('setVoiceOn', 'voiceOn');
      bindSetting('setVoiceVol', 'voiceVol', true);
      bindSetting('setSfxOn', 'sfxOn');
      bindSetting('setSfxVol', 'sfxVol', true);
      bindSetting('setBgmOn', 'bgmOn');
      bindSetting('setBgmVol', 'bgmVol', true);
      bindSetting('setLiteGfx', 'liteGfx');
      bindSetting('setShakeOn', 'shakeOn');
      bindSetting('setHapticsOn', 'hapticsOn');
      bindSetting('setHybridAudio', 'hybridAudio');

      const importInput = document.getElementById('importFileInput');
      if (importInput) {
        importInput.addEventListener('change', e => {
          const f = e.target.files && e.target.files[0];
          this._importSaveJson(f);
          importInput.value = '';
        });
      }

      document.addEventListener('click', e => {
        const target = e.target.closest('[data-action]');
        if (!target || target.disabled) return;
        const action = target.dataset.action;

        switch (action) {
          case 'rotate-full':
            this._requestRotateFullscreen();
            break;
          case 'toggle-fullscreen':
            this._toggleFullscreen();
            break;
          case 'toggle-bgm':
            this.save.settings.bgmOn = !this.save.settings.bgmOn;
            safeWriteStorage(this.save);
            this._applySettingsToRuntime();
            this._showToast(this.save.settings.bgmOn ? '🎵 संगीत चालू' : '🔇 संगीत बंद');
            break;

          case 'set-mode':
            window.AudioEngine.playSfx('tap');
            this.save.mode = target.dataset.mode;
            safeWriteStorage(this.save);
            this._renderLobby();
            break;
          case 'set-era':
            window.AudioEngine.playSfx('tap');
            this.save.era = target.dataset.era;
            safeWriteStorage(this.save);
            this._renderLobby();
            break;
          case 'set-diff':
            window.AudioEngine.playSfx('tap');
            this.save.difficulty = target.dataset.diff;
            safeWriteStorage(this.save);
            this._renderLobby();
            break;
          case 'start-mission':
            this._startSelectedMission();
            break;

          case 'open-heroes':
            window.AudioEngine.playSfx('tap');
            this._openHeroesModal();
            break;
          case 'equip-hero':
            this.save.equippedChar = target.dataset.hero;
            safeWriteStorage(this.save);
            window.AudioEngine.playSfx('skill');
            this._openHeroesModal();
            this._renderLobby();
            break;
          case 'open-bounties':
            window.AudioEngine.playSfx('tap');
            this._openBountiesModal();
            break;
          case 'claim-bounty':
            this._claimBounty(target.dataset.bounty);
            break;
          case 'open-notes':
            window.AudioEngine.playSfx('tap');
            this._openNotesModal();
            break;
          case 'speak-saved-note': {
            const note = this.save.stats.savedNotes[Number(target.dataset.idx)];
            if (note) {
              const hero = window.ITIHAS_CHARS.getById(this.save.equippedChar);
              window.AudioEngine.speak(`${note.ansText}। ${note.noteHi}`, { gender: hero.gender });
            }
            break;
          }
          case 'delete-saved-note':
            this.save.stats.savedNotes.splice(Number(target.dataset.idx), 1);
            safeWriteStorage(this.save);
            this._openNotesModal();
            if (this.state === FSM.LOBBY) this._renderLobby();
            break;
          case 'open-settings':
            window.AudioEngine.playSfx('tap');
            this._openSettingsModal();
            break;
          case 'close-modal':
            window.AudioEngine.playSfx('tap');
            window.AudioEngine.stopVoice();
            this._closeAllModals();
            if (this.state === FSM.BATTLE_Q) this.paused = false;
            break;

          case 'export-save':
            this._exportSaveJson();
            break;
          case 'trigger-import':
            document.getElementById('importFileInput').click();
            break;
          case 'reset-save':
            if (window.confirm('क्या आप सच में अपना सारा XP, नोट्स और अनलॉक डेटा रीसेट करना चाहते हैं?')) {
              this.save = createDefaultSave();
              this._syncDailyAndStreak();
              safeWriteStorage(this.save);
              this._applySettingsToRuntime();
              this._closeAllModals();
              this.transitionTo(FSM.LOBBY);
              this._showToast('प्रगति रीसेट हो गई।');
            }
            break;

          case 'brief-replay':
            this._renderBriefing();
            break;
          case 'brief-skip':
            window.AudioEngine.playSfx('tap');
            this.transitionTo(FSM.FACEOFF);
            break;
          case 'brief-to-story':
            window.AudioEngine.playSfx('tap');
            this.transitionTo(FSM.INTRO_STORY);
            break;
          case 'story-replay':
            this._renderStory();
            break;
          case 'story-to-faceoff':
            window.AudioEngine.playSfx('tap');
            this.transitionTo(FSM.FACEOFF);
            break;

          case 'skip-faceoff':
            if (this.state === FSM.FACEOFF) this.transitionTo(FSM.LAUNCH);
            break;
          case 'skip-launch':
            if (this.state === FSM.LAUNCH) this.transitionTo(FSM.BATTLE_Q);
            break;

          case 'answer':
            this._resolveAnswer(Number(target.dataset.opt));
            break;
          case 'use-5050':
            this._use5050();
            break;
          case 'use-hint':
            this._useHint();
            break;
          case 'use-medkit':
            this._useMedkit();
            break;
          case 'pause-battle':
            this._pauseActiveBattle(true);
            break;
          case 'resume-battle':
            this._resumeActiveBattle();
            break;
          case 'toggle-save-note':
            this._toggleSaveCurrentNote();
            break;
          case 'replay-note':
            if (this.match && this.match.lastOutcome) {
              this._showIntelNoteOverlay(this.match.lastOutcome);
            }
            break;
          case 'next-question':
            this._advanceAfterNote();
            break;

          case 'buy-item':
            this._buyShopItem(target.dataset.item);
            break;
          case 'shop-continue':
            window.AudioEngine.playSfx('tap');
            document.getElementById('modal-shop').classList.add('hidden');
            this.transitionTo(FSM.FACEOFF);
            break;

          case 'train-era':
            window.AudioEngine.playSfx('tap');
            this.training.era = target.dataset.era;
            this._enterTraining();
            break;
          case 'training-hit':
            this._trainingHitTarget();
            break;
          case 'train-prev':
            window.AudioEngine.playSfx('tap');
            this.training.index--;
            this._renderTrainingCard();
            break;
          case 'train-next':
            window.AudioEngine.playSfx('tap');
            this.training.index++;
            this._renderTrainingCard();
            break;
          case 'train-replay':
            this._renderTrainingCard();
            break;
          case 'train-toggle-auto':
            this.training.autoNext = !this.training.autoNext;
            document.getElementById('btnAutoNext').textContent = `ऑटो-नेक्स्ट: ${this.training.autoNext ? 'चालू' : 'बंद'}`;
            break;

          case 'replay-mission':
            this._startSelectedMission();
            break;
          case 'start-revenge-now':
            this.save.mode = 'revenge';
            this._startSelectedMission();
            break;
          case 'unlock-equip':
            if (this.activeUnlockChar) {
              this.save.equippedChar = this.activeUnlockChar.id;
              safeWriteStorage(this.save);
              this._showToast(`⚡ ${this.activeUnlockChar.name} चुन लिया गया!`);
            }
            this._showNextUnlockReveal();
            break;
          case 'unlock-continue':
            window.AudioEngine.stopVoice();
            this._showNextUnlockReveal();
            break;

          case 'exit-to-lobby':
            window.AudioEngine.playSfx('tap');
            this.transitionTo(FSM.LOBBY);
            break;
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.ITIHAS_GAME = new ItihasGame();
  });
})();
