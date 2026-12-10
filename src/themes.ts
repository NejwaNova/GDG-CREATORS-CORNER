import type { ThemeId, ThemeMeta } from './types';

export const THEMES: ThemeMeta[] = [
  {
    id: 'things-i-wish-i-knew',
    label: 'Things I Wish I Knew',
    weekCycle: 1,
    shortDesc: 'What the guest would tell their beginner self.',
    accentHex: '#4285F4',
    badgeClasses: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-[#4285F4]',
    borderHoverClass: 'hover:border-blue-300',
  },
  {
    id: 'lessons-from-the-community',
    label: 'Lessons From the Community',
    weekCycle: 2,
    shortDesc: "What they've learned from the people around them.",
    accentHex: '#34A853',
    badgeClasses: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-[#34A853]',
    borderHoverClass: 'hover:border-emerald-300',
  },
  {
    id: 'beyond-the-screen',
    label: 'Beyond the Screen',
    weekCycle: 3,
    shortDesc: 'Life, habits, and growth outside of coding.',
    accentHex: '#F9AB00',
    badgeClasses: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-[#FBBC04]',
    borderHoverClass: 'hover:border-amber-300',
  },
  {
    id: 'community-builders-corner',
    label: "Community Builders' Corner",
    weekCycle: 4,
    shortDesc: 'How to start, run, and grow communities.',
    accentHex: '#EA4335',
    badgeClasses: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-[#EA4335]',
    borderHoverClass: 'hover:border-rose-300',
  },
];

export function getThemeMeta(themeId: ThemeId | string): ThemeMeta {
  return THEMES.find((t) => t.id === themeId) || THEMES[0];
}

export function getInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

