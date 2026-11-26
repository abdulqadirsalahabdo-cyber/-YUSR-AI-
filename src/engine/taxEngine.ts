import type {
  EligibilityInput,
  EligibilityResult,
  ExplainerResponse,
  FacilitationTrack,
  Language,
  SimulatorBreakdown,
  SimulatorInput,
  SimulatorResult,
} from '../types/yusr.ts';
import { VERIFIED_KNOWLEDGE_BASE } from '../data/knowledgeBase.ts';

export function evaluateEligibility(input: EligibilityInput): EligibilityResult {
  const tracks: FacilitationTrack[] = [];

  const isUnder20M = input.revenueBracket !== 'over_20m';
  const isIndividualHousehold =
    input.segment === 'individual_family' || input.legalForm === 'salaried_household';

  if (isIndividualHousehold) {
    tracks.push({
      trackId: 'TRK-FAMILY-EXEMPT',
      ruleId: 'MOF-FAM-04',
      classification: 'official_rule',
      titleAr: 'مسار الوعي بالإعفاء الشخصي وشرائح دخل الأفراد والأسر',
      titleEn: 'Individual & Household Income Exemption Awareness Track',
      rationaleAr:
        'استناداً إلى اختيارك لفئة الأفراد والأسر، يحق للموظفين والأفراد الاستفادة من الشريحة الصفرية (40 ألف جنيه) والإعفاء الشخصي للمرتبات (20 ألف جنيه) بإجمالي 60 ألف جنيه سنوياً.',
      rationaleEn:
        'Based on your Individual/Household profile, salaried employees benefit from the EGP 40,000 zero-rate bracket plus EGP 20,000 personal exemption (EGP 60,000 combined annual shield).',
      sourceAr: 'قانون الضريبة على الدخل رقم 91 لسنة 2005 وتعديلاته (القانون 7 لسنة 2024)',
      sourceEn: 'Income Tax Law No. 91 of 2005 as amended by Law No. 7 of 2024',
      documentsAr: [
        'بيان مفردات المرتب أو شهادة الدخل السنوية من جهة العمل.',
        'بطاقة الرقم القومي السارية.',
        'أي مستندات لمصادر دخل إضافية غير خاضعة للاستقطاع من المنبع (إن وُجدت).',
      ],
      documentsEn: [
        'Annual salary statement or employer withholding certificate.',
        'Valid National ID card.',
        'Supporting records for any secondary non-salaried income if applicable.',
      ],
      actionPlanAr: [
        'مراجعة شريحة الخصم الضريبي في قسيمة الراتب الشهرية للتأكد من تطبيق حد الإعفاء.',
        'في حال وجود نشاط جانبي حر، فتح ملف ضريبي مبسط بشكل منفصل قبل بدء التحصيل التجاري.',
        'الاطلاع على دليل موازنة المواطن لمعرفة أوجه الإنفاق الاجتماعي المرتبطة بالضرائب.',
      ],
      actionPlanEn: [
        'Verify your monthly payroll slip reflects the updated EGP 60,000 combined annual threshold.',
        'If running a side freelance activity, register a separate simplified file before commercial billing.',
        'Review Citizen Budget summaries to track social protection allocations.',
      ],
    });
  }

  if (
    !isIndividualHousehold &&
    isUnder20M &&
    (input.segment === 'small_business' ||
      input.segment === 'freelancer_creator' ||
      input.segment === 'investor' ||
      input.segment === 'green_initiative')
  ) {
    tracks.push({
      trackId: 'TRK-SME-SIMPLIFIED',
      ruleId: 'MOF-SME-01',
      classification: 'official_rule',
      titleAr: 'مسار النظام الضريبي المبسط القائم على رقم الأعمال (حتى 20 مليون جنيه)',
      titleEn: 'Simplified Turnover-Based Tax Regime (Up to EGP 20M)',
      rationaleAr:
        'حجم أعمالك السنوي يقع ضمن النطاق الاسترشادي للتيسيرات المبسطة، مما يؤهلك لتجنب التعقيد المحاسبي والاستفادة من ضريبة نسبية واضحة مرتبطة بالإيرادات المصرّح بها.',
      rationaleEn:
        'Your stated annual turnover falls within the SME facilitation threshold, making you eligible to explore simplified turnover-linked rates instead of estimated assessments.',
      sourceAr: 'حزمة التيسيرات الضريبية (القانون 6 لسنة 2025) وقانون تنمية المشروعات (152 لسنة 2020)',
      sourceEn: 'SME Tax Facilitation Package (Law No. 6 of 2025) & MSME Law No. 152 of 2020',
      documentsAr: [
        'بطاقة الرقم القومي والسجل التجاري أو ما يثبت مزاولة النشاط الحر.',
        'البطاقة الضريبية أو طلب التسجيل الضريبي الموحد.',
        'بيان موثّق بإجمالي الإيرادات السنوية الفعلية أو التقديرية للنشاط الجديد.',
      ],
      documentsEn: [
        'National ID and Commercial Register (or proof of freelance/professional activity).',
        'Tax Card or Unified Digital Registration application.',
        'Verified annual revenue log or startup opening declaration.',
      ],
      actionPlanAr: [
        'التقدم بطلب الانضمام للنظام الضريبي المبسط عبر بوابة مصلحة الضرائب (eta.gov.eg).',
        'تفعيل منظومة الإيصال الإلكتروني أو الفاتورة الإلكترونية حسب طبيعة عملائك.',
        'الالتزام بتقديم الإقرار المبسط في موعده للاستمرار في الاستفادة من الحوافز.',
      ],
      actionPlanEn: [
        'Submit an opt-in request for the simplified turnover regime via the ETA portal (eta.gov.eg).',
        'Activate e-Receipt (B2C) or e-Invoice (B2B) onboarding based on your client mix.',
        'Maintain timely simplified returns to preserve statutory protection against arbitrary assessments.',
      ],
    });
  }

  if (
    input.segment === 'freelancer_creator' ||
    input.legalForm === 'informal_planning' ||
    input.disputeStatus === 'new_registrant'
  ) {
    tracks.push({
      trackId: 'TRK-DIGITAL-ONBOARD',
      ruleId: 'MOF-DIGI-03',
      classification: 'official_rule',
      titleAr: 'مسار التحول الرسمي والتسجيل الرقمي للمستقلين والمشروعات الناشئة',
      titleEn: 'Digital Formalization & Creator/Startup Onboarding Track',
      rationaleAr:
        'يتيح التسجيل الرقمي المبكر تقنين وضع النشاط بسلاسة، والوصول إلى خدمات التمويل المصرفي وبوابات الدفع الإلكتروني دون مخاوف من الغرامات بأثر رجعي.',
      rationaleEn:
        'Early digital registration enables smooth formalization, unlocking bank credit and payment gateways while avoiding retroactive assessment risks.',
      sourceAr: 'قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020 — وحدة التجارة الإلكترونية',
      sourceEn: 'Unified Tax Procedures Law No. 206 of 2020 — ETA E-Commerce Unit',
      documentsAr: [
        'بطاقة الرقم القومي السارية.',
        'عقد إيجار أو تمليك لمقر النشاط أو إقرار بمزاولة العمل عن بُعد وفق الإرشادات.',
        'كشف حساب بنكي أو محفظة استلام مدفوعات لمطابقة الإيرادات.',
      ],
      documentsEn: [
        'Valid National ID card.',
        'Lease/ownership deed or remote-work declaration per ETA guidelines.',
        'Business bank account or payment gateway settlement statement.',
      ],
      actionPlanAr: [
        'حجز موعد أو التوجه لمركز الدعم الضريبي الإلكتروني أو الاتصال بـ 16395.',
        'اختيار كود النشاط الدقيق (برمجيات / تصميم / تجارة إلكترونية / خدمات مهنية).',
        'فصل الحساب البنكي للنشاط عن الحساب الشخصي لتسهيل إثبات الدخل.',
      ],
      actionPlanEn: [
        'Contact ETA Digital Support (16395) or visit an integrated tax service center.',
        'Select the exact ISIC activity code (software, consulting, e-commerce, digital content).',
        'Separate business banking from personal accounts to simplify revenue verification.',
      ],
    });
  }

  if (input.isGreenActivity || input.segment === 'green_initiative') {
    tracks.push({
      trackId: 'TRK-GREEN-INCENTIVE',
      ruleId: 'MOF-GREEN-05',
      classification: 'official_rule',
      titleAr: 'مسار الحوافز الخضراء ومشروعات الاستدامة البيئية',
      titleEn: 'Green Transition & Sustainable Investment Incentives Track',
      rationaleAr:
        'نظراً لطبيعة نشاطك المستدام أو الأخضر، يمكنك فحص أهلية الحصول على حوافز الاستثمار الأخضر والتسهيلات التمويلية المرتبطة بالطاقة النظيفة وتدوير الموارد.',
      rationaleEn:
        'Because your activity involves green or sustainable operations, you may explore investment tax deductions and green financing tracks upon formal certification.',
      sourceAr: 'قانون الاستثمار رقم 72 لسنة 2017 — حوافز الاقتصاد الأخضر',
      sourceEn: 'Investment Law No. 72 of 2017 — Green Economy Incentives',
      documentsAr: [
        'دراسة فنية مختصرة توضح الأثر البيئي وخفض الانبعاثات أو التدوير.',
        'السجل التجاري والبطاقة الضريبية وشهادة التصنيف القطاعي.',
        'موافقة الهيئة العامة للاستثمار أو جهاز شئون البيئة وفق نوع المشروع.',
      ],
      documentsEn: [
        'Technical brief documenting environmental impact, clean energy, or recycling scope.',
        'Commercial Register, Tax Card, and sectoral classification.',
        'Formal approval from GAFI or Environmental Affairs Agency where applicable.',
      ],
      actionPlanAr: [
        'التحقق من إدراج نشاطك ضمن قائمة الأنشطة الخضراء المؤهلة في الهيئة العامة للاستثمار.',
        'توثيق فواتير المعدات والتكنولوجيا النظيفة للاستفادة من الإهلاك أو الخصومات المعتمدة.',
        'ربط الملف بـمبادرات التمويل الأخضر في البنوك المحلية.',
      ],
      actionPlanEn: [
        'Confirm your ISIC sector qualifies under GAFI green investment lists.',
        'Maintain itemized invoices for clean-tech machinery to substantiate deductions.',
        'Connect your verified formal profile with local green SME financing lines.',
      ],
    });
  }

  if (input.disputeStatus === 'legacy_dispute' || input.disputeStatus === 'unfiled_returns') {
    tracks.push({
      trackId: 'TRK-DISPUTE-SETTLE',
      ruleId: 'MOF-DISP-02',
      classification: 'official_rule',
      titleAr: 'مسار تسوية المنازعات وتقديم الإقرارات المتأخرة بسقف للغرامات',
      titleEn: 'Dispute Settlement & Voluntary Late-Return Regularization Track',
      rationaleAr:
        'وجود منازعات قائمة أو إقرارات غير مقدمة يضعك في أولوية الاستفادة من آليات التسوية الودية وسقف مقابل التأخير قبل تصاعد الإجراءات.',
      rationaleEn:
        'Active disputes or unfiled returns qualify you to explore expedited settlement committees and statutory delay-penalty caps.',
      sourceAr: 'قانون 30 لسنة 2023 وحزمة التيسيرات الضريبية 2025 — لجان فض المنازعات',
      sourceEn: 'Law No. 30 of 2023 & 2025 Facilitation Package — Dispute Settlement Committees',
      documentsAr: [
        'رقم الملف الضريبي وإخطارات التقدير أو الطعون القائمة.',
        'حصر بالفترات الضريبية غير المقدمة أو المتنازع عليها.',
        'طلب تسوية ودي أو طلب تقسيط موثّق موجه للمأمورية المختصة.',
      ],
      documentsEn: [
        'Tax Registration Number and copies of any pending assessment notices or appeals.',
        'Schedule of unfiled or disputed tax periods.',
        'Written settlement or installment plan petition to your assigned district office.',
      ],
      actionPlanAr: [
        'تقديم طلب فحص تسوية الملف القديم والاستفادة من سقف مقابل التأخير.',
        'تقديم الإقرارات المتأخرة إلكترونياً وفق الضوابط التيسيرية المعلنة.',
        'الاستعانة بمحاسب قانوني معتمد لمراجعة أرقام التسوية قبل التوقيع النهائي.',
      ],
      actionPlanEn: [
        'File a formal request for expedited dispute settlement and penalty cap review.',
        'Submit outstanding returns electronically within the announced facilitation window.',
        'Consult a licensed public accountant to verify settlement figures prior to final sign-off.',
      ],
    });
  }

  // Always include proactive compliance guidance
  tracks.push({
    trackId: 'TRK-COMPLIANCE-PREV',
    ruleId: 'MOF-TRN-06',
    classification: 'official_rule',
    titleAr: 'مسار الوقاية المبكرة وجدول الالتزام الطوعي',
    titleEn: 'Proactive Error Prevention & Voluntary Compliance Schedule',
    rationaleAr:
      'الالتزام بمواعيد الإقرارات السنوية والشهرية وحفظ المستندات الرقمية لمدة 5 سنوات يجنبك 100% من غرامات التأخير الإدارية.',
    rationaleEn:
      'Adhering to statutory filing windows and maintaining 5-year digital records prevents avoidable administrative late penalties.',
    sourceAr: 'قانون الإجراءات الضريبية الموحد رقم 206 لسنة 2020',
    sourceEn: 'Unified Tax Procedures Law No. 206 of 2020',
    documentsAr: [
      'سجل فواتير المبيعات والمشتريات الإلكتروني.',
      'إيصالات سداد أي استقطاعات أو قيمة مضافة شهرية.',
    ],
    documentsEn: [
      'Digital ledger of sales and expense invoices.',
      'Monthly VAT or withholding payment receipts.',
    ],
    actionPlanAr: [
      'إضافة مواعيد الإقرارات (31 مارس للأفراد / 30 أبريل للشركات) إلى قائمة التذكيرات بحسابك.',
      'مراجعة الإقرار قبل الإرسال وتقديم إقرار معدل فور اكتشاف أي خطأ قبل الفحص.',
    ],
    actionPlanEn: [
      'Add statutory deadlines (March 31 individuals / April 30 corporates) to your account checklist.',
      'Verify figures before submission and use amended returns promptly if corrections arise.',
    ],
  });

  return {
    evaluatedAt: new Date().toISOString(),
    input,
    tracks,
    advisoryNoteAr:
      'تنبيه شفافية: هذه النتيجة استرشادية ومبنية على قواعد الأهلية العامة ولا تُغني عن الفحص الرسمي أو القرار الصادر من مصلحة الضرائب المصرية.',
    advisoryNoteEn:
      'Transparency Notice: This eligibility screening is advisory and rule-based only. Official verification with the Egyptian Tax Authority (eta.gov.eg) is required.',
  };
}

