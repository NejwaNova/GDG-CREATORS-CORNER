import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Search, Sparkles, Terminal } from 'lucide-react';
import { fetchStories } from '../api';
import { THEMES, getThemeMeta } from '../themes';
import type { Story } from '../types';
import { GuestAvatar } from '../components/GuestAvatar';
import { CommunitySuggestSection } from '../components/CommunitySuggestSection';

export function HomePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTheme, setActiveTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      fetchStories({ theme: activeTheme, q: searchQuery })
        .then((data) => {
          if (!cancelled) setStories(data);
        })
        .catch((err: Error) => {
          if (!cancelled) setError(err.message || 'Failed to load archive.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeTheme, searchQuery]);

  return (
    <div className="bg-subtle-grid">
      {/* Hero */}
      <section className="border-b border-slate-200/80 bg-white/80">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-[#4285F4]" />
              <span>WEEKLY &ldquo;The Creator's Corner&rdquo; SERIES</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]">
              Honest lessons from the creators &amp; builders shaping our tech community.
            </h1>

            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Telegram posts get buried as the weeks go by. <strong className="font-semibold text-slate-900">The Creator&apos;s Corner</strong> is GDG AASTU&apos;s permanent archive—giving every weekly guest a shareable home for the advice, tricks, and real stories they shared with beginners.
            </p>

            {/* Quick terminal teaser */}
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0D1117] px-4 py-2.5 font-mono text-xs text-slate-200 shadow-sm">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">
                $ archive --series=&quot;GDG AASTU Content Team&quot; --mode=read-only
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Calendar className="h-3.5 w-3.5" />
              <span>Filter by Monthly Rotating Theme</span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest, topic, or @handle..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTheme('all')}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${activeTheme === 'all'
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
            >
              All Themes
            </button>

            {THEMES.map((theme) => {
              const isActive = activeTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setActiveTheme(theme.id)}
                  title={theme.shortDesc}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${isActive
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <span className={`h-2 w-2 rounded-full ${theme.dotClass}`} />
                  <span>{theme.label}</span>
                  <span
                    className={`hidden rounded px-1.5 py-0.5 font-mono text-[10px] sm:inline-block ${isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                  >
                    W{theme.weekCycle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
              No matching stories yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search filter or switching themes.
            </p>
            {(activeTheme !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveTheme('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-xl border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {stories.map((story) => {
              const themeMeta = getThemeMeta(story.theme);
              return (
                <Link
                  key={story.id}
                  to={`/story/${story.slug}`}
                  className={`group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${themeMeta.borderHoverClass}`}
                >
                  <div>
                    {/* Top meta */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                        WEEK {String(story.weekNumber).padStart(2, '0')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${themeMeta.badgeClasses}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${themeMeta.dotClass}`} />
                        {themeMeta.label}
                      </span>
                    </div>

                    {/* Guest identity */}
                    <div className="mt-5 flex items-center gap-3.5">
                      <GuestAvatar
                        src={story.profileImage}
                        name={story.guestName}
                        theme={story.theme}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-lg font-bold text-slate-900 group-hover:text-blue-700">
                          {story.guestName}
                        </h2>
                        <p className="truncate text-xs font-medium text-slate-500">
                          {story.guestRole || 'Community Guest'}
                          {story.telegramHandle ? ` · ${story.telegramHandle}` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Topic & Excerpt */}
                      <h3 className="mt-4 break-words font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">
                        {story.topic}
                      </h3>
                        <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-slate-600">
                          {story.excerpt || story.intro}
                        </p>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                        <span className="font-mono">
                          {story.qa.length} {story.qa.length === 1 ? 'prompt' : 'prompts'} · {story.publishedAt}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-900 transition-transform group-hover:translate-x-0.5">
                          Read story
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                    );
            })}
                  </div>
        )}
                </section>

      {/* Origin & Format Section */ }
              <section id="about-series" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
                  <div className="grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                      <p className="font-mono text-xs font-semibold tracking-wider text-[#4285F4] uppercase">
                        Where It Came From
                      </p>
                      <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                        Community first, straight from the builders around us.
                      </h2>
                      <p className="text-sm leading-relaxed text-slate-600">
                        When Kirubel shared that this year&apos;s GDG AASTU theme is <strong>community</strong>, the Content Team stepped back from generic weekly tech posts. The richest advice doesn&apos;t come from us broadcasting slides—it comes from Telegram creators, developers, and community builders already helping beginners every day.
                      </p>
                      <p className="text-sm leading-relaxed text-slate-600">
                        Every outreach goes out as the <strong>GDG AASTU Content Team</strong>, blending lessons tailored to each guest&apos;s journey with practical questions students actually ask.
                      </p>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
                      {THEMES.map((theme) => (
                        <div
                          key={theme.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold text-slate-500">
                              WEEK {theme.weekCycle} ROTATION
                            </span>
                            <span className={`h-2.5 w-2.5 rounded-full ${theme.dotClass}`} />
                          </div>
                          <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                            {theme.label}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {theme.shortDesc}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
              {/* Community Suggestions: Recommend Creators & Suggest Questions */ }
              <CommunitySuggestSection />
    </div>
        );
}

