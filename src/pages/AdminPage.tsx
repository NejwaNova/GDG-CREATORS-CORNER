import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  HelpCircle,
  ImagePlus,
  Inbox,
  Lock,
  LogOut,
  MessageSquarePlus,
  Plus,
  Send,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  checkAdminAuth,
  createStory,
  deleteStory,
  deleteSuggestion,
  fetchAdminStories,
  fetchAdminSuggestions,
  loginAdmin,
  logoutAdmin,
  updateStory,
  updateSuggestionStatus,
  uploadProfileImage,
} from '../api';
import { THEMES, getThemeMeta } from '../themes';
import type { QAItem, Story, ThemeId, VisitorSuggestion } from '../types';
import { GuestAvatar } from '../components/GuestAvatar';
import { TerminalQuestionBar } from '../components/TerminalQuestionBar';

interface StoryDraft {
  id?: string;
  slug: string;
  weekNumber: number;
  theme: ThemeId;
  topic: string;
  excerpt: string;
  guestName: string;
  guestRole: string;
  telegramHandle: string;
  profileImage: string;
  socials: {
    telegram: string;
    github: string;
    linkedin: string;
    website: string;
  };
  intro: string;
  qa: QAItem[];
  takeawaysText: string;
  publishedAt: string;
  status: 'published' | 'draft';
}

const PRACTICAL_PROMPT_IDEAS = [
  'What is one thing you wish you knew when you were just starting out?',
  'Practical question: What actually wins a hackathon?',
  'What lesson from peers or a tech community changed how you learn?',
  'What habit outside of coding helps you avoid burnout and keep growing?',
];

function createEmptyDraft(existingStories: Story[]): StoryDraft {
  const maxWeek = existingStories.reduce((max, s) => Math.max(max, s.weekNumber || 0), 0);
  const nextWeek = maxWeek + 1;
  const rotatingTheme = THEMES[(nextWeek - 1) % THEMES.length].id;

  return {
    slug: '',
    weekNumber: nextWeek,
    theme: rotatingTheme,
    topic: '',
    excerpt: '',
    guestName: '',
    guestRole: '',
    telegramHandle: '',
    profileImage: '',
    socials: { telegram: '', github: '', linkedin: '', website: '' },
    intro: '',
    qa: [{ id: 'q-1', question: '', answer: '' }],
    takeawaysText: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    status: 'published',
  };
}

function storyToDraft(story: Story): StoryDraft {
  return {
    id: story.id,
    slug: story.slug,
    weekNumber: story.weekNumber,
    theme: story.theme,
    topic: story.topic,
    excerpt: story.excerpt,
    guestName: story.guestName,
    guestRole: story.guestRole,
    telegramHandle: story.telegramHandle,
    profileImage: story.profileImage,
    socials: {
      telegram: story.socials?.telegram || '',
      github: story.socials?.github || '',
      linkedin: story.socials?.linkedin || '',
      website: story.socials?.website || '',
    },
    intro: story.intro,
    qa: story.qa.length > 0 ? story.qa : [{ id: 'q-1', question: '', answer: '' }],
    takeawaysText: (story.takeaways || []).join('\n'),
    publishedAt: story.publishedAt,
    status: story.status,
  };
}

function formatTelegramPost(story: Story): string {
  const themeMeta = getThemeMeta(story.theme);
  const origin = window.location.origin;
  const url = `${origin}/story/${story.slug}`;
  const firstQa = story.qa[0];
  const lines = [
    `🎙 GDG AASTU | The Creator's Corner — Week ${String(story.weekNumber).padStart(2, '0')}`,
    `Theme: ${themeMeta.label}`,
    ``,
    `Guest: ${story.guestName} (${story.guestRole || 'Community Voice'})${story.telegramHandle ? ` · ${story.telegramHandle}` : ''}`,
    `Topic: ${story.topic}`,
    ``,
  ];
  if (firstQa?.question) {
    lines.push('```');
    lines.push(`$ ${firstQa.question}`);
    lines.push('```');
    if (firstQa.answer) {
      lines.push(firstQa.answer.slice(0, 260) + (firstQa.answer.length > 260 ? '...' : ''));
    }
    lines.push('');
  }
  lines.push(`📖 Read the full story & permanent archive:`);
  lines.push(url);
  lines.push('');
  lines.push(`— GDG AASTU Content Team`);
  return lines.join('\n');
}

