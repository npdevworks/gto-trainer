import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Settings,
  Info,
  X,
  Check,
  Share2,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

const SEAT_ORDER = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

const SEAT_POSITIONS = [
  { left: '50%', top: '94%', align: 'hero' },
  { left: '10%', top: '74%', chipLeft: '28%', chipTop: '62%', cardLeft: '23%', cardTop: '68%', knockLeft: '24%', knockTop: '57%' },
  { left: '10%', top: '28%', chipLeft: '27%', chipTop: '40%', cardLeft: '22%', cardTop: '34%', knockLeft: '25%', knockTop: '43%' },
  { left: '50%', top: '5%', chipLeft: '50%', chipTop: '24%', cardLeft: '50%', cardTop: '17%', knockLeft: '59%', knockTop: '17%' },
  { left: '90%', top: '28%', chipLeft: '73%', chipTop: '40%', cardLeft: '78%', cardTop: '34%', knockLeft: '75%', knockTop: '43%' },
  { left: '90%', top: '74%', chipLeft: '72%', chipTop: '62%', cardLeft: '77%', cardTop: '68%', knockLeft: '76%', knockTop: '57%' },
];

// Curated 6-max sample GTO spots for MVP testing (ready to swap for postflop-solver JSON)
const SPOTS = [
  {
    id: 'oop-bb-hj',
    positionType: 'OOP',
    formatLabel: 'CASH - SINGLE RAISED POT - 100 BB',
    heroPos: 'BB',
    villainPos: 'HJ',
    heroStartStack: 97.5,
    villainStartStack: 97.5,
    heroCards: ['Ks', '4c'],
    villainCards: ['Qc', 'Jh'],
    villainHandName: 'Queen-high',
    board: ['2c', '8d', 'Kh', '9s', '4s'],
    preflopActions: [
      { pos: 'HJ', label: 'R', amount: '2.5 BB' },
      { pos: 'BB', label: 'C', amount: '2.5 BB' },
    ],
    flopPot: 5.5,
    steps: [
      {
        street: 'flop',
        potBefore: 5.5,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 4.1, freq: 99, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 1.93, pct: 35, ev: 3.9, freq: 1, ribbon: 'B 35%' },
          { type: 'bet', label: 'BET', amount: 4.95, pct: 90, ev: 3.7, freq: 0, ribbon: 'B 90%' },
        ],
      },
      {
        street: 'flop',
        potBefore: 5.5,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: { type: 'bet', amount: 1.38, pct: 25, potAfter: 6.88, villainStackAfter: 96.12, ribbon: 'B', ribbonSub: '25%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 0, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 1.38, pct: 0, ev: 4.1, freq: 78, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 3.45, pct: 50, ev: 4.1, freq: 18, ribbon: 'R 50%' },
          { type: 'raise', label: 'RAISE', amount: 6.21, pct: 90, ev: 4.1, freq: 4, ribbon: 'R 90%' },
        ],
        nextPot: 8.26,
        nextHeroStack: 96.12,
        nextVillainStack: 96.12,
      },
      {
        street: 'turn',
        potBefore: 8.26,
        heroStack: 96.12,
        villainStack: 96.12,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 4.5, freq: 98, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 2.89, pct: 35, ev: 4.4, freq: 2, ribbon: 'B 35%' },
          { type: 'bet', label: 'BET', amount: 7.43, pct: 90, ev: 4.2, freq: 0, ribbon: 'B 90%' },
        ],
      },
      {
        street: 'turn',
        potBefore: 8.26,
        heroStack: 96.12,
        villainStack: 96.12,
        introVillain: { type: 'bet', amount: 11.15, pct: 135, potAfter: 19.41, villainStackAfter: 84.97, ribbon: 'B', ribbonSub: '135%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 34, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 11.15, pct: 0, ev: 0.5, freq: 66, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 27.96, pct: 55, ev: -1.2, freq: 0, ribbon: 'R 55%' },
          { type: 'shove', label: 'SHOVE', amount: 84.97, pct: 242, ev: -6.1, freq: 0, ribbon: 'AI' },
        ],
        nextPot: 30.56,
        nextHeroStack: 84.97,
        nextVillainStack: 84.97,
      },
      {
        street: 'river',
        potBefore: 30.56,
        heroStack: 84.97,
        villainStack: 84.97,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 27.5, freq: 99, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 10.7, pct: 35, ev: 26.2, freq: 1, ribbon: 'B 35%' },
          { type: 'bet', label: 'BET', amount: 24.45, pct: 80, ev: 25.8, freq: 0, ribbon: 'B 80%' },
          { type: 'shove', label: 'SHOVE', amount: 84.97, pct: 278, ev: 24.4, freq: 0, ribbon: 'AI' },
        ],
        afterHeroVillain: { type: 'check', ribbon: 'X' },
      },
    ],
  },
  {
    id: 'ip-btn-co',
    positionType: 'IP',
    formatLabel: 'CASH - SINGLE RAISED POT - 100 BB',
    heroPos: 'BTN',
    villainPos: 'CO',
    heroStartStack: 97.5,
    villainStartStack: 97.5,
    heroCards: ['Kd', 'Qd'],
    villainCards: ['Ac', 'Jc'],
    villainHandName: 'Top pair, Jack kicker',
    board: ['3c', '4d', 'As', 'Jd', 'Tc'],
    preflopActions: [
      { pos: 'CO', label: 'R', amount: '2.5 BB' },
      { pos: 'BTN', label: 'C', amount: '2.5 BB' },
    ],
    flopPot: 6.5,
    steps: [
      {
        street: 'flop',
        potBefore: 6.5,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: { type: 'bet', amount: 2.15, pct: 33, potAfter: 8.65, villainStackAfter: 95.35, ribbon: 'B', ribbonSub: '33%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 5, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 2.15, pct: 0, ev: 1.9, freq: 88, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 6.85, pct: 43, ev: 1.7, freq: 7, ribbon: 'R 43%' },
        ],
        nextPot: 10.8,
        nextHeroStack: 95.35,
        nextVillainStack: 95.35,
      },
      {
        street: 'turn',
        potBefore: 10.8,
        heroStack: 95.35,
        villainStack: 95.35,
        introVillain: { type: 'bet', amount: 7.2, pct: 67, potAfter: 18.0, villainStackAfter: 88.15, ribbon: 'B', ribbonSub: '67%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 0, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 7.2, pct: 0, ev: 6.4, freq: 76, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 21.6, pct: 57, ev: 6.1, freq: 24, ribbon: 'R 57%' },
        ],
        nextPot: 25.2,
        nextHeroStack: 88.15,
        nextVillainStack: 88.15,
      },
      {
        street: 'river',
        potBefore: 25.2,
        heroStack: 88.15,
        villainStack: 88.15,
        introVillain: { type: 'check', ribbon: 'X' },
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 18.1, freq: 0, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 16.8, pct: 67, ev: 21.8, freq: 32, ribbon: 'B 67%' },
          { type: 'bet', label: 'BET', amount: 25.2, pct: 100, ev: 22.9, freq: 68, ribbon: 'B 100%' },
          { type: 'shove', label: 'SHOVE', amount: 88.15, pct: 350, ev: 20.4, freq: 0, ribbon: 'AI' },
        ],
      },
    ],
  },
  {
    id: 'oop-hj-btn',
    positionType: 'OOP',
    formatLabel: 'CASH - SINGLE RAISED POT - 100 BB',
    heroPos: 'HJ',
    villainPos: 'BTN',
    heroStartStack: 97.5,
    villainStartStack: 97.5,
    heroCards: ['Ah', 'Kd'],
    villainCards: ['Qs', 'Js'],
    villainHandName: 'Bluff (missed draw)',
    board: ['4c', '6s', '8d', '3c', '9h'],
    preflopActions: [
      { pos: 'HJ', label: 'R', amount: '2.5 BB' },
      { pos: 'BTN', label: 'C', amount: '2.5 BB' },
    ],
    flopPot: 6.5,
    steps: [
      {
        street: 'flop',
        potBefore: 6.5,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 2.2, freq: 84, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 2.15, pct: 33, ev: 2.1, freq: 16, ribbon: 'B 33%' },
          { type: 'bet', label: 'BET', amount: 4.88, pct: 75, ev: 1.7, freq: 0, ribbon: 'B 75%' },
        ],
      },
      {
        street: 'flop',
        potBefore: 6.5,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: { type: 'bet', amount: 1.63, pct: 25, potAfter: 8.13, villainStackAfter: 95.87, ribbon: 'B', ribbonSub: '25%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 2, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 1.63, pct: 0, ev: 2.5, freq: 79, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 5.2, pct: 37, ev: 2.3, freq: 19, ribbon: 'R 37%' },
        ],
        nextPot: 9.76,
        nextHeroStack: 95.87,
        nextVillainStack: 95.87,
      },
      {
        street: 'turn',
        potBefore: 9.76,
        heroStack: 95.87,
        villainStack: 95.87,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 3.1, freq: 95, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 3.9, pct: 40, ev: 2.9, freq: 5, ribbon: 'B 40%' },
          { type: 'bet', label: 'BET', amount: 9.25, pct: 95, ev: 2.6, freq: 0, ribbon: 'B 95%' },
        ],
        afterHeroVillain: null,
        villainCheckTransition: true,
      },
      {
        street: 'river',
        potBefore: 9.76,
        heroStack: 95.87,
        villainStack: 95.87,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 3.6, freq: 63, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 3.9, pct: 40, ev: 3.4, freq: 18, ribbon: 'B 40%' },
          { type: 'bet', label: 'BET', amount: 9.25, pct: 95, ev: 3.5, freq: 19, ribbon: 'B 95%' },
        ],
      },
      {
        street: 'river',
        potBefore: 9.76,
        heroStack: 95.87,
        villainStack: 95.87,
        introVillain: { type: 'bet', amount: 8.78, pct: 90, potAfter: 18.54, villainStackAfter: 87.09, ribbon: 'B', ribbonSub: '90%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 94, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 8.78, pct: 0, ev: -1.8, freq: 6, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 24.5, pct: 58, ev: -3.4, freq: 0, ribbon: 'R 58%' },
        ],
      },
    ],
  },
  {
    id: 'ip-mtt-btn-utg',
    positionType: 'IP',
    formatLabel: 'MTT - 3-BET POT - 30 BB',
    heroPos: 'BTN',
    villainPos: 'UTG',
    heroStartStack: 23.1,
    villainStartStack: 23.1,
    heroCards: ['8h', '8d'],
    villainCards: ['Ac', 'Ks'],
    villainHandName: 'Ace-high (overcards)',
    board: ['4c', '7c', 'Td', '2s', 'Jd'],
    preflopActions: [
      { pos: 'UTG', label: 'R', amount: '2.2 BB' },
      { pos: 'BTN', label: '3B', amount: '6.9 BB' },
      { pos: 'UTG', label: 'C', amount: '6.9 BB' },
    ],
    flopPot: 16.3,
    steps: [
      {
        street: 'flop',
        potBefore: 16.3,
        heroStack: 23.1,
        villainStack: 23.1,
        introVillain: { type: 'check', ribbon: 'X' },
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 9.4, freq: 72, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 4.89, pct: 30, ev: 9.2, freq: 22, ribbon: 'B 30%' },
          { type: 'bet', label: 'BET', amount: 10.92, pct: 67, ev: 8.8, freq: 6, ribbon: 'B 67%' },
        ],
      },
      {
        street: 'turn',
        potBefore: 16.3,
        heroStack: 23.1,
        villainStack: 23.1,
        introVillain: { type: 'bet', amount: 5.38, pct: 33, potAfter: 21.68, villainStackAfter: 17.72, ribbon: 'B', ribbonSub: '33%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 0, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 5.38, pct: 0, ev: 8.9, freq: 86, ribbon: 'C' },
          { type: 'shove', label: 'SHOVE', amount: 23.1, pct: 66, ev: 8.1, freq: 14, ribbon: 'AI' },
        ],
        nextPot: 27.06,
        nextHeroStack: 17.72,
        nextVillainStack: 17.72,
      },
      {
        street: 'river',
        potBefore: 27.06,
        heroStack: 17.72,
        villainStack: 17.72,
        introVillain: { type: 'check', ribbon: 'X' },
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 18.6, freq: 97, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 8.93, pct: 33, ev: 14.1, freq: 3, ribbon: 'B 33%' },
          { type: 'shove', label: 'SHOVE', amount: 17.72, pct: 65, ev: 11.4, freq: 0, ribbon: 'AI' },
        ],
      },
    ],
  },
  {
    id: 'ip-co-bb-3bet',
    positionType: 'IP',
    formatLabel: 'CASH - 3-BET POT - 100 BB',
    heroPos: 'CO',
    villainPos: 'BB',
    heroStartStack: 89.5,
    villainStartStack: 89.5,
    heroCards: ['As', 'Qs'],
    villainCards: ['Kd', 'Jd'],
    villainHandName: 'King-high (missed straight)',
    board: ['Qd', '7h', '2c', '9s', '5s'],
    preflopActions: [
      { pos: 'CO', label: 'R', amount: '2.5 BB' },
      { pos: 'BB', label: '3B', amount: '10.5 BB' },
      { pos: 'CO', label: 'C', amount: '10.5 BB' },
    ],
    flopPot: 21.5,
    steps: [
      {
        street: 'flop',
        potBefore: 21.5,
        heroStack: 89.5,
        villainStack: 89.5,
        introVillain: { type: 'bet', amount: 7.1, pct: 33, potAfter: 28.6, villainStackAfter: 82.4, ribbon: 'B', ribbonSub: '33%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 0, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 7.1, pct: 0, ev: 17.6, freq: 88, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 21.5, pct: 40, ev: 16.9, freq: 12, ribbon: 'R 40%' },
        ],
        nextPot: 35.7,
        nextHeroStack: 82.4,
        nextVillainStack: 82.4,
      },
      {
        street: 'turn',
        potBefore: 35.7,
        heroStack: 82.4,
        villainStack: 82.4,
        introVillain: { type: 'check', ribbon: 'X' },
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 24.1, freq: 24, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 17.85, pct: 50, ev: 25.4, freq: 66, ribbon: 'B 50%' },
          { type: 'bet', label: 'BET', amount: 35.7, pct: 100, ev: 24.7, freq: 10, ribbon: 'B 100%' },
        ],
        nextPot: 71.4,
        nextHeroStack: 64.55,
        nextVillainStack: 64.55,
      },
      {
        street: 'river',
        potBefore: 71.4,
        heroStack: 64.55,
        villainStack: 64.55,
        introVillain: { type: 'check', ribbon: 'X' },
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 58.2, freq: 28, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 23.56, pct: 33, ev: 61.4, freq: 52, ribbon: 'B 33%' },
          { type: 'shove', label: 'SHOVE', amount: 64.55, pct: 90, ev: 59.8, freq: 20, ribbon: 'AI' },
        ],
      },
    ],
  },
  {
    id: 'oop-sb-btn',
    positionType: 'OOP',
    formatLabel: 'CASH - SINGLE RAISED POT - 100 BB',
    heroPos: 'SB',
    villainPos: 'BTN',
    heroStartStack: 97.5,
    villainStartStack: 97.5,
    heroCards: ['Jh', 'Th'],
    villainCards: ['Ad', '9d'],
    villainHandName: 'Pair of Nines',
    board: ['9c', '8d', '2h', 'Ks', '7d'],
    preflopActions: [
      { pos: 'BTN', label: 'R', amount: '2.5 BB' },
      { pos: 'SB', label: 'C', amount: '2.5 BB' },
    ],
    flopPot: 6.0,
    steps: [
      {
        street: 'flop',
        potBefore: 6.0,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 2.9, freq: 92, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 2.0, pct: 33, ev: 2.7, freq: 8, ribbon: 'B 33%' },
          { type: 'bet', label: 'BET', amount: 4.5, pct: 75, ev: 2.4, freq: 0, ribbon: 'B 75%' },
        ],
      },
      {
        street: 'flop',
        potBefore: 6.0,
        heroStack: 97.5,
        villainStack: 97.5,
        introVillain: { type: 'bet', amount: 4.5, pct: 75, potAfter: 10.5, villainStackAfter: 93.0, ribbon: 'B', ribbonSub: '75%' },
        actions: [
          { type: 'fold', label: 'FOLD', amount: 0, pct: 0, ev: 0.0, freq: 0, ribbon: 'F' },
          { type: 'call', label: 'CALL', amount: 4.5, pct: 0, ev: 2.4, freq: 71, ribbon: 'C' },
          { type: 'raise', label: 'RAISE', amount: 14.5, pct: 67, ev: 2.2, freq: 29, ribbon: 'R 67%' },
        ],
        nextPot: 15.0,
        nextHeroStack: 93.0,
        nextVillainStack: 93.0,
      },
      {
        street: 'turn',
        potBefore: 15.0,
        heroStack: 93.0,
        villainStack: 93.0,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 4.8, freq: 98, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 7.5, pct: 50, ev: 4.1, freq: 2, ribbon: 'B 50%' },
        ],
        villainCheckTransition: true,
      },
      {
        street: 'river',
        potBefore: 15.0,
        heroStack: 93.0,
        villainStack: 93.0,
        introVillain: null,
        actions: [
          { type: 'check', label: 'CHECK', amount: 0, pct: 0, ev: 8.2, freq: 10, ribbon: 'X' },
          { type: 'bet', label: 'BET', amount: 11.25, pct: 75, ev: 12.6, freq: 62, ribbon: 'B 75%' },
          { type: 'bet', label: 'BET', amount: 22.5, pct: 150, ev: 12.1, freq: 28, ribbon: 'B 150%' },
        ],
        afterHeroVillain: { type: 'check', ribbon: 'X' },
      },
    ],
  },
];

