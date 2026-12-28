'use strict';

/* ==================== 10 ORIGINAL CHARACTERS (GENDER + DIALOGUES + EXAM SKILLS) ==================== */
const CHARACTERS = [
  {
    id: 'aarav', name: 'Aarav', title: 'The Starter', specialty: 'Balanced', gender: 'male',
    skillText: '+10% Coins on every correct hit',
    unlockType: 'free', unlockValue: 0, unlockLabel: 'Unlocked',
    color: '#10b981', motion: 'motion-breathe', img: 'assets/chars/aarav.webp.png',
    praiseHi: 'शाबाश! बिल्कुल सही जवाब, कमाल कर दिया!', missHi: 'कोई बात नहीं दोस्त, ये नोट ध्यान से सुनो।'
  },
  {
    id: 'kavya', name: 'Kavya', title: 'Objective Sniper', specialty: 'MCQ Master', gender: 'female',
    skillText: '+1 extra 50-50 lifeline every match',
    unlockType: 'xp', unlockValue: 300, unlockLabel: '300 XP',
    color: '#06b6d4', motion: 'motion-pulse', img: 'assets/chars/kavya.webp.png',
    praiseHi: 'वाह! एकदम सटीक निशाना, शानदार!', missHi: 'ओह! चूक गए, अगली बार ध्यान रखना।'
  },
  {
    id: 'sutra', name: 'Sutra', title: 'Formula Alchemist', specialty: 'Time Control', gender: 'male',
    skillText: '+4 sec extra timer on every question',
    unlockType: 'kills', unlockValue: 150, unlockLabel: '150 Kills',
    color: '#f59e0b', motion: 'motion-float', img: 'assets/chars/sutra.webp.png',
    praiseHi: 'परफ़ेक्ट कैलकुलेशन! सही जवाब।', missHi: 'गलत फ़ॉर्मूला लग गया, सही उत्तर सुनो।'
  },
  {
    id: 'itihas', name: 'Itihas', title: 'History Tactician', specialty: 'Year Hint', gender: 'male',
    skillText: 'Free Hint unlocked on Q1 (auto clue bonus)',
    unlockType: 'trained', unlockValue: 20, unlockLabel: '20 Drills',
    color: '#f97316', motion: 'motion-glow', img: 'assets/chars/itihas.webp.png',
    praiseHi: 'बहुत बढ़िया! इतिहास तुम्हारी मुट्ठी में है।', missHi: 'कोई बात नहीं, इस तारीख़ को पक्का याद कर लो।'
  },
  {
    id: 'veer', name: 'Veer', title: 'Long-Answer Guardian', specialty: 'Shield Tank', gender: 'male',
    skillText: 'Wrong answer damage reduced (-20 HP max in BR)',
    unlockType: 'wins', unlockValue: 2, unlockLabel: '2 Wins',
    color: '#3b82f6', motion: 'motion-steady', img: 'assets/chars/veer.webp.png',
    praiseHi: 'ज़बरदस्त! एक सच्चे योद्धा जैसा जवाब।', missHi: 'शील्ड तैयार रखो! अब सही तथ्य जान लो।'
  },
  {
    id: 'niti', name: 'Niti', title: 'Polity Strategist', specialty: 'Double Coin', gender: 'female',
    skillText: '2x Coins on every fast Headshot',
    unlockType: 'streak', unlockValue: 5, unlockLabel: '5 Best Streak',
    color: '#22d3ee', motion: 'motion-pulse', img: 'assets/chars/niti.webp.png',
    praiseHi: 'शानदार रणनीति! पूरा सही उत्तर।', missHi: 'घबराओ मत, असली नियम अभी सुन लो।'
  },
  {
    id: 'shabd', name: 'Shabd', title: 'Language Scholar', specialty: 'Voice Boost', gender: 'female',
    skillText: '+15 bonus XP when completing a Training drill',
    unlockType: 'bookmarks', unlockValue: 10, unlockLabel: '10 Saved Notes',
    color: '#a855f7', motion: 'motion-float', img: 'assets/chars/shabd.webp.png',
    praiseHi: 'बहुत खूब! तुम्हारी पकड़ कमाल की है।', missHi: 'ध्यान से सुनो, ये जानकारी ज़रूर याद रखना।'
  },
  {
    id: 'kala', name: 'Kala', title: 'Diagram Scout', specialty: 'Zone Shield', gender: 'male',
    skillText: 'Start BR matches with +30 extra EP shield',
    unlockType: 'xp', unlockValue: 800, unlockLabel: '800 XP',
    color: '#14b8a6', motion: 'motion-scan', img: 'assets/chars/kala.webp.png',
    praiseHi: 'बढ़िया स्काउटिंग! बिल्कुल सही उत्तर।', missHi: 'रडार से चूक गए, अब इसे नोट कर लो।'
  },
  {
    id: 'tark', name: 'Tark', title: 'Logic Striker', specialty: 'Combo Fury', gender: 'male',
    skillText: '+25 HP heal on every 3 correct streak',
    unlockType: 'wins', unlockValue: 3, unlockLabel: '3 Wins',
    color: '#ef4444', motion: 'motion-breathe', img: 'assets/chars/tark.webp.png',
    praiseHi: 'लाजवाब तर्क! दुश्मन ढेर हो गया।', missHi: 'अगली बार और तेज़ सोचना!'
  },
  {
    id: 'maharathi', name: 'Maharathi', title: 'Exam Legend', specialty: 'All-Rounder', gender: 'male',
    skillText: '+15% XP + 1 Free Revive (save at 15 HP)',
    unlockType: 'xp', unlockValue: 2000, unlockLabel: '2000 XP',
    color: '#eab308', motion: 'motion-legend', img: 'assets/chars/maharathi.webp.png',
    praiseHi: 'महारथी जैसी जीत! बहुत शानदार!', missHi: 'उठो योद्धा! असली उत्तर अभी समझ लो।'
  }
];

function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

function getUnlockProgress(char, stats) {
  if (!char || char.unlockType === 'free') return { unlocked: true, current: 1, target: 1 };
  let current = 0;
  if (char.unlockType === 'xp') current = stats.xp || 0;
  else if (char.unlockType === 'kills') current = stats.kills || 0;
  else if (char.unlockType === 'wins') current = stats.wins || 0;
  else if (char.unlockType === 'trained') current = stats.trained || 0;
  else if (char.unlockType === 'streak') current = stats.bestStreak || 0;
  else if (char.unlockType === 'bookmarks') current = (stats.bookmarks || []).length;
  return {
    unlocked: current >= char.unlockValue,
    current: Math.min(current, char.unlockValue),
    target: char.unlockValue
  };
}