/**
 * Deterministic Financial & Cashflow Impact Simulator.
 * Clearly distinguishes illustrative compliance-friction benchmarks from statutory turnover tiers.
 */
export function runCashflowSimulation(input: SimulatorInput): SimulatorResult {
  const revenue = Math.max(50_000, Math.min(30_000_000, input.annualRevenueEgp));
  const expenseRatio = Math.max(0.05, Math.min(0.85, input.operatingExpenseRatio));
  const operatingExpenses = Math.round(revenue * expenseRatio);
  const netPreTaxProfit = Math.max(0, revenue - operatingExpenses);

  // Baseline (Unstructured / Legacy Complexity):
  // Standard progressive/corporate benchmark (~22.5% on estimated profit or 15% arbitrary margin assumption)
  // plus illustrative compliance/penalty friction buffer (3.2% of revenue if informal, 1.5% if formal).
  let baselineTax = 0;
  if (input.segment === 'individual_family') {
    const taxable = Math.max(0, revenue - 60_000);
    baselineTax = Math.round(taxable * 0.14);
  } else {
    baselineTax = Math.round(netPreTaxProfit * 0.225);
  }
  const baselineFrictionRate = input.isFormalized ? 0.015 : 0.032;
  const baselineFriction = Math.round(revenue * baselineFrictionRate);
  const baselineRetained = Math.max(0, revenue - operatingExpenses - baselineTax - baselineFriction);
  const baselineReinvest = Math.round(baselineRetained * 0.28);
  const baselineFinancingScore = input.isFormalized ? 62 : 28;

  const currentBaseline: SimulatorBreakdown = {
    grossRevenue: revenue,
    operatingExpenses,
    estimatedTaxContribution: baselineTax,
    complianceAndPenaltyBuffer: baselineFriction,
    netCashflowRetained: baselineRetained,
    reinvestmentCapacity: baselineReinvest,
    financingReadinessScore: baselineFinancingScore,
    appliedRuleId: input.segment === 'individual_family' ? 'MOF-FAM-04' : 'ILLUSTRATIVE-BASELINE',
    effectiveRatePercent: Number((((baselineTax + baselineFriction) / revenue) * 100).toFixed(2)),
  };

  // With YUSR Facilitation & Structured Compliance:
  // Applies Law 6 of 2025 / Law 152 of 2020 illustrative turnover brackets up to 20M EGP:
  // <= 500k: 0.4%, <= 2M: 0.5%, <= 3M: 0.75%, <= 10M: 1.0%, <= 20M: 1.5%, > 20M: standard 22.5% net profit
  let facilitatedTax = 0;
  let appliedRuleId = 'MOF-SME-01';

  if (input.segment === 'individual_family') {
    const taxable = Math.max(0, revenue - 60_000);
    // Structured personal exemption & zero error friction
    facilitatedTax = Math.round(taxable * 0.115);
    appliedRuleId = 'MOF-FAM-04';
  } else if (revenue <= 500_000) {
    facilitatedTax = Math.round(revenue * 0.004);
  } else if (revenue <= 2_000_000) {
    facilitatedTax = Math.round(revenue * 0.005);
  } else if (revenue <= 3_000_000) {
    facilitatedTax = Math.round(revenue * 0.0075);
  } else if (revenue <= 10_000_000) {
    facilitatedTax = Math.round(revenue * 0.01);
  } else if (revenue <= 20_000_000) {
    facilitatedTax = Math.round(revenue * 0.015);
  } else {
    facilitatedTax = Math.round(netPreTaxProfit * 0.225);
    appliedRuleId = 'MOF-TRN-06';
  }

  // Green incentive illustrative 10% tax deduction adjustment when eligible
  if (input.isGreenActivity && input.segment !== 'individual_family') {
    facilitatedTax = Math.round(facilitatedTax * 0.9);
    appliedRuleId = 'MOF-GREEN-05';
  }

  // Structured digital filing reduces compliance friction buffer to minimal bookkeeping cost (0.4%)
  const facilitatedFriction = Math.round(revenue * 0.004);
  const facilitatedRetained = Math.max(
    0,
    revenue - operatingExpenses - facilitatedTax - facilitatedFriction
  );
  const facilitatedReinvest = Math.round(facilitatedRetained * 0.42);
  const facilitatedFinancingScore = input.isGreenActivity ? 94 : 88;

  const withFacilitation: SimulatorBreakdown = {
    grossRevenue: revenue,
    operatingExpenses,
    estimatedTaxContribution: facilitatedTax,
    complianceAndPenaltyBuffer: facilitatedFriction,
    netCashflowRetained: facilitatedRetained,
    reinvestmentCapacity: facilitatedReinvest,
    financingReadinessScore: facilitatedFinancingScore,
    appliedRuleId,
    effectiveRatePercent: Number((((facilitatedTax + facilitatedFriction) / revenue) * 100).toFixed(2)),
  };

  const annualNetGainEgp = Math.max(0, facilitatedRetained - baselineRetained);
  const cashflowRetentionLiftPercent =
    baselineRetained > 0
      ? Number(((annualNetGainEgp / baselineRetained) * 100).toFixed(1))
      : 0;

  return {
    input,
    currentBaseline,
    withFacilitation,
    annualNetGainEgp,
    cashflowRetentionLiftPercent,
    formulaSummaryAr:
      'المعادلة الاسترشادية: صافي التدفق المحتفظ به = الإيراد السنوي − المصروفات التشغيلية − المساهمة الضريبية التقديرية − هامش مخاطر التأخير والامتثال. في مسار التيسير تُطبّق نسب الشرائح المبسطة (0.4% إلى 1.5% حتى 20 مليون جنيه) مع خفض مخاطر الغرامات عبر الإقرار الرقمي.',
    formulaSummaryEn:
      'Illustrative Formula: Net Cashflow Retained = Annual Revenue - Operating Expenses - Estimated Tax Contribution - Compliance/Penalty Friction. Facilitation applies simplified turnover brackets (0.4%–1.5% up to EGP 20M) and lowers friction via timely digital filing.',
  };
}

