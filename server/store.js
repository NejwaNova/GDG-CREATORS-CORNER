import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SEED_STORIES, THEMES } from './seed.js';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STORIES_FILE = path.join(DATA_DIR, 'stories.json');
const SUGGESTIONS_FILE = path.join(DATA_DIR, 'suggestions.json');

export function ensureStorage() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(STORIES_FILE)) {
    atomicWriteJson(STORIES_FILE, SEED_STORIES);
  }
  if (!fs.existsSync(SUGGESTIONS_FILE)) {
    atomicWriteJson(SUGGESTIONS_FILE, []);
  }
}

export function getUploadsDir() {
  ensureStorage();
  return UPLOADS_DIR;
}

function atomicWriteJson(filePath, data) {
  const tempPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

export function readStories() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(STORIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeStories(stories) {
  ensureStorage();
  atomicWriteJson(STORIES_FILE, stories);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isValidTheme(themeId) {
  return THEMES.some((t) => t.id === themeId);
}

export function sanitizeStoryInput(body, existingStories = [], editingId = null) {
  const guestName = String(body.guestName || '').trim();
  const topic = String(body.topic || '').trim();
  const theme = String(body.theme || '').trim();

  if (!guestName) return { error: 'Guest name is required.' };
  if (!topic) return { error: 'Topic title is required.' };
  if (!isValidTheme(theme)) return { error: 'A valid weekly theme is required.' };

  const weekNumber = Number.parseInt(body.weekNumber, 10);
  if (Number.isNaN(weekNumber) || weekNumber < 1) {
    return { error: 'Week number must be a positive integer.' };
  }

  let baseSlug = slugify(body.slug || `${guestName}-${topic.split(' ').slice(0, 4).join('-')}`);
  if (!baseSlug) baseSlug = `story-${Date.now()}`;

  let uniqueSlug = baseSlug;
  let counter = 2;
  while (
    existingStories.some((s) => s.slug === uniqueSlug && s.id !== editingId)
  ) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const rawQa = Array.isArray(body.qa) ? body.qa : [];
  const qa = rawQa
    .map((item, idx) => ({
      id: String(item?.id || `q-${idx + 1}`),
      question: String(item?.question || '').trim(),
      answer: String(item?.answer || '').trim(),
    }))
    .filter((item) => item.question || item.answer);

  if (qa.length === 0) {
    return { error: 'At least one terminal Q&A entry is required.' };
  }

  const takeaways = Array.isArray(body.takeaways)
    ? body.takeaways.map((t) => String(t || '').trim()).filter(Boolean)
    : [];

  const socials = body.socials && typeof body.socials === 'object' ? body.socials : {};

  return {
    data: {
      slug: uniqueSlug,
      weekNumber,
      theme,
      topic,
      excerpt: String(body.excerpt || '').trim(),
      guestName,
      guestRole: String(body.guestRole || '').trim(),
      telegramHandle: String(body.telegramHandle || '').trim(),
      profileImage: String(body.profileImage || '').trim(),
      socials: {
        telegram: String(socials.telegram || '').trim(),
        github: String(socials.github || '').trim(),
        linkedin: String(socials.linkedin || '').trim(),
        website: String(socials.website || '').trim(),
      },
      intro: String(body.intro || '').trim(),
      qa,
      takeaways,
      publishedAt: String(body.publishedAt || new Date().toISOString().slice(0, 10)).trim(),
      status: body.status === 'draft' ? 'draft' : 'published',
    },
  };
}

export function deleteLocalUploadIfUnused(imageUrl, stories) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const stillUsed = stories.some((s) => s.profileImage === imageUrl);
  if (stillUsed) return;

  const filename = path.basename(imageUrl);
  const fullPath = path.join(getUploadsDir(), filename);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Non-fatal cleanup failure
    }
  }
}

export function readSuggestions() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(SUGGESTIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeSuggestions(suggestions) {
  ensureStorage();
  atomicWriteJson(SUGGESTIONS_FILE, suggestions);
}

export function sanitizeSuggestionInput(body) {
  const type = body?.type === 'question' ? 'question' : 'creator';
  const creatorName = String(body?.creatorName || '').trim().slice(0, 120);
  const creatorContact = String(body?.creatorContact || '').trim().slice(0, 200);
  const reason = String(body?.reason || '').trim().slice(0, 1200);
  const submittedBy = String(body?.submittedBy || '').trim().slice(0, 100);
  const rawTheme = String(body?.theme || 'any').trim();
  const theme = rawTheme === 'any' || isValidTheme(rawTheme) ? rawTheme : 'any';

  const rawQuestions = Array.isArray(body?.questions)
    ? body.questions
    : typeof body?.questionsText === 'string'
      ? body.questionsText.split('\n')
      : [];

  const questions = rawQuestions
    .map((q) => String(q || '').trim().slice(0, 400))
    .filter(Boolean)
    .slice(0, 8);

  if (type === 'creator') {
    if (!creatorName) {
      return { error: 'Please enter the creator or builder name.' };
    }
    if (!reason && !creatorContact && questions.length === 0) {
      return { error: 'Please add their Telegram/link or why you recommend them.' };
    }
  } else if (questions.length === 0) {
    return { error: 'Please write at least one question you want us to ask.' };
  }

  return {
    data: {
      type,
      creatorName,
      creatorContact,
      theme,
      reason,
      questions,
      submittedBy,
      status: 'new',
    },
  };
}

