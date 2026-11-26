import React, { useMemo, useState } from 'react';
import { BookmarkCheck, Calculator, Info } from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import { runCashflowSimulation } from '../engine/taxEngine.ts';
import type { Language, SimulatorInput, SimulatorResult, UserSegment } from '../types/yusr.ts';

interface SimulatorModuleProps {
  lang: Language;
  initialInput?: SimulatorInput;
  onSaveScenario: (result: SimulatorResult) => Promise<boolean>;
}

export const SimulatorModule: React.FC<SimulatorModuleProps> = ({
  lang,
  initialInput,
  onSaveScenario,
}) => {
  const t = UI_COPY[lang];
  const [input, setInput] = useState<SimulatorInput>(
    initialInput || {
      annualRevenueEgp: 1_800_000,
      operatingExpenseRatio: 0.45,
      segment: 'small_business',
      isFormalized: false,
      isGreenActivity: false,
    }
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const sim = useMemo(() => runCashflowSimulation(input), [input]);

  const formatNum = (val: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(val);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    const ok = await onSaveScenario(sim);
    setSaving(false);
    if (ok) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3500);
    }
  };

  // Clean SVG bar chart metrics
  const chartItems = [
    {
      label: t.simulator.netRetainedLabel,
      baseline: sim.currentBaseline.netCashflowRetained,
      facilitated: sim.withFacilitation.netCashflowRetained,
    },
    {
      label: t.simulator.reinvestLabel,
      baseline: sim.currentBaseline.reinvestmentCapacity,
      facilitated: sim.withFacilitation.reinvestmentCapacity,
    },
    {
      label: t.simulator.taxContributionLabel,
      baseline: sim.currentBaseline.estimatedTaxContribution,
      facilitated: sim.withFacilitation.estimatedTaxContribution,
    },
    {
      label: t.simulator.frictionBufferLabel,
      baseline: sim.currentBaseline.complianceAndPenaltyBuffer,
      facilitated: sim.withFacilitation.complianceAndPenaltyBuffer,
    },
  ];

  const maxChartVal = Math.max(
    1,
    ...chartItems.flatMap((item) => [item.baseline, item.facilitated])
  );

  const segments: UserSegment[] = [
    'individual_family',
    'small_business',
    'freelancer_creator',
    'investor',
    'green_initiative',
  ];

  return (
    <section id="simulator" className="scroll-mt-24 border-t border-slate-200 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold text-[#0D9488]">
            {lang === 'ar' ? '02. محاكي الأثر المالي' : '02. Financial Impact Simulator'}
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t.simulator.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">{t.simulator.subtitle}</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-[#F7F9FC] p-6">
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {t.simulator.segmentLabel}
                  </label>
                  <select
                    value={input.segment}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, segment: e.target.value as UserSegment }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                  >
                    {segments.map((seg) => (
                      <option key={seg} value={seg}>
                        {t.segments[seg]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label className="text-sm font-semibold text-slate-800">
                      {t.simulator.revenueLabel}
                    </label>
                    <span className="font-mono-tabular text-sm font-bold text-[#0F294A]">
                      {formatNum(input.annualRevenueEgp)} {t.simulator.egpUnit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100_000}
                    max={25_000_000}
                    step={50_000}
                    value={input.annualRevenueEgp}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, annualRevenueEgp: Number(e.target.value) }))
                    }
                    className="mt-2 w-full accent-[#0F294A]"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-500 tabular-nums">
                    <span>100K</span>
                    <span>10M</span>
                    <span>20M</span>
                    <span>25M</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label className="text-sm font-semibold text-slate-800">
                      {t.simulator.expenseRatioLabel}
                    </label>
                    <span className="font-mono-tabular text-sm font-bold text-[#0F294A]">
                      {Math.round(input.operatingExpenseRatio * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={Math.round(input.operatingExpenseRatio * 100)}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        operatingExpenseRatio: Number(e.target.value) / 100,
                      }))
                    }
                    className="mt-2 w-full accent-[#0D9488]"
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <input
                      type="checkbox"
                      checked={input.isFormalized}
                      onChange={(e) =>
                        setInput((prev) => ({ ...prev, isFormalized: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#0F294A]"
                    />
                    <span className="text-sm font-medium text-slate-800">
                      {t.simulator.formalizedLabel}
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <input
                      type="checkbox"
                      checked={input.isGreenActivity}
                      onChange={(e) =>
                        setInput((prev) => ({ ...prev, isGreenActivity: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#0D9488]"
                    />
                    <span className="text-sm font-medium text-slate-800">
                      {t.simulator.greenLabel}
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
                >
                  <BookmarkCheck className="h-4 w-4" />
                  <span>{t.simulator.saveScenarioBtn}</span>
                </button>
                {savedNotice && (
                  <p className="text-center text-xs font-medium text-[#0D9488]">
                    {t.simulator.savedSuccess}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Comparison & SVG Chart */}
          <div className="space-y-6 lg:col-span-7">
            {/* Key Impact Headline Strip */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#F7F9FC] p-5">
                <div className="text-xs font-medium text-slate-500">{t.simulator.netGainLabel}</div>
                <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#0D9488]">
                  +{formatNum(sim.annualNetGainEgp)} {t.simulator.egpUnit}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {lang === 'ar'
                    ? `تقدير استرشادي · ${sim.withFacilitation.appliedRuleId}`
                    : `Illustrative estimate · ${sim.withFacilitation.appliedRuleId}`}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F7F9FC] p-5">
                <div className="text-xs font-medium text-slate-500">
                  {t.simulator.retentionLiftLabel}
                </div>
                <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-[#0F294A]">
                  +{sim.cashflowRetentionLiftPercent}%
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {t.simulator.financingScoreLabel}:{' '}
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    {sim.currentBaseline.financingReadinessScore} →{' '}
                    {sim.withFacilitation.financingReadinessScore}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive SVG Grouped Bar Comparison Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">{t.simulator.chartTitle}</h3>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-400" />
                    {t.simulator.baselineTitle}
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-[#0F294A]">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0D9488]" />
                    {t.simulator.facilitatedTitle}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-4" aria-label={t.simulator.chartTitle}>
                {chartItems.map((row) => {
                  const basePct = Math.max(2, Math.round((row.baseline / maxChartVal) * 100));
                  const facPct = Math.max(2, Math.round((row.facilitated / maxChartVal) * 100));
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-700">{row.label}</span>
                        <span className="font-mono-tabular text-slate-500">
                          {formatNum(row.baseline)} /{' '}
                          <strong className="text-[#0F294A]">{formatNum(row.facilitated)}</strong>{' '}
                          {t.simulator.egpUnit}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 100 10"
                        preserveAspectRatio="none"
                        className="h-4 w-full overflow-visible rounded bg-slate-100"
                        role="img"
                        aria-label={`${row.label}: ${row.baseline} vs ${row.facilitated}`}
                      >
                        <rect
                          x="0"
                          y="1"
                          width={basePct}
                          height="3.5"
                          rx="1"
                          fill="#94A3B8"
                        />
                        <rect
                          x="0"
                          y="5.5"
                          width={facPct}
                          height="3.5"
                          rx="1"
                          fill="#0D9488"
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>

              {/* Compact Tabular Summary Grid */}
              <div className="mt-6 overflow-x-auto border-t border-slate-100 pt-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 text-start font-semibold">
                        {lang === 'ar' ? 'المؤشر المالي' : 'Financial Metric'}
                      </th>
                      <th className="py-2 text-end font-semibold">{t.simulator.baselineTitle}</th>
                      <th className="py-2 text-end font-semibold text-[#0D9488]">
                        {t.simulator.facilitatedTitle}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    <tr>
                      <td className="py-2 font-medium text-slate-700">
                        {t.simulator.taxContributionLabel}
                      </td>
                      <td className="font-mono-tabular py-2 text-end text-slate-700">
                        {formatNum(sim.currentBaseline.estimatedTaxContribution)}
                      </td>
                      <td className="font-mono-tabular py-2 text-end font-semibold text-[#0F294A]">
                        {formatNum(sim.withFacilitation.estimatedTaxContribution)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 font-medium text-slate-700">
                        {t.simulator.frictionBufferLabel}
                      </td>
                      <td className="font-mono-tabular py-2 text-end text-slate-700">
                        {formatNum(sim.currentBaseline.complianceAndPenaltyBuffer)}
                      </td>
                      <td className="font-mono-tabular py-2 text-end font-semibold text-[#0F294A]">
                        {formatNum(sim.withFacilitation.complianceAndPenaltyBuffer)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 font-medium text-slate-700">
                        {t.simulator.effectiveRateLabel}
                      </td>
                      <td className="font-mono-tabular py-2 text-end text-slate-700">
                        {sim.currentBaseline.effectiveRatePercent}%
                      </td>
                      <td className="font-mono-tabular py-2 text-end font-semibold text-[#0D9488]">
                        {sim.withFacilitation.effectiveRatePercent}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transparent Formula Notice */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
              <div className="flex items-center gap-2 font-bold text-[#0F294A]">
                <Calculator className="h-4 w-4" />
                <span>{t.simulator.formulaTitle}</span>
              </div>
              <p className="mt-1.5">
                {lang === 'ar' ? sim.formulaSummaryAr : sim.formulaSummaryEn}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-slate-500">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>{t.utility.advisoryNotice}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
