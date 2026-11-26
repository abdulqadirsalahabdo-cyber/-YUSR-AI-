import React, { useEffect, useState } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import { fetchTransparencyOverview, submitTransparencyFeedback } from '../services/api.ts';
import type { Language, TransparencyFeedbackItem, UserSegment } from '../types/yusr.ts';

interface TransparencyModuleProps {
  lang: Language;
  userSegment: UserSegment;
}

export const TransparencyModule: React.FC<TransparencyModuleProps> = ({ lang, userSegment }) => {
  const t = UI_COPY[lang];
  const [verifiedRulesCount, setVerifiedRulesCount] = useState(7);
  const [registeredProfilesCount, setRegisteredProfilesCount] = useState(0);
  const [savedChecksCount, setSavedChecksCount] = useState(0);
  const [feedback, setFeedback] = useState<TransparencyFeedbackItem[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTransparencyOverview()
      .then((data) => {
        setVerifiedRulesCount(data.verifiedRulesCount);
        setRegisteredProfilesCount(data.registeredProfilesCount);
        setSavedChecksCount(data.savedChecksCount);
        setFeedback(data.feedback);
      })
      .catch(() => {
        // Keep clean defaults
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedNotice(false);
    if (comment.trim().length < 4) {
      setError(
        lang === 'ar' ? 'يرجى كتابة ملاحظة واضحة (4 أحرف على الأقل).' : 'Please enter at least 4 characters.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitTransparencyFeedback({
        rating,
        comment: comment.trim(),
        segment: userSegment,
      });
      setFeedback(res.feedback);
      setComment('');
      setSubmittedNotice(true);
      window.setTimeout(() => setSubmittedNotice(false), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="transparency" className="scroll-mt-24 border-t border-slate-200 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold text-[#0D9488]">
            {lang === 'ar' ? '04. الشفافية ومؤشرات الأثر' : '04. Transparency & Impact'}
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t.transparency.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">{t.transparency.subtitle}</p>
        </div>

        {/* 4-Column Clean KPI Grid */}
        <div className="mt-8 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F7F9FC] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 rtl:sm:divide-x-reverse">
          <div className="p-6">
            <div className="font-mono-tabular text-2xl font-bold text-[#0F294A]">
              {verifiedRulesCount}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {t.transparency.metric1Title}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {t.transparency.metric1Desc}
            </p>
          </div>

          <div className="p-6">
            <div className="font-mono-tabular text-2xl font-bold text-[#0D9488]">-75%</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {t.transparency.metric2Title}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {t.transparency.metric2Desc}
            </p>
          </div>

          <div className="p-6">
            <div className="font-mono-tabular text-2xl font-bold text-[#0F294A]">&lt; 1 ms</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {t.transparency.metric3Title}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {t.transparency.metric3Desc}
            </p>
          </div>

          <div className="p-6">
            <div className="font-mono-tabular text-2xl font-bold text-[#0F294A]">
              {feedback.length} / {registeredProfilesCount + savedChecksCount}
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {t.transparency.metric4Title}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {t.transparency.metric4Desc}
            </p>
          </div>
        </div>

        {/* Feedback Form + Transparency Log */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-slate-200 bg-[#F7F9FC] p-6"
            >
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <MessageSquarePlus className="h-4 w-4 text-[#0F294A]" />
                <h3>{t.transparency.feedbackTitle}</h3>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t.transparency.feedbackSubtitle}
              </p>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  {t.transparency.ratingLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`rounded-md border p-2 transition-colors ${
                        rating >= num
                          ? 'border-amber-300 bg-amber-50 text-amber-600'
                          : 'border-slate-200 bg-white text-slate-300'
                      }`}
                      aria-label={`${num} stars`}
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t.transparency.commentPlaceholder}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                />
              </div>

              {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
              {submittedNotice && (
                <p className="mt-2 text-xs font-semibold text-[#0D9488]">
                  {t.transparency.feedbackSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-4 w-full whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
              >
                {t.transparency.submitFeedbackBtn}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {feedback.length === 0 ? (
                <div className="p-6 text-sm text-slate-500">{t.transparency.emptyFeedback}</div>
              ) : (
                feedback.slice(0, 6).map((item) => (
                  <div key={item.id} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{item.authorLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t.segments[item.segment]}</span>
                      </div>
                      <span className="font-mono-tabular font-semibold text-amber-700">
                        {item.rating}/5 ★
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