const SUIT_META = {
  s: { color: '#111827', name: 'Spades' },
  h: { color: '#e53935', name: 'Hearts' },
  d: { color: '#1e88e5', name: 'Diamonds' },
  c: { color: '#2e9e44', name: 'Clubs' },
};

function SuitIcon({ suit, size = 14 }) {
  const color = SUIT_META[suit]?.color || '#111827';
  if (suit === 's') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 2C9.2 6.2 4 9.5 4 13.7C4 16.5 6.2 18.5 8.7 18.5C10.1 18.5 11.2 17.8 11.6 17.1C11.4 19.1 10.6 20.6 9 22H15C13.4 20.6 12.6 19.1 12.4 17.1C12.8 17.8 13.9 18.5 15.3 18.5C17.8 18.5 20 16.5 20 13.7C20 9.5 14.8 6.2 12 2Z" />
      </svg>
    );
  }
  if (suit === 'h') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 21.3L10.55 20C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20L12 21.3Z" />
      </svg>
    );
  }
  if (suit === 'd') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <polygon points="12,1.5 21.5,12 12,22.5 2.5,12" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <circle cx="12" cy="7.2" r="4.6" />
      <circle cx="7" cy="13.8" r="4.3" />
      <circle cx="17" cy="13.8" r="4.3" />
      <path d="M11 13.5H13L14.8 22H9.2L11 13.5Z" />
    </svg>
  );
}

function CoinStackIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 22" fill="none" className="shrink-0">
      <ellipse cx="9.5" cy="16.5" rx="6.5" ry="2.6" fill="#d97706" />
      <rect x="3" y="13.8" width="13" height="2.7" fill="#d97706" />
      <ellipse cx="9.5" cy="13.8" rx="6.5" ry="2.6" fill="#f59e0b" />
      <rect x="3" y="11" width="13" height="2.8" fill="#d97706" />
      <ellipse cx="9.5" cy="11" rx="6.5" ry="2.6" fill="#fbbf24" />
      <ellipse cx="18.5" cy="17.8" rx="6.5" ry="2.6" fill="#b45309" />
      <rect x="12" y="15.1" width="13" height="2.7" fill="#d97706" />
      <ellipse cx="18.5" cy="15.1" rx="6.5" ry="2.6" fill="#f59e0b" />
      <rect x="12" y="12.4" width="13" height="2.7" fill="#d97706" />
      <ellipse cx="18.5" cy="12.4" rx="6.5" ry="2.6" fill="#fbbf24" />
      <rect x="12" y="9.7" width="13" height="2.7" fill="#d97706" />
      <ellipse cx="18.5" cy="9.7" rx="6.5" ry="2.6" fill="#fde047" />
    </svg>
  );
}

function PlayingCard({ code, size = 'md', animate = false, className = '' }) {
  const rank = code[0] === 'T' ? '10' : code[0];
  const suit = code[1];
  const dims =
    size === 'lg'
      ? 'w-[34px] h-[52px] rounded-[5px]'
      : size === 'sm'
      ? 'w-[22px] h-[32px] rounded-[3px]'
      : 'w-[31px] h-[47px] rounded-[5px]';
  const suitSz = size === 'lg' ? 15 : size === 'sm' ? 9 : 13;
  const textSz = size === 'lg' ? 'text-[17px]' : size === 'sm' ? 'text-[11px]' : 'text-[15px]';

  return (
    <div
      className={`${dims} bg-[#f8fafc] flex flex-col items-center justify-center shadow-[0_2px_8px_rgba(0,0,0,0.65)] select-none shrink-0 ${
        animate ? 'animate-card-flip' : ''
      } ${className}`}
    >
      <SuitIcon suit={suit} size={suitSz} />
      <span
        className={`${textSz} font-extrabold leading-none mt-0.5 tracking-tight`}
        style={{ color: SUIT_META[suit]?.color || '#111827' }}
      >
        {rank}
      </span>
    </div>
  );
}

function CardBack({ size = 'xs', className = '' }) {
  const dims =
    size === 'md'
      ? 'w-[30px] h-[46px] rounded-[4px] border'
      : 'w-[16px] h-[24px] rounded-[3px] border';
  return (
    <div
      className={`${dims} bg-[#525252] border-[#d4d4d4] shadow-[0_1px_4px_rgba(0,0,0,0.6)] shrink-0 ${className}`}
    />
  );
}

function formatBB(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return '0';
  return n % 1 === 0 ? String(n) : n.toFixed(2).replace(/0$/, '');
}

function playTone(type, enabled) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'check') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'chip') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.055);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'good') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(700, now + 0.07);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'bad') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  } catch {
    // Ignore autoplay errors silently
  }
}

