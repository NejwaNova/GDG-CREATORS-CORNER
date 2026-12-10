import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Lightbulb,
  Send,
  Share2,
} from 'lucide-react';
import { fetchStoryBySlug } from '../api';
import { getThemeMeta } from '../themes';
import type { Story, StoryNavRef } from '../types';
import { GuestAvatar } from '../components/GuestAvatar';
import { TerminalQuestionBar } from '../components/TerminalQuestionBar';

export function StoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [prevStory, setPrevStory] = useState<StoryNavRef | null>(null);
  const [nextStory, setNextStory] = useState<StoryNavRef | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchStoryBySlug(slug)
      .then((res) => {
        if (!cancelled) {
          setStory(res.story);
          setPrevStory(res.prevStory);
          setNextStory(res.nextStory);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Story not found.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-72 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Story Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error || 'This Community Voices issue does not exist or is not published yet.'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Archive
        </Link>
      </div>
    );
  }

  const themeMeta = getThemeMeta(story.theme);

  const socialLinks = [
    story.socials?.telegram && { label: story.telegramHandle || 'Telegram', href: story.socials.telegram },
    story.socials?.github && { label: 'GitHub', href: story.socials.github },
    story.socials?.linkedin && { label: 'LinkedIn', href: story.socials.linkedin },
    story.socials?.website && { label: 'Website', href: story.socials.website },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article className="bg-subtle-grid pb-12">
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Community Voices
          </Link>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:text-slate-900"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Permanent link copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share permanent link</span>
              </>
            )}
          </button>
        </div>

        {/* Guest Header Card */}
        <header className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg bg-slate-900 px-3 py-1 font-mono text-xs font-semibold text-white">
              WEEK {String(story.weekNumber).padStart(2, '0')}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${themeMeta.badgeClasses}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${themeMeta.dotClass}`} />
              {themeMeta.label}
            </span>
            {story.status === 'draft' && (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-semibold text-amber-800">
                DRAFT PREVIEW
              </span>
            )}
            <span className="font-mono text-xs text-slate-500 sm:ml-auto">
              {story.publishedAt}
            </span>
          </div>

          <h1 className="mt-5 break-words font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl sm:leading-tight">
            {story.topic}
          </h1>

          {/* Guest Profile Strip */}
          <div className="mt-7 flex flex-col gap-5 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <GuestAvatar
              src={story.profileImage}
              name={story.guestName}
              theme={story.theme}
              size="lg"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {story.guestName}
                </h2>
                <p className="text-sm font-medium text-slate-600">
                  {story.guestRole}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {story.telegramHandle && !story.socials?.telegram && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700">
                    <Send className="h-3 w-3 text-sky-600" />
                    {story.telegramHandle}
                  </span>
                )}
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {story.intro && (
            <p className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 text-[15px] leading-relaxed text-slate-700">
              {story.intro}
            </p>
          )}
        </header>

        {/* Terminal Q&A Thread */}
        <section className="mt-8 space-y-8">
          {story.qa.map((item, idx) => (
            <div
              key={item.id || idx}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8"
            >
              <TerminalQuestionBar
                index={idx}
                question={item.question}
                theme={story.theme}
              />

              <div className="mt-5 space-y-4 px-1 text-[15px] leading-7 text-slate-700 sm:text-base">
                {item.answer
                  .split(/\n{2,}/)
                  .map((para) => para.trim())
                  .filter(Boolean)
                  .map((para, pIdx) => (
                    <p key={pIdx} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
              </div>
            </div>
          ))}
        </section>

        {/* Key Takeaways */}
        {story.takeaways && story.takeaways.length > 0 && (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Lightbulb className="h-4 w-4" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Key Takeaways for Beginners
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5">
              {story.takeaways.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-900" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Attribution & Community Prompt */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <span>
            Curated by <strong className="text-slate-700">GDG AASTU Content Team</strong> · Permanent Community Voices Archive
          </span>
          <a
            href="/#community-suggest"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            Recommend a creator or ask a question
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {(prevStory || nextStory) && (
          <nav className="mt-6 grid gap-4 sm:grid-cols-2">
            {prevStory ? (
              <Link
                to={`/story/${prevStory.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    PREVIOUS · WEEK {String(prevStory.weekNumber).padStart(2, '0')}
                  </span>
                  <p className="mt-0.5 font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                    {prevStory.guestName}
                  </p>
                </div>
                <ArrowLeft className="h-4 w-4 text-slate-400" />
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextStory && (
              <Link
                to={`/story/${nextStory.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-right shadow-xs transition-colors hover:border-slate-300"
              >
                <ArrowRight className="h-4 w-4 text-slate-400" />
                <div>
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    NEXT · WEEK {String(nextStory.weekNumber).padStart(2, '0')}
                  </span>
                  <p className="mt-0.5 font-display text-sm font-bold text-slate-900 group-hover:text-blue-700">
                    {nextStory.guestName}
                  </p>
                </div>
              </Link>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}

