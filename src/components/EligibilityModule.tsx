import React, { useMemo, useState } from 'react';
import { BookmarkCheck, CheckCircle2, FileCheck2, ShieldAlert } from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import { evaluateEligibility } from '../engine/taxEngine.ts';
import type {
  DisputeStatus,
  EligibilityInput,
  EligibilityResult,
  Language,
  LegalForm,
  RevenueBracket,
  UserSegment,
} from '../types/yusr.ts';

interface EligibilityModuleProps {
  lang: Language;
  initialInput?: EligibilityInput;
  onSaveResult: (result: EligibilityResult) => Promise<boolean>;
}

export const EligibilityModule: React.FC<EligibilityModuleProps> = ({
  lang,
  initialInput,
  onSaveResult,
}) => {
  const t = UI_COPY[lang];
  const [input, setInput] = useState<EligibilityInput>(
    initialInput || {
      segment: 'small_business',
      legalForm: 'sole_proprietorship',
      revenueBracket: '500k_to_3m',
      isGreenActivity: false,
      disputeStatus: 'no_disputes',
    }
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const result = useMemo(() => evaluateEligibility(input), [input]);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    const ok = await onSaveResult(result);
    setSaving(false);
    if (ok) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3500);
    }
  };

  const segmentOptions: UserSegment[] = [
    'individual_family',
    'small_business',
    'freelancer_creator',
    'investor',
    'green_initiative',
  ];
  const legalOptions: LegalForm[] = [
    'informal_planning',
    'sole_proprietorship',
    'llc_company',
    'salaried_household',
  ];
  const revenueOptions: RevenueBracket[] = [
    'under_500k',
    '500k_to_3m',
    '3m_to_15m',
    '15m_to_20m',
    'over_20m',
  ];
  const disputeOptions: DisputeStatus[] = [
    'no_disputes',
    'new_registrant',
    'unfiled_returns',
    'legacy_dispute',
  ];

  return (
    <section id="eligibility" className="scroll-mt-24 border-t border-slate-200 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold text-[#0D9488]">
            {lang === 'ar' ? '01. محرك الأهلية الاستباقي' : '01. Proactive Eligibility Engine'}
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t.eligibility.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">{t.eligibility.subtitle}</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Questionnaire Form */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.eligibility.segmentLabel}
                  </label>
                  <select
                    value={input.segment}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, segment: e.target.value as UserSegment }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                  >
                    {segmentOptions.map((seg) => (
                      <option key={seg} value={seg}>
                        {t.segments[seg]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.eligibility.legalFormLabel}
                  </label>
                  <select
                    value={input.legalForm}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, legalForm: e.target.value as LegalForm }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                  >
                    {legalOptions.map((lf) => (
                      <option key={lf} value={lf}>
                        {t.legalForms[lf]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.eligibility.revenueLabel}
                  </label>
                  <select
                    value={input.revenueBracket}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        revenueBracket: e.target.value as RevenueBracket,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                  >
                    {revenueOptions.map((rev) => (
                      <option key={rev} value={rev}>
                        {t.revenues[rev]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.eligibility.disputeLabel}
                  </label>
                  <select
                    value={input.disputeStatus}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        disputeStatus: e.target.value as DisputeStatus,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                  >
                    {disputeOptions.map((disp) => (
                      <option key={disp} value={disp}>
                        {t.disputes[disp]}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <input
                    type="checkbox"
                    checked={input.isGreenActivity}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, isGreenActivity: e.target.checked }))
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-800">
                      {t.eligibility.greenToggleLabel}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {t.eligibility.greenToggleHint}
                    </div>
                  </div>
                </label>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
                  >
                    <BookmarkCheck className="h-4 w-4" />
                    <span>{t.eligibility.saveBtn}</span>
                  </button>
                  {savedNotice && (
                    <p className="mt-2 text-center text-xs font-medium text-[#0D9488]">
                      {t.eligibility.savedSuccess}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Deterministic Matched Tracks */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {t.eligibility.tracksHeading} ({result.tracks.length})
              </h3>
              <span className="text-xs text-slate-500">
                {lang === 'ar'
                  ? 'مطابقة حتمية فورية · محدثة تلقائياً'
                  : 'Instant deterministic match · Live update'}
              </span>
            </div>

            <div className="space-y-4">
              {result.tracks.map((track) => (
                <article
                  key={track.trackId}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#0F294A]">
                      {track.ruleId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#0D9488]">
                      {track.classification === 'official_rule'
                        ? t.eligibility.officialRuleTag
                        : t.eligibility.illustrativeTag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lang === 'ar' ? track.sourceAr : track.sourceEn}</span>
                  </div>

                  <h4 className="mt-2 text-lg font-bold text-slate-900">
                    {lang === 'ar' ? track.titleAr : track.titleEn}
                  </h4>

                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {lang === 'ar' ? track.rationaleAr : track.rationaleEn}
                  </p>

                  <div className="mt-5 grid gap-5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <FileCheck2 className="h-3.5 w-3.5 text-[#0F294A]" />
                        <span>{t.eligibility.documentsHeading}</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                        {(lang === 'ar' ? track.documentsAr : track.documentsEn).map((doc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                        <span>{t.eligibility.actionPlanHeading}</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                        {(lang === 'ar' ? track.actionPlanAr : track.actionPlanEn).map(
                          (step, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-mono-tabular font-semibold text-[#0D9488]">
                                {idx + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{lang === 'ar' ? result.advisoryNoteAr : result.advisoryNoteEn}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