export default function App() {
  const [spotIdx, setSpotIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [visibleBoardCount, setVisibleBoardCount] = useState(3);
  const [pot, setPot] = useState(SPOTS[0].flopPot);
  const [potBump, setPotBump] = useState(false);
  const [heroStack, setHeroStack] = useState(SPOTS[0].heroStartStack);
  const [villainStack, setVillainStack] = useState(SPOTS[0].villainStartStack);
  const [heroChip, setHeroChip] = useState(null);
  const [villainChip, setVillainChip] = useState(null);
  const [knockTarget, setKnockTarget] = useState(null);
  const [activeActor, setActiveActor] = useState('none');
  const [awaitingHero, setAwaitingHero] = useState(false);
  const [selectedActionIdx, setSelectedActionIdx] = useState(null);
  const [feedbackBanner, setFeedbackBanner] = useState(null);
  const [ribbon, setRibbon] = useState([]);
  const [history, setHistory] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [villainRevealed, setVillainRevealed] = useState(false);
  const [nextPosFilter, setNextPosFilter] = useState('ANY');

  // Settings persisted to localStorage
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [showAsPotPct, setShowAsPotPct] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const [rating, setRating] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('gto_trainer_rating'));
      return Number.isFinite(saved) && saved >= 400 ? saved : 1031;
    } catch {
      return 1031;
    }
  });
  const [displayRating, setDisplayRating] = useState(rating);
  const [ratingDelta, setRatingDelta] = useState(0);
  const [showToast, setShowToast] = useState(false);

  const timersRef = useRef([]);
  const ribbonScrollRef = useRef(null);

  const spot = SPOTS[spotIdx];
  const step = spot.steps[stepIdx] || spot.steps[spot.steps.length - 1];

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    try {
      localStorage.setItem('gto_trainer_rating', String(rating));
    } catch {
      // Ignore storage quota issues
    }
  }, [rating]);

  useEffect(() => {
    if (ribbonScrollRef.current) {
      ribbonScrollRef.current.scrollTo({
        left: ribbonScrollRef.current.scrollWidth,
        behavior: 'smooth',
      });
    }
  }, [ribbon]);

  const seats = useMemo(() => {
    const heroSeatIndex = SEAT_ORDER.indexOf(spot.heroPos);
    return Array.from({ length: 6 }, (_, i) => {
      const pos = SEAT_ORDER[(heroSeatIndex + i) % 6];
      return {
        slot: i,
        pos,
        isHero: pos === spot.heroPos,
        isVillain: pos === spot.villainPos,
        coords: SEAT_POSITIONS[i],
      };
    });
  }, [spot]);

  const villainSlot = useMemo(
    () => seats.find((s) => s.isVillain)?.slot ?? 2,
    [seats]
  );

  const triggerKnock = useCallback(
    (target) => {
      setKnockTarget(target);
      playTone('check', soundEnabled);
      schedule(() => setKnockTarget(null), 900);
    },
    [schedule, soundEnabled]
  );

  const bumpPot = useCallback(
    (newPot) => {
      setPot(newPot);
      setPotBump(true);
      schedule(() => setPotBump(false), 380);
    },
    [schedule]
  );

  const prepareStep = useCallback(
    (targetSpot, targetStepIdx, isNewStreet) => {
      const st = targetSpot.steps[targetStepIdx];
      if (!st) return;

      setStepIdx(targetStepIdx);
      setSelectedActionIdx(null);
      setFeedbackBanner(null);
      setAwaitingHero(false);

      const startTurnDelay = isNewStreet ? 620 : 120;

      if (isNewStreet) {
        setHeroChip(null);
        setVillainChip(null);
        const count = st.street === 'flop' ? 3 : st.street === 'turn' ? 4 : 5;
        setVisibleBoardCount(count);
        bumpPot(st.potBefore);
        setHeroStack(st.heroStack);
        setVillainStack(st.villainStack);
        setRibbon((prev) => [
          ...prev,
          { kind: 'street', label: st.street.toUpperCase(), pot: formatBB(st.potBefore) },
        ]);
      }

      schedule(() => {
        if (st.introVillain) {
          setActiveActor('villain');
          if (st.introVillain.type === 'check') {
            triggerKnock('villain');
            setRibbon((prev) => [...prev, { kind: 'action', label: 'X', actor: 'villain' }]);
            schedule(() => setAwaitingHero(true), 520);
          } else {
            playTone('chip', soundEnabled);
            setVillainChip({
              amount: st.introVillain.amount,
              pct: st.introVillain.pct,
            });
            setVillainStack(st.introVillain.villainStackAfter);
            bumpPot(st.introVillain.potAfter);
            setRibbon((prev) => [
              ...prev,
              {
                kind: 'action',
                label: st.introVillain.ribbon,
                sub: st.introVillain.ribbonSub,
                actor: 'villain',
              },
            ]);
            schedule(() => setAwaitingHero(true), 580);
          }
        } else {
          setActiveActor('hero');
          setAwaitingHero(true);
        }
      }, startTurnDelay);
    },
    [bumpPot, schedule, soundEnabled, triggerKnock]
  );

  const loadSpot = useCallback(
    (index) => {
      clearAllTimers();
      const targetSpot = SPOTS[index];
      setSpotIdx(index);
      setStepIdx(0);
      setLoading(true);
      setShowReview(false);
      setVillainRevealed(false);
      setShowToast(false);
      setCopiedShare(false);
      setHistory([]);
      setHeroChip(null);
      setVillainChip(null);
      setKnockTarget(null);
      setFeedbackBanner(null);
      setSelectedActionIdx(null);
      setAwaitingHero(false);
      setActiveActor('none');
      setVisibleBoardCount(3);
      setPot(targetSpot.flopPot);
      setHeroStack(targetSpot.heroStartStack);
      setVillainStack(targetSpot.villainStartStack);

      const initialRibbon = [
        ...targetSpot.preflopActions.map((p) => ({
          kind: 'preflop',
          pos: p.pos,
          label: p.label,
          amount: p.amount,
        })),
        { kind: 'street', label: 'FLOP', pot: formatBB(targetSpot.flopPot) },
      ];
      setRibbon(initialRibbon);

      schedule(() => {
        setLoading(false);
        prepareStep(targetSpot, 0, false);
      }, 480);
    },
    [clearAllTimers, prepareStep, schedule]
  );

  useEffect(() => {
    loadSpot(0);
  }, [loadSpot]);

  const finishHand = useCallback(
    (finalHistory, isRetry) => {
      const totalEvLoss = finalHistory.reduce((acc, h) => acc + h.evLoss, 0);
      const perfectCount = finalHistory.filter((h) => h.grade === 'perfect').length;
      const delta = isRetry
        ? 0
        : perfectCount === finalHistory.length
        ? 5 + Math.min(3, finalHistory.length - 1)
        : Math.max(-14, Math.round(4 - totalEvLoss * 6));

      const prevRating = rating;
      const nextRating = Math.max(400, prevRating + delta);

      setShowReview(true);
      setShowToast(true);
      setRatingDelta(delta);
      setDisplayRating(prevRating);
      if (delta !== 0) {
        setRating(nextRating);
        const stepsCount = 12;
        let current = 0;
        const iv = setInterval(() => {
          current += 1;
          setDisplayRating(Math.round(prevRating + (delta * current) / stepsCount));
          if (current >= stepsCount) clearInterval(iv);
        }, 42);
        timersRef.current.push(iv);
      }
    },
    [rating]
  );

  const handleAction = useCallback(
    (actionIdx) => {
      if (!awaitingHero || loading || showReview) return;
      const chosen = step.actions[actionIdx];
      if (!chosen) return;

      const bestEv = Math.max(...step.actions.map((a) => a.ev));
      const bestAction = step.actions.reduce((best, cur) => (cur.ev > best.ev ? cur : best));
      const evLoss = Math.max(0, Number((bestEv - chosen.ev).toFixed(2)));
      const grade = evLoss <= 0.05 ? 'perfect' : evLoss <= 0.45 ? 'good' : 'blunder';

      setAwaitingHero(false);
      setSelectedActionIdx(actionIdx);
      setActiveActor('hero');

      if (chosen.type === 'check') {
        triggerKnock('hero');
      } else if (chosen.type === 'call' || chosen.type === 'bet' || chosen.type === 'raise' || chosen.type === 'shove') {
        playTone('chip', soundEnabled);
        setHeroChip({ amount: chosen.amount, pct: chosen.pct });
        setHeroStack((prev) => Math.max(0, Number((prev - chosen.amount).toFixed(2))));
        bumpPot(Number((pot + chosen.amount).toFixed(2)));
      }

      if (instantFeedback) {
        if (grade === 'perfect') playTone('good', soundEnabled);
        else if (grade === 'blunder') playTone('bad', soundEnabled);
        setFeedbackBanner({ grade, evLoss, bestAction, chosen });
      }

      const evBadgeText = chosen.ev >= 0 ? `+${chosen.ev.toFixed(1)}` : chosen.ev.toFixed(1);
      setRibbon((prev) => [
        ...prev,
        {
          kind: 'action',
          label: chosen.ribbon,
          actor: 'hero',
          evText: evBadgeText,
          grade,
          showEv: instantFeedback,
        },
      ]);

      const record = {
        stepIdx,
        street: step.street,
        potBefore: step.potBefore,
        introVillain: step.introVillain,
        actions: step.actions,
        chosen,
        bestAction,
        evLoss,
        grade,
        boardSnapshot: spot.board.slice(0, step.street === 'flop' ? 3 : step.street === 'turn' ? 4 : 5),
        afterVillain: step.afterHeroVillain || (step.villainCheckTransition ? { type: 'check' } : null),
      };
      const updatedHistory = [...history, record];
      setHistory(updatedHistory);

      const waitMs = instantFeedback ? 1150 : 720;

      schedule(() => {
        if (chosen.type === 'fold') {
          finishHand(updatedHistory, false);
          return;
        }

        const nextIdx = stepIdx + 1;

        if (step.villainCheckTransition && nextIdx < spot.steps.length) {
          setActiveActor('villain');
          triggerKnock('villain');
          setRibbon((prev) => [...prev, { kind: 'action', label: 'X', actor: 'villain' }]);
          schedule(() => {
            const nextStep = spot.steps[nextIdx];
            prepareStep(spot, nextIdx, nextStep.street !== step.street);
          }, 680);
          return;
        }

        if (nextIdx >= spot.steps.length) {
          if (step.afterHeroVillain?.type === 'check') {
            setActiveActor('villain');
            triggerKnock('villain');
            setRibbon((prev) => [...prev, { kind: 'action', label: 'X', actor: 'villain' }]);
            schedule(() => finishHand(updatedHistory, false), 760);
          } else {
            finishHand(updatedHistory, false);
          }
          return;
        }

        const nextStep = spot.steps[nextIdx];
        const streetChanged = nextStep.street !== step.street;
        if (step.nextPot) {
          bumpPot(step.nextPot);
          setHeroStack(step.nextHeroStack);
          setVillainStack(step.nextVillainStack);
        }
        prepareStep(spot, nextIdx, streetChanged);
      }, waitMs);
    },
    [
      awaitingHero,
      bumpPot,
      finishHand,
      history,
      instantFeedback,
      loading,
      pot,
      prepareStep,
      schedule,
      showReview,
      soundEnabled,
      spot,
      step,
      stepIdx,
      triggerKnock,
    ]
  );

  const handleNextSpot = useCallback(() => {
    const candidates = SPOTS.map((s, idx) => ({ s, idx })).filter(
      ({ s }) => nextPosFilter === 'ANY' || s.positionType === nextPosFilter
    );
    const filtered = candidates.filter(({ idx }) => idx !== spotIdx);
    const pool = filtered.length > 0 ? filtered : candidates;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    loadSpot(picked.idx);
  }, [loadSpot, nextPosFilter, spotIdx]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (showSettings || showInfo) return;
      if (showReview) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNextSpot();
        }
        return;
      }
      if (!awaitingHero) return;
      const num = Number(e.key);
      if (num >= 1 && num <= step.actions.length) {
        e.preventDefault();
        handleAction(num - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [awaitingHero, handleAction, handleNextSpot, showInfo, showReview, showSettings, step.actions.length]);

  const handleShare = useCallback(async () => {
    const perfectCount = history.filter((h) => h.grade === 'perfect').length;
    const text = `GTO Training (${spot.formatLabel})\nHero ${spot.heroPos} [${spot.heroCards.join(' ')}] vs ${spot.villainPos}\nScore: ${perfectCount}/${history.length} perfect decisions | Rating: ${rating}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      schedule(() => setCopiedShare(false), 1800);
    } catch {
      // Fallback if clipboard unavailable
      setCopiedShare(false);
    }
  }, [history, rating, schedule, spot]);

  const getButtonBg = (action) => {
    if (action.type === 'fold') return 'bg-[#2f66c8] hover:bg-[#3b76de]';
    if (action.type === 'check' || action.type === 'call') return 'bg-[#467d39] hover:bg-[#529143]';
    return 'bg-[#dc390e] hover:bg-[#ef4419]';
  };

  const getButtonBorder = (idx) => {
    if (selectedActionIdx !== idx) return 'border-transparent';
    if (!instantFeedback) return 'border-white shadow-[0_0_0_1px_rgba(255,255,255,0.6)]';
    const bestEv = Math.max(...step.actions.map((a) => a.ev));
    const loss = bestEv - step.actions[idx].ev;
    if (loss <= 0.05) return 'border-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.45)]';
    if (loss <= 0.45) return 'border-[#fbbf24] shadow-[0_0_12px_rgba(251,191,36,0.45)]';
    return 'border-[#f87171] shadow-[0_0_12px_rgba(248,113,113,0.45)]';
  };

  const perfectDecisions = history.filter((h) => h.grade === 'perfect').length;
  const reviewTitle =
    perfectDecisions === history.length
      ? { text: 'PERFECT', color: 'text-[#34d399]' }
      : perfectDecisions >= Math.ceil(history.length / 2)
      ? { text: 'GOOD', color: 'text-[#fbbf24]' }
      : { text: 'REVIEW', color: 'text-[#f87171]' };

  const reviewByStreet = useMemo(() => {
    const order = ['flop', 'turn', 'river'];
    return order
      .map((st) => ({
        street: st,
        items: history.filter((h) => h.street === st),
      }))
      .filter((g) => g.items.length > 0);
  }, [history]);

  const vCoords = SEAT_POSITIONS[villainSlot];

  return (
    <div className="min-h-dvh w-full bg-black text-white font-sans select-none flex flex-col items-center">
      <style>{`
        @keyframes spinRing {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes knockPulse {
          0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0; }
          25% { transform: translate(-50%, -50%) scale(1.25); opacity: 1; }
          45% { transform: translate(-50%, -50%) scale(0.92); opacity: 1; }
          65% { transform: translate(-50%, -50%) scale(1.18); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(0.85); opacity: 0; }
        }
        @keyframes chipSlideIn {
          from { transform: translate(-50%, -50%) scale(0.75); opacity: 0; }
          to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes cardFlipIn {
          0% { transform: rotateY(90deg) scale(0.88); opacity: 0; }
          100% { transform: rotateY(0deg) scale(1); opacity: 1; }
        }
        @keyframes potBump {
          0% { transform: scale(1); }
          50% { transform: scale(1.14); }
          100% { transform: scale(1); }
        }
        @keyframes overlayEnter {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes toastSlideUp {
          from { opacity: 0; transform: translate(-50%, 16px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-spin-ring { animation: spinRing 0.85s linear infinite; }
        .animate-knock { animation: knockPulse 0.85s ease-out forwards; }
        .animate-chip-in { animation: chipSlideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-card-flip { animation: cardFlipIn 0.32s ease-out forwards; }
        .animate-pot-bump { animation: potBump 0.35s ease-out; }
        .animate-overlay { animation: overlayEnter 0.28s ease-out forwards; }
        .animate-toast { animation: toastSlideUp 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Main Centered Trainer Frame */}
      <div className="relative w-full max-w-[460px] min-h-dvh flex flex-col bg-black overflow-hidden">
        {/* Top App Bar */}
        <header className="flex items-center justify-between px-4 h-12 shrink-0 bg-black">
          <div className="flex items-center gap-3">
            <button
              onClick={handleNextSpot}
              title="Load another spot"
              className="p-1 -ml-1 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[17px] font-semibold tracking-tight text-white">GTO Training</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettings(true)}
              aria-label="Settings"
              className="p-1 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <Settings size={19} />
            </button>
            <button
              onClick={() => setShowInfo(true)}
              aria-label="Info"
              className="p-1 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <Info size={19} />
            </button>
          </div>
        </header>

        {/* Top Action Ribbon */}
        <div
          ref={ribbonScrollRef}
          className="flex items-center gap-1.5 px-3 h-9 shrink-0 overflow-x-auto no-scrollbar border-b border-neutral-900 bg-[#050505]"
        >
          {!loading &&
            ribbon.map((item, idx) => {
              if (item.kind === 'preflop') {
                return (
                  <div key={idx} className="flex items-center gap-1 shrink-0 mr-1.5">
                    <span className="text-[10px] font-semibold text-neutral-400">{item.pos}</span>
                    <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] font-bold text-neutral-200">
                      {item.label}
                    </span>
                    <span className="text-[10px] font-semibold text-white">{item.amount}</span>
                  </div>
                );
              }
              if (item.kind === 'street') {
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 border-l border-neutral-800 ml-0.5"
                  >
                    <span className="text-[10px] font-bold tracking-wider text-neutral-400">
                      {item.label}
                    </span>
                    <CoinStackIcon size={13} />
                    <span className="text-[10px] font-semibold text-white">{item.pot} BB</span>
                  </div>
                );
              }
              const badgeColor =
                item.actor === 'hero'
                  ? item.label === 'F'
                    ? 'bg-[#2f66c8] text-white'
                    : item.label === 'X' || item.label === 'C'
                    ? 'bg-[#2e7d32] text-white'
                    : 'bg-[#d9380f] text-white'
                  : 'bg-neutral-800 text-neutral-200 border border-neutral-700';

              const evColor =
                item.grade === 'perfect'
                  ? 'bg-[#2e7d32] text-white'
                  : item.grade === 'good'
                  ? 'bg-[#d97706] text-white'
                  : 'bg-[#dc2626] text-white';

              return (
                <div key={idx} className="flex items-center gap-1 shrink-0">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${badgeColor}`}>
                    {item.label}
                  </span>
                  {item.sub && (
                    <span className="text-[10px] font-semibold text-neutral-300">{item.sub}</span>
                  )}
                  {item.actor === 'hero' && item.showEv && (
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${evColor}`}>
                      {item.evText}
                    </span>
                  )}
                </div>
              );
            })}
        </div>

        {/* Main Content Area */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-[3px] border-transparent border-t-[#22d3ee] border-r-[#22d3ee] animate-spin-ring" />
          </div>
        ) : (
          <main className="flex-1 flex flex-col justify-between px-4 pt-5 pb-3">
            {/* Wireframe 6-Max Table */}
            <div className="relative w-full aspect-[1.24/1] max-h-[340px] mx-auto mt-2">
              {/* Oval Stadium Table Outline */}
              <div className="absolute inset-x-[10%] inset-y-[6%] rounded-[999px] border border-neutral-800 bg-black" />

              {/* Seats */}
              {seats.map((seat) => {
                if (seat.isHero) {
                  return (
                    <div
                      key={seat.pos}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center"
                      style={{ left: seat.coords.left, top: seat.coords.top }}
                    >
                      <div
                        className={`w-[54px] h-[54px] rounded-full bg-black border-2 flex flex-col items-center justify-center transition-all duration-300 ${
                          activeActor === 'hero' || awaitingHero
                            ? 'border-[#34d399] shadow-[0_0_16px_rgba(52,211,153,0.35)]'
                            : 'border-[#1f7a5b]'
                        }`}
                      >
                        <span className="text-[13px] font-bold leading-tight text-white">
                          {seat.pos}
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-neutral-200">
                          {formatBB(heroStack)}
                        </span>
                      </div>
                      <div className="absolute left-[60px] flex items-center gap-1">
                        {spot.heroCards.map((c) => (
                          <PlayingCard key={c} code={c} size="lg" />
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={seat.pos}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                    style={{ left: seat.coords.left, top: seat.coords.top }}
                  >
                    <div
                      className={`w-[48px] h-[48px] rounded-full bg-black flex flex-col items-center justify-center transition-all duration-300 ${
                        seat.isVillain
                          ? activeActor === 'villain'
                            ? 'border-2 border-[#fb923c] shadow-[0_0_16px_rgba(251,146,60,0.45)]'
                            : 'border-2 border-[#f59e0b]/85'
                          : 'border border-neutral-800'
                      }`}
                    >
                      <span
                        className={`text-[12px] font-bold leading-tight ${
                          seat.isVillain ? 'text-white' : 'text-neutral-600'
                        }`}
                      >
                        {seat.pos}
                      </span>
                      {seat.isVillain && (
                        <span className="text-[10px] font-medium leading-tight text-neutral-200">
                          {formatBB(villainStack)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Villain Card Backs */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-0.5"
                style={{ left: vCoords.cardLeft, top: vCoords.cardTop }}
              >
                <CardBack />
                <CardBack />
              </div>

              {/* Villain Bet Chip */}
              {villainChip && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center animate-chip-in"
                  style={{ left: vCoords.chipLeft, top: vCoords.chipTop }}
                >
                  <CoinStackIcon size={18} />
                  <span className="text-[10px] font-bold text-white whitespace-nowrap mt-0.5">
                    {formatBB(villainChip.amount)}
                    {villainChip.pct > 0 ? ` (${villainChip.pct}%)` : ''}
                  </span>
                </div>
              )}

              {/* Hero Bet Chip */}
              {heroChip && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center animate-chip-in"
                  style={{ left: '50%', top: '73%' }}
                >
                  <CoinStackIcon size={17} />
                  <span className="text-[10px] font-bold text-white whitespace-nowrap mt-0.5">
                    {formatBB(heroChip.amount)}
                  </span>
                </div>
              )}

              {/* Knock Check Fist Emoji */}
              {knockTarget === 'villain' && (
                <div
                  className="absolute z-30 text-[20px] pointer-events-none animate-knock"
                  style={{ left: vCoords.knockLeft, top: vCoords.knockTop }}
                >
                  ✊
                </div>
              )}
              {knockTarget === 'hero' && (
                <div
                  className="absolute z-30 text-[21px] pointer-events-none animate-knock"
                  style={{ left: '50%', top: '70%' }}
                >
                  ✊
                </div>
              )}

              {/* Board Cards + Pot */}
              <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-2">
                <div className="flex items-center gap-1.5 min-h-[48px]">
                  {spot.board.slice(0, visibleBoardCount).map((card, i) => (
                    <PlayingCard
                      key={card}
                      code={card}
                      size="md"
                      animate={i >= 3}
                    />
                  ))}
                </div>
                <div
                  className={`flex items-center gap-1.5 ${potBump ? 'animate-pot-bump' : ''}`}
                >
                  <CoinStackIcon size={17} />
                  <span className="text-[12px] font-bold text-white tracking-wide">
                    {formatBB(pot)} BB
                  </span>
                </div>
              </div>
            </div>

            {/* Spot Title + Action Area */}
            <div className="w-full flex flex-col items-center gap-4 mt-4 mb-2">
              <div className="text-[11px] font-semibold tracking-[0.1em] text-neutral-300 uppercase">
                {spot.formatLabel}
              </div>

              <div className="w-full min-h-[20px] flex items-center justify-center">
                {feedbackBanner ? (
                  <div
                    className={`text-[12px] font-semibold px-3 py-0.5 rounded-full border ${
                      feedbackBanner.grade === 'perfect'
                        ? 'text-[#34d399] border-[#34d399]/40 bg-[#34d399]/10'
                        : feedbackBanner.grade === 'good'
                        ? 'text-[#fbbf24] border-[#fbbf24]/40 bg-[#fbbf24]/10'
                        : 'text-[#f87171] border-[#f87171]/40 bg-[#f87171]/10'
                    }`}
                  >
                    {feedbackBanner.grade === 'perfect'
                      ? `Optimal · ${feedbackBanner.chosen.ev.toFixed(1)} EV`
                      : `Best: ${feedbackBanner.bestAction.label}${
                          feedbackBanner.bestAction.amount > 0
                            ? ` ${formatBB(feedbackBanner.bestAction.amount)}`
                            : ''
                        } · EV Loss -${feedbackBanner.evLoss.toFixed(2)}`}
                  </div>
                ) : (
                  <span className="text-[13px] font-semibold text-neutral-200">
                    {awaitingHero ? 'Select the best action in this spot.' : 'Action in progress...'}
                  </span>
                )}
              </div>

              {/* Action Buttons Row */}
              <div className="w-full flex items-stretch justify-center gap-2">
                {step.actions.map((action, idx) => {
                  const hasSize = action.amount > 0;
                  const showPctLine = showAsPotPct && action.pct > 0;
                  const isDimmed = selectedActionIdx !== null && selectedActionIdx !== idx;

                  return (
                    <button
                      key={`${stepIdx}-${idx}`}
                      onClick={() => handleAction(idx)}
                      disabled={!awaitingHero}
                      className={`flex-1 min-w-0 h-[56px] rounded-md border-2 flex flex-col items-center justify-center px-1.5 transition-all duration-150 cursor-pointer disabled:cursor-default ${getButtonBg(
                        action
                      )} ${getButtonBorder(idx)} ${
                        isDimmed ? 'opacity-30' : awaitingHero ? 'active:scale-[0.97]' : ''
                      }`}
                    >
                      <span className="text-[12px] font-extrabold tracking-wide text-white leading-tight">
                        {action.label}
                      </span>
                      {hasSize && (
                        <span className="text-[12px] font-bold text-white/95 leading-tight mt-0.5">
                          {showPctLine ? `${action.pct}%` : formatBB(action.amount)}
                        </span>
                      )}
                      {hasSize && showPctLine && (
                        <span className="text-[9px] font-medium text-white/75 leading-none mt-0.5">
                          ({formatBB(action.amount)} BB)
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </main>
        )}

        {/* Bottom Toggles Bar */}
        <footer className="flex items-center justify-between px-4 h-12 shrink-0 border-t border-neutral-900 bg-black">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-[10px] font-bold tracking-wider text-neutral-400">
              INSTANT FEEDBACK
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={instantFeedback}
              onClick={() => setInstantFeedback((v) => !v)}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                instantFeedback ? 'bg-[#22d3ee]/40' : 'bg-neutral-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                  instantFeedback ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-[10px] font-bold tracking-wider text-neutral-400">
              BET SIZE AS POT %
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={showAsPotPct}
              onClick={() => setShowAsPotPct((v) => !v)}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                showAsPotPct ? 'bg-[#22d3ee]/40' : 'bg-neutral-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                  showAsPotPct ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </label>
        </footer>

        {/* Full Review Overlay */}
        {showReview && (
          <div className="fixed inset-0 z-40 flex justify-center bg-black/95 overflow-y-auto animate-overlay">
            <div className="w-full max-w-[460px] min-h-dvh bg-[#111111] px-4 pt-5 pb-24 relative flex flex-col">
              {/* Close button */}
              <button
                onClick={() => setShowReview(false)}
                aria-label="Close review"
                className="absolute right-4 top-4 w-8 h-8 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-neutral-300 cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Header */}
              <div className="text-center mt-1 mb-5">
                <h2 className={`text-[28px] font-black tracking-wide ${reviewTitle.color}`}>
                  {reviewTitle.text}
                </h2>
                <p className="text-[13px] text-neutral-300 mt-0.5">
                  You made {perfectDecisions} of {history.length} perfect decisions.
                </p>
              </div>

              {/* Hero vs Villain */}
              <div className="grid grid-cols-2 gap-4 items-center pb-5 border-b border-neutral-800">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex items-center gap-1">
                    {spot.heroCards.map((c) => (
                      <PlayingCard key={c} code={c} size="lg" />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold tracking-widest text-neutral-400">
                    HERO ({spot.heroPos})
                  </span>
                </div>

                <button
                  onClick={() => setVillainRevealed(true)}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  {villainRevealed ? (
                    <>
                      <div className="flex items-center gap-1">
                        {spot.villainCards.map((c) => (
                          <PlayingCard key={c} code={c} size="lg" animate />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold tracking-widest text-[#fb923c]">
                        {spot.villainHandName.toUpperCase()}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        <CardBack size="md" className="group-hover:border-white transition-colors" />
                        <CardBack size="md" className="group-hover:border-white transition-colors" />
                      </div>
                      <span className="text-[10px] font-bold tracking-widest text-neutral-300 group-hover:text-white">
                        TAP TO SHOW
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Multi-Street Breakdown */}
              <div className="flex flex-col gap-5 mt-4">
                {reviewByStreet.map((group) => {
                  const first = group.items[0];
                  const boardCards =
                    group.street === 'flop'
                      ? spot.board.slice(0, 3)
                      : group.street === 'turn'
                      ? [spot.board[3]]
                      : [spot.board[4]];
                  return (
                    <div key={group.street} className="flex flex-col gap-2">
                      {/* Street Row Header */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-widest text-neutral-400">
                          ACTIONS
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">
                            OTHER {group.street} OPTIONS
                          </span>
                          <CoinStackIcon size={13} />
                          <span className="text-[11px] font-bold text-white">
                            {formatBB(first.potBefore)} BB
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {boardCards.map((bc) => (
                            <PlayingCard key={bc} code={bc} size="sm" />
                          ))}
                        </div>
                      </div>

                      {group.items.map((item, rowIdx) => (
                        <div key={rowIdx} className="flex flex-col gap-1.5">
                          {item.introVillain && (
                            <div className="w-[78px] px-2 py-1 rounded bg-neutral-800/90 text-center">
                              <div className="text-[9px] font-bold text-neutral-400">VILLAIN</div>
                              <div className="text-[10px] font-bold text-neutral-100">
                                {item.introVillain.type === 'check'
                                  ? 'CHECK'
                                  : `BET ${item.introVillain.pct}% pot`}
                              </div>
                            </div>
                          )}

                          <div className="flex items-stretch gap-2">
                            {/* Hero Chosen Pill */}
                            <div
                              className={`w-[78px] shrink-0 rounded px-1.5 py-2 flex flex-col items-center justify-center text-center ${
                                item.grade === 'perfect'
                                  ? 'bg-[#3e8e41]'
                                  : item.grade === 'good'
                                  ? 'bg-[#b45309]'
                                  : 'bg-[#b91c1c]'
                              }`}
                            >
                              <span className="text-[11px] font-extrabold text-white leading-tight">
                                {item.chosen.label}
                              </span>
                              <span className="text-[10px] font-semibold text-white/90 leading-tight mt-0.5">
                                {item.chosen.ev.toFixed(1)} EV ({item.chosen.freq}%)
                              </span>
                            </div>

                            {/* All Solver Options */}
                            <div className="flex-1 grid grid-cols-3 gap-1.5">
                              {item.actions
                                .filter(
                                  (a) =>
                                    !(a.label === item.chosen.label && a.amount === item.chosen.amount)
                                )
                                .map((opt, oi) => (
                                  <div
                                    key={oi}
                                    className={`rounded px-1.5 py-2 flex flex-col items-center justify-center text-center bg-[#1c1c1c] border ${
                                      opt.ev === item.bestAction.ev
                                        ? 'border-[#34d399]/50'
                                        : 'border-neutral-800'
                                    }`}
                                  >
                                    <span className="text-[10px] font-extrabold text-neutral-200 leading-tight">
                                      {opt.label}
                                    </span>
                                    {opt.pct > 0 && (
                                      <span className="text-[9px] text-neutral-400 leading-tight">
                                        {opt.pct}% pot
                                      </span>
                                    )}
                                    <span className="text-[9px] font-medium text-neutral-300 leading-tight mt-0.5">
                                      {opt.ev.toFixed(1)} EV ({opt.freq}%)
                                    </span>
                                  </div>
                                ))}
                            </div>
                          </div>

                          {item.afterVillain && (
                            <div className="w-[78px] px-2 py-1 rounded bg-neutral-800/90 text-center">
                              <div className="text-[9px] font-bold text-neutral-400">VILLAIN</div>
                              <div className="text-[10px] font-bold text-neutral-100">CHECK</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Next Spot Position Filter */}
              <div className="mt-7 pt-5 border-t border-neutral-800 flex flex-col items-center">
                <span className="text-[10px] font-bold tracking-widest text-neutral-300">
                  CHOOSE YOUR POSITION FOR THE NEXT SPOT
                </span>
                <div className="flex items-center justify-center gap-6 mt-3">
                  {['IP', 'OOP', 'ANY'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setNextPosFilter(mode)}
                      className="flex items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          nextPosFilter === mode ? 'border-[#22d3ee]' : 'border-neutral-500'
                        }`}
                      >
                        {nextPosFilter === mode && (
                          <span className="w-2 h-2 rounded-full bg-[#22d3ee]" />
                        )}
                      </span>
                      <span
                        className={`text-[12px] font-bold ${
                          nextPosFilter === mode ? 'text-white' : 'text-neutral-400'
                        }`}
                      >
                        {mode}
                      </span>
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-neutral-500 mt-1.5">
                  (Has no immediate effect if you retry the hand)
                </span>

                {/* Retry / Next Buttons */}
                <div className="grid grid-cols-2 gap-3 w-full mt-4">
                  <button
                    onClick={() => loadSpot(spotIdx)}
                    className="h-11 rounded-md border border-neutral-700 bg-[#1a1a1a] hover:bg-neutral-800 text-[12px] font-extrabold tracking-wider text-neutral-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    RETRY HAND
                  </button>
                  <button
                    onClick={handleNextSpot}
                    className="h-11 rounded-md bg-[#467d39] hover:bg-[#529143] text-[12px] font-extrabold tracking-wider text-white cursor-pointer"
                  >
                    NEXT SPOT
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3 w-full mt-3">
                  <button
                    onClick={handleShare}
                    className="flex-1 h-10 rounded-md border border-neutral-800 bg-[#161616] hover:bg-neutral-800 text-[11px] font-bold text-neutral-300 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedShare ? <Check size={14} className="text-[#34d399]" /> : <Share2 size={14} />}
                    {copiedShare ? 'COPIED!' : 'SHARE HAND'}
                  </button>
                </div>
              </div>
            </div>

            {/* Rating Toast */}
            {showToast && (
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1f1f1f] border border-neutral-700 rounded-lg px-3.5 py-2 shadow-2xl flex items-center gap-2.5 animate-toast">
                <div
                  className={`w-6 h-6 rounded flex items-center justify-center ${
                    ratingDelta >= 0 ? 'bg-[#3e8e41]' : 'bg-[#b91c1c]'
                  }`}
                >
                  {ratingDelta >= 0 ? (
                    <Check size={15} strokeWidth={3} className="text-white" />
                  ) : (
                    <X size={15} strokeWidth={3} className="text-white" />
                  )}
                </div>
                <span className="text-[19px] font-black tabular-nums text-white">
                  {displayRating}
                </span>
                <span
                  className={`text-[13px] font-bold ${
                    ratingDelta >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                  }`}
                >
                  {ratingDelta >= 0 ? `${ratingDelta} ↑` : `${Math.abs(ratingDelta)} ↓`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Settings Modal */}
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
            <div className="w-full max-w-[360px] rounded-xl border border-neutral-800 bg-[#141414] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[16px] font-bold text-white">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13px] text-neutral-200">
                    {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    <span>Sound Effects</span>
                  </div>
                  <button
                    onClick={() => setSoundEnabled((v) => !v)}
                    className={`w-10 h-5 rounded-full p-0.5 cursor-pointer transition-colors ${
                      soundEnabled ? 'bg-[#22d3ee]/50' : 'bg-neutral-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        soundEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-neutral-200">Current Rating</span>
                  <span className="text-[14px] font-bold text-[#34d399] tabular-nums">{rating}</span>
                </div>

                <button
                  onClick={() => {
                    setRating(1000);
                    setDisplayRating(1000);
                  }}
                  className="mt-2 h-9 rounded-md border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-[12px] font-semibold text-neutral-200 cursor-pointer"
                >
                  Reset Rating to 1000
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Info Modal */}
        {showInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
            <div className="w-full max-w-[360px] rounded-xl border border-neutral-800 bg-[#141414] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[16px] font-bold text-white">About GTO Training</h3>
                <button
                  onClick={() => setShowInfo(false)}
                  className="text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="text-[12px] text-neutral-300 leading-relaxed space-y-2">
                <p>
                  Minimalist 6-max wireframe trainer with 4-color deck, animated street actions,
                  EV review breakdown, and Elo-style rating tracking.
                </p>
                <p className="text-neutral-400">
                  <strong className="text-white">Shortcuts:</strong> Press 1–4 to act, Enter or
                  Space to jump to the next spot from the review screen.
                </p>
                <p className="text-neutral-400">
                  <strong className="text-white">Data note:</strong> This MVP uses 6 curated sample
                  spots for UI and flow testing before connecting real postflop-solver JSON outputs.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}