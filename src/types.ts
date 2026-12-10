export type ThemeId =
  | 'things-i-wish-i-knew'
  | 'lessons-from-the-community'
  | 'beyond-the-screen'
  | 'community-builders-corner';

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  weekCycle: number;
  shortDesc: string;
  accentHex: string;
  badgeClasses: string;
  dotClass: string;
  borderHoverClass: string;
}

export interface QAItem {
  id: string;
  question: string;
  answer: string;
}

export interface GuestSocials {
  telegram?: string;
  github?: string;
  linkedin?: string;
  website?: string;
}

export interface Story {
  id: string;
  slug: string;
  weekNumber: number;
  theme: ThemeId;
  topic: string;
  excerpt: string;
  guestName: string;
  guestRole: string;
  telegramHandle: string;
  profileImage: string;
  socials: GuestSocials;
  intro: string;
  qa: QAItem[];
  takeaways: string[];
  publishedAt: string;
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface StoryNavRef {
  slug: string;
  guestName: string;
  weekNumber: number;
}

export type SuggestionType = 'creator' | 'question';

export interface VisitorSuggestion {
  id: string;
  type: SuggestionType;
  creatorName: string;
  creatorContact: string;
  theme: ThemeId | 'any';
  reason: string;
  questions: string[];
  submittedBy: string;
  status: 'new' | 'reviewed';
  createdAt: string;
}


