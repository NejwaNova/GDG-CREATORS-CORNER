import { useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Plus,
  Send,
  Terminal,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { submitVisitorSuggestion } from '../api';
import { THEMES } from '../themes';
import type { SuggestionType } from '../types';

export function CommunitySuggestSection() {
  const [mode, setMode] = useState<SuggestionType>('creator');
  const [creatorName, setCreatorName] = useState('');
  const [creatorContact, setCreatorContact] = useState('');
  const [theme, setTheme] = useState('any');
  const [reason, setReason] = useState('');
  const [questions, setQuestions] = useState<string[]>(['']);
  const [submittedBy, setSubmittedBy] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedType, setSubmittedType] = useState<SuggestionType | null>(null);

  const handleQuestionChange = (index: number, value: string) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? value : q)));
  };

  const addQuestionField = () => {
    if (questions.length >= 6) return;
    setQuestions((prev) => [...prev, '']);
  };

  const removeQuestionField = (index: number) => {
    if (questions.length <= 1) {
      setQuestions(['']);
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForm = (nextMode: SuggestionType = mode) => {
    setMode(nextMode);
    setCreatorName('');
    setCreatorContact('');
    setTheme('any');
    setReason('');
    setQuestions(['']);
    setSubmittedBy('');
    setError('');
    setSubmittedType(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanedQuestions = questions.map((q) => q.trim()).filter(Boolean);

    if (mode === 'creator' && !creatorName.trim()) {
      setError('Please enter the creator or builder name.');
      return;
    }
    if (mode === 'question' && cleanedQuestions.length === 0) {
      setError('Please write at least one question you want us to ask.');
      return;
    }

    setSubmitting(true);
    try {
      await submitVisitorSuggestion({
        type: mode,
        creatorName: creatorName.trim(),
        creatorContact: creatorContact.trim(),
        theme,
        reason: reason.trim(),
        questions: cleanedQuestions,
        submittedBy: submittedBy.trim(),
      });
      setSubmittedType(mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send suggestion.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="community-suggest"
      className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:pb-16"
    >
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-12">
          {/* Left editorial callout */}
          <div className="flex flex-col justify-between border-b border-slate-200 bg-[#0D1117] p-6 text-slate-100 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:border-slate-800">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-400">
                <Terminal className="h-3.5 w-3.5" />
                <span>SHAPE THE NEXT ISSUE</span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Who should we spotlight next—and what should we ask?
              </h2>

              <p className="text-sm leading-relaxed text-slate-300">
                Visitors are read-only on published stories, but this corner belongs to the community. Recommend a Telegram creator, AASTU builder, or engineer whose lessons beginners need—or drop the exact questions you want the{' '}
                <strong className="font-semibold text-white">GDG AASTU Content Team</strong>{' '}
                to ask in upcoming interviews.
              </p>
            </div>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-slate-800 bg-[#161B22] p-4 font-mono text-xs text-slate-300">
              <p className="text-slate-400">// Examples you can submit:</p>
              <p className="text-emerald-400">$ recommend &quot;@telegram_creator&quot;</p>
              <p className="text-sky-400">$ ask &quot;How did you land your first internship?&quot;</p>
              <p className="text-amber-300">$ ask &quot;What actually wins a 48h hackathon?&quot;</p>
            </div>
          </div>

          {/* Right interactive form */}
          <div className="p-5 sm:p-8 lg:col-span-7">
            {/* Mode Switcher */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setMode('creator');
                  setError('');
                  setSubmittedType(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  mode === 'creator'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Recommend a Creator</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('question');
                  setError('');
                  setSubmittedType(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  mode === 'question'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Suggest Questions</span>
              </button>
            </div>

            {submittedType ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center sm:p-8">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {submittedType === 'creator'
                    ? 'Creator recommendation received!'
                    : 'Questions sent to GDG AASTU Content Team!'}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Thank you for helping shape The Creator&apos;s Corner. Our team reviews every suggestion before reaching out to upcoming guests.
                </p>
                <button
                  type="button"
                  onClick={() => resetForm(submittedType)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Send another suggestion
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                {mode === 'creator' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Creator / Guest Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={creatorName}
                        onChange={(e) => setCreatorName(e.target.value)}
                        placeholder="e.g., Abebe Kebede"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Telegram @handle or Channel Link
                      </label>
                      <input
                        type="text"
                        value={creatorContact}
                        onChange={(e) => setCreatorContact(e.target.value)}
                        placeholder="e.g., @channel_name or https://t.me/..."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Who is this question for? (optional)
                      </label>
                      <input
                        type="text"
                        value={creatorName}
                        onChange={(e) => setCreatorName(e.target.value)}
                        placeholder="e.g., Any guest, INSA devs, Telegram creators"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Best-fit Rotating Theme
                      </label>
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      >
                        <option value="any">Any Rotating Theme</option>
                        {THEMES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {mode === 'creator' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Best-fit Rotating Theme
                      </label>
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      >
                        <option value="any">Any Rotating Theme</option>
                        {THEMES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Your Name / @handle (optional)
                      </label>
                      <input
                        type="text"
                        value={submittedBy}
                        onChange={(e) => setSubmittedBy(e.target.value)}
                        placeholder="So we can credit or thank you"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {mode === 'creator'
                      ? 'Why should we feature them? (their story, channel, or impact)'
                      : 'Context or why beginners need this answered (optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={
                      mode === 'creator'
                        ? 'e.g., Shares helpful backend tips on Telegram and mentored AASTU students during summer camp...'
                        : 'e.g., Many first-year students wonder how to prepare for summer tech camps...'
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Questions you want us to ask */}
                <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-800">
                      {mode === 'question'
                        ? 'Questions you want us to ask *'
                        : 'Questions you want us to ask them (optional)'}
                    </label>
                    {questions.length < 6 && (
                      <button
                        type="button"
                        onClick={addQuestionField}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Plus className="h-3 w-3" />
                        Add question
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {questions.map((q, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs font-bold text-emerald-600">
                            $
                          </span>
                          <input
                            type="text"
                            required={mode === 'question' && idx === 0}
                            value={q}
                            onChange={(e) => handleQuestionChange(idx, e.target.value)}
                            placeholder={`Question ${idx + 1}: e.g., How do you balance coursework and shipping projects?`}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-7 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none sm:text-sm"
                          />
                        </div>
                        {questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQuestionField(idx)}
                            className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600"
                            aria-label="Remove question"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {mode === 'question' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Your Name / @handle (optional)
                    </label>
                    <input
                      type="text"
                      value={submittedBy}
                      onChange={(e) => setSubmittedBy(e.target.value)}
                      placeholder="Optional — leave blank to stay anonymous"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] text-slate-500">
                    Submissions go directly to the GDG AASTU Content Team inbox.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 sm:w-auto"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {submitting
                        ? 'Sending...'
                        : mode === 'creator'
                          ? 'Submit Recommendation'
                          : 'Send Questions'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

