'use strict';

/* ==================== 10 ORIGINAL CHARACTERS (EXAM SKILLS) ==================== */
const CHARACTERS = [
  {
    id: 'aarav',
    name: 'Aarav',
    title: 'The Starter',
    specialty: 'Balanced',
    skillText: '+10% Coins on every correct hit',
    unlockType: 'free',
    unlockValue: 0,
    unlockLabel: 'Unlocked',
    color: '#10b981',
    motion: 'motion-breathe',
    img: 'assets/chars/aarav.webp.png'
  },
  {
    id: 'kavya',
    name: 'Kavya',
    title: 'Objective Sniper',
    specialty: 'MCQ Master',
    skillText: '+1 extra 50-50 lifeline every match',
    unlockType: 'xp',
    unlockValue: 300,
    unlockLabel: '300 XP',
    color: '#06b6d4',
    motion: 'motion-pulse',
    img: 'assets/chars/kavya.webp.png'
  },
  {
    id: 'sutra',
    name: 'Sutra',
    title: 'Formula Alchemist',
    specialty: 'Time Control',
    skillText: '+4 sec extra timer on every question',
    unlockType: 'kills',
    unlockValue: 150,
    unlockLabel: '150 Kills',
    color: '#f59e0b',
    motion: 'motion-float',
    img: 'assets/chars/sutra.webp.png'
  },
  {
    id: 'itihas',
    name: 'Itihas',
    title: 'History Tactician',
    specialty: 'Year Hint',
    skillText: 'Free Hint unlocked on Q1 (auto clue bonus)',
    unlockType: 'trained',
    unlockValue: 20,
    unlockLabel: '20 Drills',
    color: '#f97316',
    motion: 'motion-glow',
    img: 'assets/chars/itihas.webp.png'
  },
  {
    id: 'veer',
    name: 'Veer',
    title: 'Long-Answer Guardian',
    specialty: 'Shield Tank',
    skillText: 'Wrong answer damage reduced (-20 HP max in BR)',
    unlockType: 'wins',
    unlockValue: 2,
    unlockLabel: '2 Wins',
    color: '#3b82f6',
    motion: 'motion-steady',
    img: 'assets/chars/veer.webp.png'
  },
  {
    id: 'niti',
    name: 'Niti',
    title: 'Polity Strategist',
    specialty: 'Double Coin',
    skillText: '2x Coins on every fast Headshot',
    unlockType: 'streak',
    unlockValue: 5,
    unlockLabel: '5 Best Streak',
    color: '#22d3ee',
    motion: 'motion-pulse',
    img: 'assets/chars/niti.webp.png'
  },
  {
    id: 'shabd',
    name: 'Shabd',
    title: 'Language Scholar',
    specialty: 'Voice Boost',
    skillText: '+15 bonus XP when completing a Training drill',
    unlockType: 'bookmarks',
    unlockValue: 10,
    unlockLabel: '10 Saved Notes',
    color: '#a855f7',
    motion: 'motion-float',
    img: 'assets/chars/shabd.webp.png'
  },
  {
    id: 'kala',
    name: 'Kala',
    title: 'Diagram Scout',
    specialty: 'Zone Shield',
    skillText: 'Start BR matches with +30 extra EP shield',
    unlockType: 'xp',
    unlockValue: 800,
    unlockLabel: '800 XP',
    color: '#14b8a6',
    motion: 'motion-scan',
    img: 'assets/chars/kala.webp.png'
  },
  {
    id: 'tark',
    name: 'Tark',
    title: 'Logic Striker',
    specialty: 'Combo Fury',
    skillText: '+25 HP heal on every 3 correct streak',
    unlockType: 'wins',
    unlockValue: 3,
    unlockLabel: '3 Wins',
    color: '#ef4444',
    motion: 'motion-breathe',
    img: 'assets/chars/tark.webp.png'
  },
  {
    id: 'maharathi',
    name: 'Maharathi',
    title: 'Exam Legend',
    specialty: 'All-Rounder',
    skillText: '+15% XP + 1 Free Revive (save at 15 HP)',
    unlockType: 'xp',
    unlockValue: 2000,
    unlockLabel: '2000 XP',
    color: '#eab308',
    motion: 'motion-legend',
    img: 'assets/chars/maharathi.webp.png'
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
