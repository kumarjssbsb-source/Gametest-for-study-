/* ==========================================================================
   ITIHAS ARENA v2 — 10 ORIGINAL SCHOLAR-WARRIOR CHARACTERS
   Exact asset paths (.webp.png) with graceful glowing initial-badge fallback.
   ========================================================================== */

(function () {
  'use strict';

  const CHARACTERS = [
    {
      id: 'aarav',
      name: 'Aarav',
      gender: 'M',
      role: 'Starter • Balanced Vanguard',
      skillKey: 'coin_boost',
      skillTitle: 'Tactical Yield',
      skillDesc: '+10% Coins har sahi hit par',
      accent: '#f59e0b',
      initial: 'AA',
      img: 'assets/chars/aarav.webp.png',
      unlock: { type: 'free', value: 0, label: 'Free Starter' },
      askOpeners: [
        'Aarav poochh raha hai — target lock karo:',
        'Aarav ne radar par naya sawal pakda hai:',
        'Aarav ready hai, is sawal ka sahi jawab do:',
        'Aarav bol raha hai — shaant dimaag se chuno:'
      ],
      praiseLines: [
        'Shabash! Ekdum clean hit tha.',
        'Bahut badhiya! Isi tarah focus bana kar rakho.',
        'Sahi nishana! Agle target ke liye ready raho.',
        'Solid answer! Mission bilkul track par hai.'
      ],
      headshotLines: [
        'HEADSHOT! Kya zabardast speed aur accuracy thi!',
        'Direct headshot! Exam hall me bhi yahi tezi chahiye!',
        'Boom! Ekdum bullet-fast headshot mara tumne!',
        'Lajawab headshot! Rival squad hil gaya!'
      ],
      missLines: [
        'Koi baat nahi, niche ka note dhyan se padho — agli baar pakka sahi hoga.',
        'Halka sa miss ho gaya! Is point ko Revenge list me lock kar liya hai.',
        'Ghabrao mat, asli yoddha galti se hi tez banta hai.',
        'Close tha! Ab is fact ko dimaag me hamesha ke liye baitha lo.'
      ],
      unlockLine: 'Aarav squad lead karne ke liye taiyaar hai!'
    },
    {
      id: 'kavya',
      name: 'Kavya',
      gender: 'F',
      role: 'Objective Sniper • MCQ Master',
      skillKey: 'extra_5050',
      skillTitle: 'Precision Scope',
      skillDesc: '+1 extra 50-50 lifeline har match me',
      accent: '#06b6d4',
      initial: 'KV',
      img: 'assets/chars/kavya.webp.png',
      unlock: { type: 'xp', value: 300, label: '300 XP' },
      askOpeners: [
        'Kavya poochh rahi hai — scope set hai:',
        'Kavya ka sniper MCQ target samne hai:',
        'Kavya poochh rahi hai — galat options hatao aur chuno:',
        'Kavya ne precision sawal lock kiya hai:'
      ],
      praiseLines: [
        'Perfect shot! Tumhari clarity kamal ki hai.',
        'Bahut sundar jawab! Ekdum textbook precision.',
        'Sahi pakda! Isi confidence ke saath aage badho.',
        'Brilliant! Ek aur MCQ tumhari jeb me.'
      ],
      headshotLines: [
        'SNIPER HEADSHOT! Palk jhapkte hi target dher!',
        'Kya baat hai! Pure 100% sniper accuracy!',
        'Direct bullseye headshot! Tum unstoppable lag rahe ho!',
        'Superfast headshot! Objective exam tumhara hai!'
      ],
      missLines: [
        'Koi baat nahi, options me thoda trap tha. Note suno aur lock karo.',
        'Miss ho gaya, par ab yeh trap tumhe kabhi nahi fasa payega.',
        'Relax! Har galat MCQ ek naya weapon ban jata hai.',
        'Thoda sa chook gaye — chalo note se isko crystal-clear karte hain.'
      ],
      unlockLine: 'Kavya unlock ho chuki hai! Ab har match me extra 50-50 scope milega.'
    },
    {
      id: 'sutra',
      name: 'Sutra',
      gender: 'M',
      role: 'Formula Alchemist • Time Control',
      skillKey: 'extra_time',
      skillTitle: 'Chrono Field',
      skillDesc: '+4s extra timer har sawal par',
      accent: '#8b5cf6',
      initial: 'SU',
      img: 'assets/chars/sutra.webp.png',
      unlock: { type: 'kills', value: 150, label: '150 Kills' },
      askOpeners: [
        'Sutra poochh raha hai — waqt tumhare haath me hai:',
        'Sutra ne chrono-clock set ki hai, jawab do:',
        'Sutra poochh raha hai — logic lagao aur chuno:',
        'Sutra ka agla formula-level sawal:'
      ],
      praiseLines: [
        'Ekdum sateek! Samay aur gyan dono ka sahi istemal.',
        'Bahut khoob! Tumhara logic bilkul clean chal raha hai.',
        'Sahi jawab! Chrono flow tootne mat dena.',
        'Shandar! Isi rhythm me exam clear hoga.'
      ],
      headshotLines: [
        'TIME-FREEZE HEADSHOT! Timer ko hilne ka mauka bhi nahi diya!',
        'Zabardast! Itni tez calculation aur recall!',
        'Instant headshot! Samay bhi tumhari raftaar ke aage jhuk gaya!',
        'Blazing headshot! Perfect timing!'
      ],
      missLines: [
        'Koi baat nahi, waqt le kar note samajh lo — concept pakka ho jayega.',
        'Thoda slip ho gaya! Agli baar is sawal par pakka headshot hoga.',
        'Galti record ho gayi hai — Revenge Drill me iska hisab barabar karna.',
        'Shaant raho, note sunte hi poori kahani clear ho jayegi.'
      ],
      unlockLine: 'Sutra unlock ho gaya hai! Ab har sawal par chaar second extra milenge.'
    },
    {
      id: 'itihas',
      name: 'Itihas',
      gender: 'M',
      role: 'History Tactician • Year Hint',
      skillKey: 'q1_hint',
      skillTitle: 'Archive Intel',
      skillDesc: 'Q1 par auto free Hint unlock',
      accent: '#eab308',
      initial: 'IT',
      img: 'assets/chars/itihas.webp.png',
      unlock: { type: 'drills', value: 20, label: '20 Drills' },
      askOpeners: [
        'Itihas poochh raha hai — purane abhilekh kholo:',
        'Itihas ne gupt archive se sawal nikala hai:',
        'Itihas poochh raha hai — yug aur tarikh pehchano:',
        'Itihas ka tactical chronicle sawal:'
      ],
      praiseLines: [
        'Wah! Itihas ki gehri samajh dikh rahi hai.',
        'Sahi pehchana! Tarikh aur ghatna dono pakke hain.',
        'Ekdum darust! Abhilekh me tumhari jeet darj hui.',
        'Bahut badhiya! Aise hi itihas par raaj karo.'
      ],
      headshotLines: [
        'HISTORIC HEADSHOT! Yeh shot itihas ke pannon me likha jayega!',
        'Adbhut headshot! Ek pal me sahi yug pakad liya!',
        'Master Tactician headshot! Koi shak nahi!',
        'Shandar! Itni tez smriti shakti kamaal hai!'
      ],
      missLines: [
        'Koi chinta nahi — itihas kahani se yaad hota hai, note dhyan se suno.',
        'Yeh tarikh thodi uljhan wali thi, ab hamesha yaad rahegi.',
        'Har haar me ek sabak chhupa hota hai — chalo Intel Note dekhte hain.',
        'Abhi miss hua, par exam me yahi sawal tumhara plus point banega.'
      ],
      unlockLine: 'Itihas unlock ho gaya hai! Ab har mission ke pehle sawal par muft intel hint milega.'
    },
    {
      id: 'veer',
      name: 'Veer',
      gender: 'M',
      role: 'Long-Answer Guardian • Shield Tank',
      skillKey: 'dmg_cap',
      skillTitle: 'Iron Aegis',
      skillDesc: 'BR me wrong damage max -20 HP cap',
      accent: '#10b981',
      initial: 'VR',
      img: 'assets/chars/veer.webp.png',
      unlock: { type: 'wins', value: 2, label: '2 Wins' },
      askOpeners: [
        'Veer poochh raha hai — dhaal uthao aur jawab do:',
        'Veer morche par khada hai, agla sawal lo:',
        'Veer poochh raha hai — himmat aur dhyan se chuno:',
        'Veer ka frontline combat sawal:'
      ],
      praiseLines: [
        'Dumdaar jawab! Frontline bilkul mazboot hai.',
        'Shabash yoddha! Dushman ko peeche dhakel diya.',
        'Badiya! Isi josh ke saath aakhiri zone tak jao.',
        'Solid hit! Tumhara defense aur attack dono top hain.'
      ],
      headshotLines: [
        'THUNDER HEADSHOT! Ek hi waar me morcha fateh!',
        'Kamaal ka power headshot! Aise hi chhaa jao!',
        'Zabardast! Dushman ki shield toot gayi!',
        'Veer style headshot! Pure josh ke saath!'
      ],
      missLines: [
        'Chot lagi par himmat mat haaro! Note padho aur jhat se wapas utho.',
        'Shield ne kaafi jhatka rok liya — ab sahi fact lock karo.',
        'Maidaan me girkar uthna hi asli veerta hai.',
        'Koi baat nahi, agle sawal par poora badla lena!'
      ],
      unlockLine: 'Veer unlock ho gaya hai! Ab Battle Royale me tumhari suraksha aur mazboot hogi.'
    },
    {
      id: 'niti',
      name: 'Niti',
      gender: 'F',
      role: 'Polity Strategist • Double Coin',
      skillKey: 'headshot_2x_coin',
      skillTitle: 'Golden Mandate',
      skillDesc: 'Headshot par 2x Coins bonus',
      accent: '#ec4899',
      initial: 'NI',
      img: 'assets/chars/niti.webp.png',
      unlock: { type: 'streak', value: 5, label: '5 Best Streak' },
      askOpeners: [
        'Niti poochh rahi hai — sahi ranniti chuno:',
        'Niti ka strategic sawal screen par hai:',
        'Niti poochh rahi hai — dimaag se faisla lo:',
        'Niti ne high-value mission sawal bheja hai:'
      ],
      praiseLines: [
        'Smart move! Bilkul sahi ranniti chuni tumne.',
        'Bahut badhiya! Tumhari decision power lajawab hai.',
        'Ek number jawab! Treasury aur score dono badh rahe hain.',
        'Perfect! Aise hi har round apne naam karo.'
      ],
      headshotLines: [
        'GOLDEN HEADSHOT! Double reward aur full class!',
        'Kya sharp mind hai! Instant headshot aur coins ki barish!',
        'Masterstroke headshot! Ranniti 100% safal rahi!',
        'Superb headshot! Shop ke liye khazana bhar gaya!'
      ],
      missLines: [
        'Koi baat nahi, strategy adjust karo aur note par dhyan do.',
        'Thoda galti hui — par smart player ek baar dekh kar yaad kar leta hai.',
        'Tension nahi! Is point ko save karke strong bana lo.',
        'Agle round me smart comeback karna, abhi note suno.'
      ],
      unlockLine: 'Niti unlock ho chuki hai! Ab har headshot par dugne coins milenge.'
    },
    {
      id: 'shabd',
      name: 'Shabd',
      gender: 'F',
      role: 'Language Scholar • Voice Boost',
      skillKey: 'training_xp',
      skillTitle: 'Echo Mastery',
      skillDesc: 'Training hit par +15 bonus XP',
      accent: '#14b8a6',
      initial: 'SH',
      img: 'assets/chars/shabd.webp.png',
      unlock: { type: 'notes', value: 10, label: '10 Saved Notes' },
      askOpeners: [
        'Shabd poochh rahi hai — har shabd par dhyan do:',
        'Shabd ki aawaz me agla sawal suno:',
        'Shabd poochh rahi hai — sahi uttar pehchano:',
        'Shabd ne naya gyan-prashn samne rakha hai:'
      ],
      praiseLines: [
        'Ati sundar! Tumhari padhai rang la rahi hai.',
        'Sahi uttar! Har shabd bilkul saaf samajh aaya.',
        'Wah! Isi tarah suno, samjho aur yaad rakho.',
        'Shabash! Ekdum spasht aur sahi faisla.'
      ],
      headshotLines: [
        'CRYSTAL HEADSHOT! Sunte hi seedha sahi nishana!',
        'Lajawab speed! Shabd aur smriti ka adbhut mel!',
        'Direct headshot! Tumhari taiyari top level par hai!',
        'Adbhut! Ek second bhi waste nahi kiya!'
      ],
      missLines: [
        'Koi baat nahi, ab note ko dhyan se suno — aawaz se jaldi yaad hota hai.',
        'Halka sa confusion tha, par ab yeh point bilkul clear ho jayega.',
        'Seekhne ka safar aise hi chalta hai — rukna mat.',
        'Is note ko bookmark kar lo, revision me bahut kaam aayega.'
      ],
      unlockLine: 'Shabd unlock ho chuki hai! Ab Training Ground ke har hit par extra XP milega.'
    },
    {
      id: 'kala',
      name: 'Kala',
      gender: 'M',
      role: 'Diagram Scout • Zone Shield',
      skillKey: 'start_ep',
      skillTitle: 'Zone Barrier',
      skillDesc: 'BR start par +30 extra EP shield',
      accent: '#38bdf8',
      initial: 'KL',
      img: 'assets/chars/kala.webp.png',
      unlock: { type: 'xp', value: 800, label: '800 XP' },
      askOpeners: [
        'Kala poochh raha hai — naksha aur tathya milao:',
        'Kala ne zone scan karke sawal nikala hai:',
        'Kala poochh raha hai — visual focus ke saath chuno:',
        'Kala ka scout intel sawal:'
      ],
      praiseLines: [
        'Clean hit! Naksha bilkul sahi padha tumne.',
        'Bahut badhiya! Zone shield aur accuracy dono mast hain.',
        'Right on target! Agla sector clear karte hain.',
        'Zabardast! Tumhari nazar tez ho gayi hai.'
      ],
      headshotLines: [
        'PINPOINT HEADSHOT! Radar par seedha bullseye!',
        'Kya baat hai! Zero hesitation, 100% precision!',
        'Scout Master headshot! Dushman ko pata bhi nahi chala!',
        'Ek number headshot! Clean aur crisp!'
      ],
      missLines: [
        'Zone thoda tight tha, koi baat nahi — note dekh kar map clear karo.',
        'EP shield bachav ke liye hai, tum bas concept pakka karo.',
        'Agli baar is sawal ka visual yaad aate hi sahi hoga.',
        'Koi tension nahi, Revenge list me isko mark kar diya hai.'
      ],
      unlockLine: 'Kala unlock ho gaya hai! Ab har Battle Royale ke start me 30 extra EP shield milegi.'
    },
    {
      id: 'tark',
      name: 'Tark',
      gender: 'M',
      role: 'Logic Striker • Combo Fury',
      skillKey: 'streak_heal',
      skillTitle: 'Combo Surge',
      skillDesc: 'Har 3-streak par +25 HP heal',
      accent: '#f97316',
      initial: 'TK',
      img: 'assets/chars/tark.webp.png',
      unlock: { type: 'wins', value: 3, label: '3 Wins' },
      askOpeners: [
        'Tark poochh raha hai — combo todna mat:',
        'Tark ka logic-strike sawal aa gaya hai:',
        'Tark poochh raha hai — tez tark lagao:',
        'Tark streak charge kar raha hai, jawab do:'
      ],
      praiseLines: [
        'Tagda hit! Combo meter upar ja raha hai!',
        'Sahi tark! Isi aag ko zinda rakho.',
        'Bahut badhiya! Streak ab khatarnak ho rahi hai.',
        'Solid strike! Ek ke baad ek target gira rahe ho.'
      ],
      headshotLines: [
        'FURY HEADSHOT! Aag laga di arena me!',
        'Insane headshot! Combo overdrive mode chalu!',
        'Boom! Tark aur speed ka explosive combination!',
        'Legendary headshot! Koi tumhe rok nahi sakta!'
      ],
      missLines: [
        'Streak thodi ruki hai, par naya combo yahin se shuru hoga!',
        'Galti ko fuel banao — note suno aur agla 3-streak phodo.',
        'Koi baat nahi, ek miss se yoddha kamzor nahi hota.',
        'Focus wapas lao — agla target tumhara hai!'
      ],
      unlockLine: 'Tark unlock ho gaya hai! Ab har teen ki streak par 25 HP heal milegi.'
    },
    {
      id: 'maharathi',
      name: 'Maharathi',
      gender: 'M',
      role: 'Exam Legend • All-Rounder',
      skillKey: 'legend_revive',
      skillTitle: 'Amar Sankalp',
      skillDesc: '+15% XP + 1 Free Revive (15 HP)',
      accent: '#facc15',
      initial: 'MR',
      img: 'assets/chars/maharathi.webp.png',
      unlock: { type: 'xp', value: 2000, label: '2000 XP' },
      askOpeners: [
        'Maharathi poochh raha hai — topper ki tarah chuno:',
        'Maharathi ka grandmaster sawal samne hai:',
        'Maharathi poochh raha hai — poora dum dikhao:',
        'Maharathi ne shikhar pariksha ka sawal rakha hai:'
      ],
      praiseLines: [
        'Maharathi level jawab! Topper mindset dikh raha hai.',
        'Ati uttam! Har kadam shrestha ki or badh raha hai.',
        'Shandar! Tumhari taiyari ab exam-ready lag rahi hai.',
        'Sahi prahar! Aise hi vijay path par chalo.'
      ],
      headshotLines: [
        'GRANDMASTER HEADSHOT! Pure arena me goonj uthi!',
        'Maharathi style headshot! Ekdum avishvasniya speed!',
        'Shat-pratishat sateek headshot! Top rank pakki hai!',
        'Legendary precision! Dushman stambhit reh gaya!'
      ],
      missLines: [
        'Mahan yoddha bhi kabhi chookte hain — note grahankaro aur aage badho.',
        'Amar sankalp yahi hai: har galti ko taaqat banana.',
        'Yeh sawal ab tumhari kamzori nahi, jeet ki seedhi banega.',
        'Dhairy rakho, agle prashn par shaandar wapsi hogi.'
      ],
      unlockLine: 'Maharathi unlock ho gaya hai! Ab 15 percent extra XP aur ek muft revive tumhare saath hai.'
    }
  ];

  // Track last line index per character+pool so consecutive lines never repeat
  const lastLineMap = {};

  function pickLine(charObj, poolKey) {
    const arr = charObj && Array.isArray(charObj[poolKey]) ? charObj[poolKey] : [];
    if (!arr.length) return '';
    if (arr.length === 1) return arr[0];
    const mapKey = `${charObj.id}:${poolKey}`;
    let idx = Math.floor(Math.random() * arr.length);
    if (idx === lastLineMap[mapKey]) {
      idx = (idx + 1) % arr.length;
    }
    lastLineMap[mapKey] = idx;
    return arr[idx];
  }

  function getById(id) {
    return CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
  }

  function isUnlocked(charObj, stats) {
    const u = charObj.unlock;
    if (!u || u.type === 'free') return true;
    switch (u.type) {
      case 'xp': return (stats.xp || 0) >= u.value;
      case 'kills': return (stats.kills || 0) >= u.value;
      case 'drills': return (stats.drills || 0) >= u.value;
      case 'wins': return (stats.wins || 0) >= u.value;
      case 'streak': return (stats.bestStreak || 0) >= u.value;
      case 'notes': return (stats.savedNotes ? stats.savedNotes.length : 0) >= u.value;
      default: return false;
    }
  }

  function getUnlockProgress(charObj, stats) {
    const u = charObj.unlock;
    if (!u || u.type === 'free') return { current: 1, target: 1, pct: 100 };
    let cur = 0;
    if (u.type === 'xp') cur = stats.xp || 0;
    else if (u.type === 'kills') cur = stats.kills || 0;
    else if (u.type === 'drills') cur = stats.drills || 0;
    else if (u.type === 'wins') cur = stats.wins || 0;
    else if (u.type === 'streak') cur = stats.bestStreak || 0;
    else if (u.type === 'notes') cur = stats.savedNotes ? stats.savedNotes.length : 0;
    const pct = Math.min(100, Math.round((cur / Math.max(1, u.value)) * 100));
    return { current: Math.min(cur, u.value), target: u.value, pct };
  }

  /**
   * Renders a living character portrait with clean glowing initial-badge fallback
   * whenever assets/chars/<id>.webp.png is missing (ZERO broken image icons).
   */
  function renderPortrait(charObj, stateClass = 'state-idle', sizeClass = 'portrait-md') {
    const c = charObj || CHARACTERS[0];
    return `
      <div class="char-portrait ${sizeClass} ${stateClass}" style="--char-accent:${c.accent}" data-char="${c.id}">
        <img src="${c.img}" alt="${c.name}" loading="lazy" decoding="async"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
        <div class="char-fallback" style="display:none" aria-hidden="true">
          <span>${c.initial}</span>
        </div>
        <span class="clap-burst" aria-hidden="true">👏</span>
      </div>
    `;
  }

  window.ITIHAS_CHARS = {
    list: CHARACTERS,
    getById,
    pickLine,
    isUnlocked,
    getUnlockProgress,
    renderPortrait
  };
})();
