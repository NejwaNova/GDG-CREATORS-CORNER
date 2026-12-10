import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import {
  clearSessionCookie,
  createSessionToken,
  isAuthenticated,
  requireAdmin,
  setSessionCookie,
  verifyPassword,
} from './auth.js';
import {
  deleteLocalUploadIfUnused,
  ensureStorage,
  getUploadsDir,
  readStories,
  readSuggestions,
  sanitizeStoryInput,
  sanitizeSuggestionInput,
  writeStories,
  writeSuggestions,
} from './store.js';
import { THEMES } from './seed.js';

try {
  if (fs.existsSync(path.join(process.cwd(), '.env'))) {
    process.loadEnvFile(path.join(process.cwd(), '.env'));
  }
} catch {
  // .env optional if environment variables are injected externally
}

ensureStorage();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '2mb' }));

// Serve uploaded guest profile images
app.use(
  '/uploads',
  express.static(getUploadsDir(), {
    maxAge: '7d',
    fallthrough: false,
  })
);

// Multer config for guest profile image uploads
const ALLOWED_MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, getUploadsDir());
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_EXT[file.mimetype] || '.jpg';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_EXT[file.mimetype]) {
      return cb(new Error('Only JPG, PNG, WebP, or GIF images are allowed.'));
    }
    cb(null, true);
  },
});

// --- Auth routes ---
app.get('/api/auth/me', (req, res) => {
  res.json({ authenticated: isAuthenticated(req) });
});

app.post('/api/auth/login', (req, res) => {
  const { password } = req.body || {};
  if (!verifyPassword(password)) {
    return res.status(401).json({ error: 'Invalid admin password.' });
  }
  const token = createSessionToken();
  setSessionCookie(res, token);
  res.json({ authenticated: true });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ authenticated: false });
});

// --- Public read-only routes ---
app.get('/api/themes', (_req, res) => {
  res.json({ themes: THEMES });
});

app.get('/api/stories', (req, res) => {
  const { theme, q } = req.query;
  let stories = readStories().filter((s) => s.status === 'published');

  if (theme && theme !== 'all') {
    stories = stories.filter((s) => s.theme === theme);
  }

  if (q && typeof q === 'string' && q.trim()) {
    const needle = q.trim().toLowerCase();
    stories = stories.filter(
      (s) =>
        s.guestName.toLowerCase().includes(needle) ||
        s.guestRole.toLowerCase().includes(needle) ||
        s.topic.toLowerCase().includes(needle) ||
        s.excerpt.toLowerCase().includes(needle) ||
        s.telegramHandle.toLowerCase().includes(needle)
    );
  }

  stories.sort((a, b) => b.weekNumber - a.weekNumber || b.publishedAt.localeCompare(a.publishedAt));
  res.json({ stories });
});

app.get('/api/stories/:slug', (req, res) => {
  const stories = readStories();
  const authed = isAuthenticated(req);
  const story = stories.find(
    (s) => s.slug === req.params.slug && (s.status === 'published' || authed)
  );
  if (!story) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  const published = stories
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.weekNumber - b.weekNumber);
  const idx = published.findIndex((s) => s.id === story.id);
  const prevStory = idx > 0 ? { slug: published[idx - 1].slug, guestName: published[idx - 1].guestName, weekNumber: published[idx - 1].weekNumber } : null;
  const nextStory = idx !== -1 && idx < published.length - 1 ? { slug: published[idx + 1].slug, guestName: published[idx + 1].guestName, weekNumber: published[idx + 1].weekNumber } : null;

  res.json({ story, prevStory, nextStory });
});

// Public visitor suggestions (recommend a creator / suggest questions)
app.post('/api/suggestions', (req, res) => {
  const result = sanitizeSuggestionInput(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  const suggestions = readSuggestions();
  const created = {
    id: `sug-${crypto.randomUUID()}`,
    ...result.data,
    createdAt: new Date().toISOString(),
  };
  suggestions.unshift(created);
  writeSuggestions(suggestions);
  res.status(201).json({ submitted: true, id: created.id });
});

// --- Admin-only routes ---
app.get('/api/admin/suggestions', requireAdmin, (_req, res) => {
  const suggestions = readSuggestions().sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  res.json({ suggestions });
});

app.patch('/api/admin/suggestions/:id', requireAdmin, (req, res) => {
  const suggestions = readSuggestions();
  const idx = suggestions.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Suggestion not found.' });
  }
  const nextStatus = req.body?.status === 'reviewed' ? 'reviewed' : 'new';
  suggestions[idx] = { ...suggestions[idx], status: nextStatus };
  writeSuggestions(suggestions);
  res.json({ suggestion: suggestions[idx] });
});

app.delete('/api/admin/suggestions/:id', requireAdmin, (req, res) => {
  const suggestions = readSuggestions();
  const exists = suggestions.some((s) => s.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ error: 'Suggestion not found.' });
  }
  writeSuggestions(suggestions.filter((s) => s.id !== req.params.id));
  res.json({ deleted: true });
});
app.get('/api/admin/stories', requireAdmin, (_req, res) => {
  const stories = readStories().sort(
    (a, b) => b.weekNumber - a.weekNumber || b.updatedAt.localeCompare(a.updatedAt)
  );
  res.json({ stories });
});

app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

app.post('/api/stories', requireAdmin, (req, res) => {
  const stories = readStories();
  const result = sanitizeStoryInput(req.body, stories);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }
  const now = new Date().toISOString();
  const created = {
    id: `story-${crypto.randomUUID()}`,
    ...result.data,
    createdAt: now,
    updatedAt: now,
  };
  stories.push(created);
  writeStories(stories);
  res.status(201).json({ story: created });
});

app.put('/api/stories/:id', requireAdmin, (req, res) => {
  const stories = readStories();
  const index = stories.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Story not found.' });
  }
  const existing = stories[index];
  const result = sanitizeStoryInput(req.body, stories, existing.id);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  const updated = {
    ...existing,
    ...result.data,
    updatedAt: new Date().toISOString(),
  };
  stories[index] = updated;
  writeStories(stories);

  if (existing.profileImage && existing.profileImage !== updated.profileImage) {
    deleteLocalUploadIfUnused(existing.profileImage, stories);
  }

  res.json({ story: updated });
});

app.delete('/api/stories/:id', requireAdmin, (req, res) => {
  const stories = readStories();
  const target = stories.find((s) => s.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Story not found.' });
  }
  const remaining = stories.filter((s) => s.id !== req.params.id);
  writeStories(remaining);
  deleteLocalUploadIfUnused(target.profileImage, remaining);
  res.json({ deleted: true });
});

// Serve built frontend in production
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err && err.status === 404) {
    return res.status(404).json({ error: 'Not found.' });
  }
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`GDG AASTU Creator's Corner server listening on http://localhost:${PORT}`);
});

