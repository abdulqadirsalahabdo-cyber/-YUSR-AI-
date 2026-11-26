import React, { useMemo, useRef, useState } from 'react';
import { Bookmark, Mic, MicOff, Search, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { VERIFIED_KNOWLEDGE_BASE } from '../data/knowledgeBase.ts';
import { UI_COPY } from '../data/translations.ts';
import { matchKnowledgeDeterministic } from '../engine/taxEngine.ts';
import { askExplainerApi } from '../services/api.ts';
import type { ExplainerResponse, KnowledgeRule, Language } from '../types/yusr.ts';

interface ExplainerModuleProps {
  lang: Language;
  onBookmark: (payload: {
    ruleId: string;
    question: string;
    answer: string;
    sourceRef: string;
    classification: 'official_rule' | 'illustrative_guidance';
  }) => Promise<boolean>;
}

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export const ExplainerModule: React.FC<ExplainerModuleProps> = ({ lang, onBookmark }) => {
  const t = UI_COPY[lang];
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ExplainerResponse | null>(() =>
    matchKnowledgeDeterministic('simplified sme 20 million', lang)
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [bookmarkedNotice, setBookmarkedNotice] = useState(false);

  // Client-side memoized query cache for instant 0ms repeat queries
  const clientCacheRef = useRef<Map<string, ExplainerResponse>>(new Map());

  const quickPrompts = useMemo(
    () =>
      lang === 'ar'
        ? [
            'ما هي شروط النظام المبسط للمشروعات حتى 20 مليون جنيه؟',
            'كيف يتم تسوية المنازعات الضريبية القديمة؟',
            'ما هو حد الإعفاء الشخصي للمرتبات والأسر؟',
            'هل يشمل النظام الفاتورة الإلكترونية للمستقلين؟',
            'ما هي التعريفة الجمركية لاستيراد سيارة من ألمانيا؟',
          ]
        : [
            'How does the simplified SME regime up to EGP 20M work?',
            'How can legacy tax disputes and penalties be settled?',
            'What is the personal income exemption threshold for families?',
            'How do freelancers register for e-invoicing?',
            'What is the customs tariff on importing an electric car?',
          ],
    [lang]
  );

  const runQuery = async (textToAsk: string) => {
    const clean = textToAsk.trim();
    if (!clean) return;
    setError(null);
    setBookmarkedNotice(false);

    const cacheKey = `${lang}:${clean.toLowerCase()}`;
    const localCached = clientCacheRef.current.get(cacheKey);
    if (localCached) {
      setResponse({ ...localCached, cacheHit: true });
      return;
    }

    // Tier 1: Deterministic local KB check first (0ms latency)
    const deterministic = matchKnowledgeDeterministic(clean, lang);
    if (deterministic) {
      clientCacheRef.current.set(cacheKey, deterministic);
      setResponse(deterministic);
      return;
    }

    // Tier 2: Grounded server endpoint
    setLoading(true);
    try {
      const apiRes = await askExplainerApi({ query: clean, lang });
      clientCacheRef.current.set(cacheKey, apiRes);
      setResponse(apiRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error querying explainer');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuery(query);
  };

  const handleVoiceInput = () => {
    setVoiceWarning(null);
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceWarning(t.utility.voiceUnsupported);
      return;
    }
    try {
      const recognition = new SpeechRec();
      recognition.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setListening(true);
      recognition.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setQuery(transcript);
          runQuery(transcript);
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceWarning(t.utility.voiceUnsupported);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognition.start();
    } catch {
      setListening(false);
      setVoiceWarning(t.utility.voiceUnsupported);
    }
  };

  const handleSpeakResponse = () => {
    if (!response) return;
    if (!('speechSynthesis' in window)) {
      setVoiceWarning(t.utility.voiceUnsupported);
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(response.answer);
    utterance.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleBookmarkClick = async () => {
    if (!response) return;
    const ok = await onBookmark({
      ruleId: response.citedRuleIds[0] || 'MOF-TRANSP-07',
      question: query || quickPrompts[0],
      answer: response.answer,
      sourceRef: response.sourceLabel,
      classification: response.classification,
    });
    if (ok) {
      setBookmarkedNotice(true);
      window.setTimeout(() => setBookmarkedNotice(false), 3000);
    }
  };

  const categories = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All' },
    { id: 'sme', labelAr: 'المشروعات الصغيرة', labelEn: 'MSMEs' },
    { id: 'disputes', labelAr: 'المنازعات', labelEn: 'Disputes' },
    { id: 'digital', labelAr: 'التحول الرقمي', labelEn: 'Digital' },
    { id: 'family', labelAr: 'الأفراد والأسر', labelEn: 'Households' },
    { id: 'green', labelAr: 'الاقتصاد الأخضر', labelEn: 'Green' },
    { id: 'transparency', labelAr: 'الشفافية', labelEn: 'Transparency' },
  ];

  const filteredRules = useMemo(() => {
    if (selectedCategory === 'all') return VERIFIED_KNOWLEDGE_BASE;
    return VERIFIED_KNOWLEDGE_BASE.filter((r) => r.category === selectedCategory);
  }, [selectedCategory]);

  const selectRule = (rule: KnowledgeRule) => {
    const title = lang === 'ar' ? rule.titleAr : rule.titleEn;
    setQuery(title);
    const details = lang === 'ar' ? rule.detailsAr : rule.detailsEn;
    const summary = lang === 'ar' ? rule.summaryAr : rule.summaryEn;
    setResponse({
      status: 'grounded',
      answer: `${summary}\n\n• ${details.join('\n• ')}`,
      citedRuleIds: [rule.id],
      classification: rule.classification,
      sourceLabel:
        lang === 'ar'
          ? `${rule.sourceOrgAr} — ${rule.legalRefAr}`
          : `${rule.sourceOrgEn} — ${rule.legalRefEn}`,
      transparencyNote:
        lang === 'ar'
          ? 'حالة التحقق: موثّق بالكامل من قاعدة المعرفة المعتمدة — التحقق الرسمي مطلوب.'
          : 'Grounding Status: Strictly Grounded in Verified Knowledge Base — Official verification required.',
      officialChannels: lang === 'ar' ? rule.officialChannelsAr : rule.officialChannelsEn,
      cacheHit: true,
    });
    setBookmarkedNotice(false);
  };

  return (
    <section id="explainer" className="scroll-mt-24 border-t border-slate-200 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold text-[#0D9488]">
            {lang === 'ar' ? '03. المترجم التشريعي الموثّق' : '03. Grounded Legal & Policy Explainer'}
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t.explainer.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">{t.explainer.subtitle}</p>
        </div>

        {/* Query Bar */}
        <form onSubmit={handleSubmit} className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3.5 start-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.explainer.searchPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 ps-10 pe-4 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  listening
                    ? 'border-[#0D9488] bg-teal-50 text-[#0D9488]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                title={t.explainer.voiceSpeakBtn}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? t.utility.voiceListening : t.explainer.voiceSpeakBtn}</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="whitespace-nowrap rounded-lg bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
              >
                {loading ? t.explainer.asking : t.explainer.askBtn}
              </button>
            </div>
          </div>

          {voiceWarning && <p className="mt-2 text-xs text-amber-700">{voiceWarning}</p>}
        </form>

        {/* Quick Prompts */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-500">{t.explainer.quickTopicsLabel}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  setQuery(prompt);
                  runQuery(prompt);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-start text-xs font-medium text-slate-700 transition-colors hover:border-[#0F294A] hover:text-[#0F294A]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* Answer Panel */}
        {response && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <ShieldCheck
                  className={`h-4 w-4 ${
                    response.status === 'grounded' ? 'text-[#0D9488]' : 'text-amber-600'
                  }`}
                />
                <span
                  className={`font-bold ${
                    response.status === 'grounded' ? 'text-[#0D9488]' : 'text-amber-800'
                  }`}
                >
                  {response.status === 'grounded'
                    ? t.explainer.groundingGrounded
                    : t.explainer.groundingOutOfScope}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono-tabular font-semibold text-[#0F294A]">
                  {response.citedRuleIds.join(' / ')}
                </span>
                {response.cacheHit && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">{t.explainer.cacheHitLabel}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSpeakResponse}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  <span>{speaking ? t.explainer.voiceStopBtn : t.explainer.voiceReadBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBookmarkClick}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F294A] transition-colors hover:bg-slate-100"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{t.explainer.bookmarkBtn}</span>
                </button>
              </div>
            </div>

            {bookmarkedNotice && (
              <p className="mt-2 text-xs font-semibold text-[#0D9488]">
                {t.explainer.bookmarkedSuccess}
              </p>
            )}

            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {response.answer}
            </div>

            <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:grid-cols-2">
              <div>
                <span className="font-bold text-slate-800">{t.explainer.sourceLabel}: </span>
                <span>{response.sourceLabel}</span>
              </div>
              <div>
                <span className="font-bold text-slate-800">
                  {t.explainer.officialChannelsLabel}:{' '}
                </span>
                <span>{response.officialChannels}</span>
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-500">{response.transparencyNote}</div>
          </div>
        )}

        {/* Curated Knowledge Base Explorer */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-base font-bold text-slate-900">{t.explainer.kbExplorerTitle}</h3>

            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-white text-[#0F294A] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'ar' ? cat.labelAr : cat.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRules.map((rule) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => selectRule(rule)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-start transition-colors hover:border-[#0F294A]"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#0F294A]">
                      {rule.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {rule.classification === 'official_rule'
                        ? t.eligibility.officialRuleTag
                        : t.eligibility.illustrativeTag}
                    </span>
                  </div>
                  <h4 className="mt-2 text-sm font-bold text-slate-900">
                    {lang === 'ar' ? rule.titleAr : rule.titleEn}
                  </h4>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {lang === 'ar' ? rule.summaryAr : rule.summaryEn}
                  </p>
                </div>
                <div className="mt-4 text-xs font-semibold text-[#0D9488]">
                  {lang === 'ar' ? 'عرض التفاصيل والمصدر ←' : 'Inspect Rule & Source →'}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
