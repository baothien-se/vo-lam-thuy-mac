import type { Element, MapDef, Rarity } from '../types';

export const ELEMENT_COLORS: Record<Element, { main: string; glow: string; dark: string; badge: string }> = {
  kim: { main: '#f4c542', glow: 'rgba(244, 197, 66, 0.55)', dark: '#8a6212', badge: '#fef3c7' },
  moc: { main: '#34d399', glow: 'rgba(52, 211, 153, 0.55)', dark: '#0f5c41', badge: '#d1fae5' },
  thuy: { main: '#38bdf8', glow: 'rgba(56, 189, 248, 0.55)', dark: '#104f7a', badge: '#e0f2fe' },
  hoa: { main: '#f97316', glow: 'rgba(249, 115, 22, 0.6)', dark: '#99220e', badge: '#ffedd5' },
  tho: { main: '#d6a45c', glow: 'rgba(214, 164, 92, 0.55)', dark: '#6b471b', badge: '#fef9c3' },
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#e5e7eb',
  fine: '#4ade80',
  rare: '#60a5fa',
  epic: '#c084fc',
  legendary: '#f59e0b',
};

export interface BiomePalette {
  bgBase: string;
  bgWash: string;
  gridInk: string;
  rockFill: string;
  treeFill: string;
  waterFill: string;
  ambientColor: string;
  ambientKind: 'petal' | 'bamboo' | 'snow' | 'ember' | 'ash';
}

export const BIOME_PALETTES: Record<MapDef['biome'], BiomePalette> = {
  village: {
    bgBase: '#e9dec6',
    bgWash: '#d6c6a5',
    gridInk: 'rgba(34, 28, 22, 0.06)',
    rockFill: '#5a534a',
    treeFill: '#3b5b42',
    waterFill: '#5d8a96',
    ambientColor: '#e27d87',
    ambientKind: 'petal',
  },
  bamboo: {
    bgBase: '#dde5d4',
    bgWash: '#b9ccb0',
    gridInk: 'rgba(24, 46, 32, 0.07)',
    rockFill: '#49544c',
    treeFill: '#244d35',
    waterFill: '#4b7e7f',
    ambientColor: '#4f855c',
    ambientKind: 'bamboo',
  },
  cliff: {
    bgBase: '#ded9ce',
    bgWash: '#b9b0a1',
    gridInk: 'rgba(38, 34, 30, 0.08)',
    rockFill: '#4b453e',
    treeFill: '#2e463a',
    waterFill: '#4f6d7a',
    ambientColor: '#6f6558',
    ambientKind: 'ash',
  },
  snow: {
    bgBase: '#e4ecf2',
    bgWash: '#c5d7e5',
    gridInk: 'rgba(30, 54, 78, 0.07)',
    rockFill: '#566878',
    treeFill: '#3a596c',
    waterFill: '#4c86ad',
    ambientColor: '#ffffff',
    ambientKind: 'snow',
  },
  peak: {
    bgBase: '#ead8c5',
    bgWash: '#d4a889',
    gridInk: 'rgba(72, 28, 18, 0.07)',
    rockFill: '#5c4138',
    treeFill: '#6d352a',
    waterFill: '#7a4f4b',
    ambientColor: '#d95334',
    ambientKind: 'ember',
  },
  battlefield: {
    bgBase: '#ded1bc',
    bgWash: '#bda88c',
    gridInk: 'rgba(48, 34, 22, 0.09)',
    rockFill: '#4f443b',
    treeFill: '#4c4936',
    waterFill: '#556d75',
    ambientColor: '#c84b31',
    ambientKind: 'ember',
  },
  arena: {
    bgBase: '#ebe2cf',
    bgWash: '#cfc1a4',
    gridInk: 'rgba(30, 26, 20, 0.08)',
    rockFill: '#443e37',
    treeFill: '#3d5244',
    waterFill: '#537685',
    ambientColor: '#c83e2b',
    ambientKind: 'petal',
  },
  dungeon: {
    bgBase: '#1d2829',
    bgWash: '#141e1f',
    gridInk: 'rgba(212, 175, 106, 0.08)',
    rockFill: '#344142',
    treeFill: '#243c39',
    waterFill: '#255666',
    ambientColor: '#f59e0b',
    ambientKind: 'ember',
  },
};