const OUTREACH_TEMPLATE = `Hi [Guest Name],

We're reaching out from the GDG AASTU Content Team!

This year our chapter's theme is Community, and we're running a weekly series called "The Creator's Corner" (Community Voices) to spotlight creators, developers, and community builders who already share honest lessons with beginners.

We'd love to feature you for Week [Number] under our "[Theme Name]" spotlight. It's a short async Q&A (3–4 questions)—mixing lessons from your own journey (like [tailored story detail]) with practical advice beginners can apply right away.

Every guest gets a permanent, shareable page on our Creator's Corner archive alongside our Telegram feature.

Would you be open to sharing your voice this week?

Best,
GDG AASTU Content Team`;

export function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [stories, setStories] = useState<Story[]>([]);
  const [suggestions, setSuggestions] = useState<VisitorSuggestion[]>([]);
  const [activeTab, setActiveTab] = useState<'stories' | 'inbox'>('stories');
  const [loadingStories, setLoadingStories] = useState(false);
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');
  const [showOutreach, setShowOutreach] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadStories = async () => {
    setLoadingStories(true);
    try {
      const [storyList, suggestionList] = await Promise.all([
        fetchAdminStories(),
        fetchAdminSuggestions(),
      ]);
      setStories(storyList);
      setSuggestions(suggestionList);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not load dashboard.');
    } finally {
      setLoadingStories(false);
    }
  };

  useEffect(() => {
    checkAdminAuth()
      .then((ok) => {
        setAuthenticated(ok);
        if (ok) loadStories();
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const ok = await loginAdmin(password);
      if (ok) {
        setAuthenticated(true);
        setPassword('');
        await loadStories();
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAuthenticated(false);
    setStories([]);
    setSuggestions([]);
    setDraft(null);
  };

  const handleToggleSuggestion = async (item: VisitorSuggestion) => {
    const nextStatus = item.status === 'new' ? 'reviewed' : 'new';
    const updated = await updateSuggestionStatus(item.id, nextStatus);
    setSuggestions((prev) => prev.map((s) => (s.id === item.id ? updated : s)));
  };

  const handleDeleteSuggestion = async (item: VisitorSuggestion) => {
    await deleteSuggestion(item.id);
    setSuggestions((prev) => prev.filter((s) => s.id !== item.id));
    notify('Suggestion removed.');
  };

  const handleStartDraftFromSuggestion = (item: VisitorSuggestion) => {
    const base = createEmptyDraft(stories);
    const contact = item.creatorContact || '';
    const isUrl = contact.startsWith('http://') || contact.startsWith('https://');
    const handle = contact.startsWith('@') ? contact : '';
    const validTheme =
      item.theme !== 'any' ? (item.theme as ThemeId) : base.theme;

    setFormError('');
    setDraft({
      ...base,
      guestName: item.type === 'creator' ? item.creatorName : '',
      telegramHandle: handle,
      socials: {
        ...base.socials,
        telegram: isUrl ? contact : handle ? `https://t.me/${handle.slice(1)}` : '',
      },
      theme: validTheme,
      intro: item.reason || '',
      qa:
        item.questions.length > 0
          ? item.questions.map((q, idx) => ({
              id: `q-${idx + 1}`,
              question: q,
              answer: '',
            }))
          : base.qa,
      status: 'draft',
    });
    setActiveTab('stories');
  };

  const handleImageFile = async (file: File | undefined) => {
    if (!file || !draft) return;
    setFormError('');
    setUploadingImage(true);
    try {
      const url = await uploadProfileImage(file);
      setDraft((prev) => (prev ? { ...prev, profileImage: url } : prev));
      notify('Profile image uploaded.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        slug: draft.slug,
        weekNumber: draft.weekNumber,
        theme: draft.theme,
        topic: draft.topic,
        excerpt: draft.excerpt,
        guestName: draft.guestName,
        guestRole: draft.guestRole,
        telegramHandle: draft.telegramHandle,
        profileImage: draft.profileImage,
        socials: draft.socials,
        intro: draft.intro,
        qa: draft.qa,
        takeaways: draft.takeawaysText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        publishedAt: draft.publishedAt,
        status: draft.status,
      };

      if (draft.id) {
        await updateStory(draft.id, payload);
        notify('Story updated.');
      } else {
        await createStory(payload);
        notify('New guest story created.');
      }
      await loadStories();
      setDraft(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (story: Story) => {
    const confirmed = window.confirm(
      `Delete "${story.guestName} — ${story.topic}"? This cannot be undone.`
    );
    if (!confirmed) return;
    await deleteStory(story.id);
    await loadStories();
    notify('Story deleted.');
  };

  const handleCopyTelegram = async (story: Story) => {
    try {
      await navigator.clipboard.writeText(formatTelegramPost(story));
      setCopiedId(story.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      notify('Clipboard unavailable.');
    }
  };

  const updateQaItem = (index: number, field: 'question' | 'answer', value: string) => {
    if (!draft) return;
    const nextQa = draft.qa.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    setDraft({ ...draft, qa: nextQa });
  };

  const moveQaItem = (index: number, direction: -1 | 1) => {
    if (!draft) return;
    const target = index + direction;
    if (target < 0 || target >= draft.qa.length) return;
    const nextQa = [...draft.qa];
    [nextQa[index], nextQa[target]] = [nextQa[target], nextQa[index]];
    setDraft({ ...draft, qa: nextQa });
  };

  const removeQaItem = (index: number) => {
    if (!draft || draft.qa.length <= 1) return;
    setDraft({ ...draft, qa: draft.qa.filter((_, idx) => idx !== index) });
  };

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-slate-500">
        Checking session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bg-subtle-grid py-16">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
              Creator&apos;s Corner Admin
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Visitors have read-only access. Sign in with your admin password to publish stories and upload guest profile images.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                {loggingIn ? 'Signing in...' : 'Sign In to Editor'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Admin Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Content Team Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish weekly Community Voices stories, upload guest profile photos, and copy Telegram posts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowOutreach((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Outreach Template
          </button>

          {!draft && (
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setDraft(createEmptyDraft(stories));
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              New Guest Story
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      {/* Outreach Template Helper */}
      {showOutreach && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                General Guest Outreach Template
              </h2>
              <p className="text-xs text-slate-500">
                Signed &ldquo;GDG AASTU Content Team&rdquo; so the series belongs to the team.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(OUTREACH_TEMPLATE);
                  notify('Outreach template copied!');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
              <button
                type="button"
                onClick={() => setShowOutreach(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-50 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-700">
            {OUTREACH_TEMPLATE}
          </pre>
        </div>
      )}

      {/* Story Editor Form */}
      {draft ? (
        <form
          onSubmit={handleSave}
          className="mt-6 space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {draft.id ? `Editing: ${draft.guestName}` : 'Publish New Guest Story'}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          {/* Guest Profile Image Upload + Core Info */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-4">
              <span className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Guest Profile Image
              </span>
              <div className="mt-4 flex flex-col items-center gap-4 text-center">
                <GuestAvatar
                  src={draft.profileImage}
                  name={draft.guestName || 'Guest'}
                  theme={draft.theme}
                  size="lg"
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => handleImageFile(e.target.files?.[0])}
                />

                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {uploadingImage ? (
                      <>
                        <Upload className="h-3.5 w-3.5 animate-bounce" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-3.5 w-3.5" />
                        {draft.profileImage ? 'Replace Photo' : 'Upload Photo'}
                      </>
                    )}
                  </button>

                  {draft.profileImage && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, profileImage: '' })}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-slate-500">
                  JPG, PNG, WebP or GIF up to 5 MB. Stored locally on the server.
                </p>

                <div className="w-full text-left">
                  <label className="block text-[11px] font-medium text-slate-500">
                    Or paste an image URL
                  </label>
                  <input
                    type="text"
                    value={draft.profileImage}
                    onChange={(e) => setDraft({ ...draft, profileImage: e.target.value })}
                    placeholder="/uploads/... or https://..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Guest Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={draft.guestName}
                  onChange={(e) => setDraft({ ...draft, guestName: e.target.value })}
                  placeholder="e.g., Dawit Tadesse"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Role / Headline
                </label>
                <input
                  type="text"
                  value={draft.guestRole}
                  onChange={(e) => setDraft({ ...draft, guestRole: e.target.value })}
                  placeholder="e.g., Software Engineer at INSA"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Week Number *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={draft.weekNumber}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      weekNumber: Math.max(1, Number.parseInt(e.target.value || '1', 10)),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Monthly Rotating Theme *
                </label>
                <select
                  value={draft.theme}
                  onChange={(e) => setDraft({ ...draft, theme: e.target.value as ThemeId })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                >
                  {THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      Week {t.weekCycle}: {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Story Topic Title *
                </label>
                <input
                  type="text"
                  required
                  value={draft.topic}
                  onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
                  placeholder="e.g., From Summer Camp Curiosity to Shipping Production Systems at INSA"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Telegram Handle
                </label>
                <input
                  type="text"
                  value={draft.telegramHandle}
                  onChange={(e) => setDraft({ ...draft, telegramHandle: e.target.value })}
                  placeholder="@username"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Permanent URL Slug (auto if blank)
                </label>
                <input
                  type="text"
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                  placeholder="e.g., dawit-tadesse-insa"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Publish Date
                </label>
                <input
                  type="date"
                  value={draft.publishedAt}
                  onChange={(e) => setDraft({ ...draft, publishedAt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Visibility Status
                </label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as 'published' | 'draft' })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
                >
                  <option value="published">Published (Visible to visitors)</option>
                  <option value="draft">Draft (Hidden from public)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Excerpt, Intro, Social Links */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Card Excerpt (short summary for archive grid)
              </label>
              <textarea
                rows={2}
                value={draft.excerpt}
                onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                placeholder="1–2 sentence hook shown on the home page archive card..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Guest Intro / Story Context
              </label>
              <textarea
                rows={2}
                value={draft.intro}
                onChange={(e) => setDraft({ ...draft, intro: e.target.value })}
                placeholder="Introduce who the guest is and their background..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="url"
              value={draft.socials.telegram}
              onChange={(e) =>
                setDraft({ ...draft, socials: { ...draft.socials, telegram: e.target.value } })
              }
              placeholder="Telegram URL (https://t.me/...)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
            />
            <input
              type="url"
              value={draft.socials.github}
              onChange={(e) =>
                setDraft({ ...draft, socials: { ...draft.socials, github: e.target.value } })
              }
              placeholder="GitHub URL"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
            />
            <input
              type="url"
              value={draft.socials.linkedin}
              onChange={(e) =>
                setDraft({ ...draft, socials: { ...draft.socials, linkedin: e.target.value } })
              }
              placeholder="LinkedIn URL"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
            />
            <input
              type="url"
              value={draft.socials.website}
              onChange={(e) =>
                setDraft({ ...draft, socials: { ...draft.socials, website: e.target.value } })
              }
              placeholder="Website / Portfolio URL"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
            />
          </div>

          {/* Terminal Q&A Builder */}
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Terminal Q&amp;A Prompts
                </h3>
                <p className="text-xs text-slate-500">
                  Each question renders inside a dark terminal bar echoing your Telegram code-block style.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    qa: [
                      ...draft.qa,
                      { id: `q-${Date.now()}`, question: '', answer: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Question
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRACTICAL_PROMPT_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      qa: [
                        ...draft.qa,
                        { id: `q-${Date.now()}`, question: idea, answer: '' },
                      ],
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                >
                  + {idea}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {draft.qa.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      PROMPT #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveQaItem(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQaItem(idx, 1)}
                        disabled={idx === draft.qa.length - 1}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQaItem(idx)}
                        disabled={draft.qa.length <= 1}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-white disabled:opacity-30"
                        title="Remove question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {item.question && (
                    <TerminalQuestionBar
                      index={idx}
                      question={item.question}
                      theme={draft.theme}
                    />
                  )}

                  <input
                    type="text"
                    required
                    value={item.question}
                    onChange={(e) => updateQaItem(idx, 'question', e.target.value)}
                    placeholder="Type the interview question..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm focus:border-slate-400 focus:outline-none"
                  />

                  <textarea
                    rows={4}
                    required
                    value={item.answer}
                    onChange={(e) => updateQaItem(idx, 'answer', e.target.value)}
                    placeholder="Guest's answer (use blank lines for paragraphs)..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-slate-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Takeaways */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Key Takeaways (one bullet per line, optional)
            </label>
            <textarea
              rows={3}
              value={draft.takeawaysText}
              onChange={(e) => setDraft({ ...draft, takeawaysText: e.target.value })}
              placeholder="One practical takeaway per line..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : draft.id ? 'Save Changes' : 'Publish Story'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 space-y-5">
          {/* Stories vs Community Inbox tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('stories')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === 'stories'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Stories ({stories.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('inbox')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === 'inbox'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Inbox className="h-4 w-4" />
              <span>Community Inbox</span>
              {suggestions.filter((s) => s.status === 'new').length > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                    activeTab === 'inbox'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {suggestions.filter((s) => s.status === 'new').length} new
                </span>
              )}
            </button>
          </div>

          {activeTab === 'stories' ? (
            /* Admin Story List */
            <div className="space-y-3">
              {loadingStories ? (
                <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ) : stories.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  No stories yet. Click &ldquo;New Guest Story&rdquo; to publish your first Community Voices feature.
                </div>
              ) : (
                stories.map((story) => {
                  const themeMeta = getThemeMeta(story.theme);
                  return (
                    <div
                      key={story.id}
                      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <GuestAvatar
                          src={story.profileImage}
                          name={story.guestName}
                          theme={story.theme}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-slate-500">
                              W{String(story.weekNumber).padStart(2, '0')}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${themeMeta.badgeClasses}`}
                            >
                              {themeMeta.label}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                story.status === 'published'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {story.status}
                            </span>
                          </div>
                          <h3 className="mt-1 truncate font-display text-base font-bold text-slate-900">
                            {story.guestName} — {story.topic}
                          </h3>
                          <p className="truncate text-xs text-slate-500">
                            /story/{story.slug} · {story.qa.length} prompts
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyTelegram(story)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {copiedId === story.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Send className="h-3.5 w-3.5 text-sky-600" />
                              Copy Telegram
                            </>
                          )}
                        </button>

                        <Link
                          to={`/story/${story.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            setFormError('');
                            setDraft(storyToDraft(story));
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(story)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Visitor Recommendations & Questions Inbox */
            <div className="space-y-3">
              {loadingStories ? (
                <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ) : suggestions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  No visitor recommendations or questions yet.
                </div>
              ) : (
                suggestions.map((item) => {
                  const themeLabel =
                    item.theme === 'any'
                      ? 'Any Theme'
                      : getThemeMeta(item.theme).label;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border bg-white p-4 shadow-xs sm:p-5 ${
                        item.status === 'new'
                          ? 'border-blue-200'
                          : 'border-slate-200 opacity-85'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.type === 'creator'
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-purple-50 text-purple-700'
                              }`}
                            >
                              {item.type === 'creator' ? (
                                <UserPlus className="h-3 w-3" />
                              ) : (
                                <HelpCircle className="h-3 w-3" />
                              )}
                              {item.type === 'creator'
                                ? 'Creator Recommendation'
                                : 'Visitor Question'}
                            </span>
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                              {themeLabel}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                item.status === 'new'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {item.status}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              {item.createdAt.slice(0, 10)}
                            </span>
                          </div>

                          {(item.creatorName || item.creatorContact) && (
                            <p className="font-display text-base font-bold break-words text-slate-900">
                              {item.creatorName || 'Target Guest'}
                              {item.creatorContact ? (
                                <span className="ml-2 font-mono text-xs font-medium text-slate-500">
                                  ({item.creatorContact})
                                </span>
                              ) : null}
                            </p>
                          )}

                          {item.reason && (
                            <p className="text-sm leading-relaxed break-words text-slate-700">
                              {item.reason}
                            </p>
                          )}

                          {item.questions.length > 0 && (
                            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-[#0D1117] p-3 font-mono text-xs text-slate-100">
                              {item.questions.map((q, qIdx) => (
                                <p key={qIdx} className="break-words">
                                  <span className="mr-2 text-emerald-400">$</span>
                                  {q}
                                </p>
                              ))}
                            </div>
                          )}

                          {item.submittedBy && (
                            <p className="text-xs text-slate-500">
                              Submitted by <span className="font-medium text-slate-700">{item.submittedBy}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartDraftFromSuggestion(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Start Draft
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSuggestion(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {item.status === 'new' ? 'Mark Reviewed' : 'Reopen'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSuggestion(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