/**
 * Deterministic Knowledge Retrieval with strict anti-hallucination boundaries.
 */
export function matchKnowledgeDeterministic(
  query: string,
  lang: Language
): ExplainerResponse | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  // Out-of-scope guardrails: customs tariffs on specific items, foreign tax treaties, active court verdicts
  const outOfScopePatterns = [
    'customs duty',
    'tariff',
    'import car',
    'german',
    'usa tax',
    'irs',
    'crypto',
    'bitcoin',
    'court verdict',
    'win my lawsuit',
    'جمارك',
    'سيارة',
    'تعريفة جمركية',
    'أمريكا',
    'عملات مشفرة',
    'بيتكوين',
    'حكم محكمة',
    'قضية شخصية',
  ];

  const isExplicitlyOutOfScope = outOfScopePatterns.some((p) => normalized.includes(p));
  if (isExplicitlyOutOfScope) {
    return {
      status: 'out_of_scope',
      answer:
        lang === 'ar'
          ? 'هذا الاستفسار يقع خارج نطاق قاعدة المعرفة الموثّقة للتيسيرات الضريبية والتمكين المالي في منصة يُسْر (مثل التعريفات الجمركية التفصيلية أو الأنظمة الضريبية الأجنبية أو التقديرات القضائية الخاصة). حرصاً على الدقة ومنع أي تخمين، يرجى الرجوع مباشرة إلى القنوات الرسمية المختصة.'
          : 'This question falls outside YUSR AI’s verified facilitation knowledge base (such as specific customs tariff codes, foreign tax jurisdictions, or binding court rulings). To ensure zero hallucination, YUSR AI does not guess—please consult the official authorities directly.',
      citedRuleIds: ['MOF-TRANSP-07'],
      classification: 'official_rule',
      sourceLabel:
        lang === 'ar'
          ? 'حوكمة منع التخريف — وحدة الشفافية'
          : 'Zero-Hallucination Guardrail — Transparency Unit',
      transparencyNote:
        lang === 'ar'
          ? 'حالة التحقق: خارج النطاق الموثّق — لم يتم توليد أي أرقام أو نصوص غير معتمدة.'
          : 'Grounding Status: Out of Verified Scope — No unverified figures generated.',
      officialChannels:
        lang === 'ar'
          ? 'مصلحة الضرائب المصرية (eta.gov.eg / 16395) — وزارة المالية (mof.gov.eg) — مصلحة الجمارك المصرية.'
          : 'Egyptian Tax Authority (eta.gov.eg / 16395) — Ministry of Finance (mof.gov.eg).',
      cacheHit: true,
    };
  }

  let bestRule = null;
  let bestScore = 0;

  for (const rule of VERIFIED_KNOWLEDGE_BASE) {
    let score = 0;
    if (normalized.includes(rule.id.toLowerCase())) {
      score += 10;
    }
    for (const kw of rule.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += kw.length > 4 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 2) {
    const details = lang === 'ar' ? bestRule.detailsAr : bestRule.detailsEn;
    const summary = lang === 'ar' ? bestRule.summaryAr : bestRule.summaryEn;
    return {
      status: 'grounded',
      answer: `${summary}\n\n• ${details.join('\n• ')}`,
      citedRuleIds: [bestRule.id],
      classification: bestRule.classification,
      sourceLabel:
        lang === 'ar'
          ? `${bestRule.sourceOrgAr} — ${bestRule.legalRefAr}`
          : `${bestRule.sourceOrgEn} — ${bestRule.legalRefEn}`,
      transparencyNote:
        lang === 'ar'
          ? 'حالة التحقق: موثّق بالكامل من قاعدة المعرفة المعتمدة — استرشادي ويستلزم التحقق الرسمي.'
          : 'Grounding Status: Strictly Grounded in Verified Knowledge Base — Official verification required.',
      officialChannels:
        lang === 'ar' ? bestRule.officialChannelsAr : bestRule.officialChannelsEn,
      cacheHit: true,
    };
  }

  return null;
}
