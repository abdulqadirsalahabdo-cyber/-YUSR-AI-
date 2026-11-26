import type { Language, UserSegment, LegalForm, RevenueBracket, DisputeStatus } from '../types/yusr.ts';

export const UI_COPY: Record<Language, {
  brandName: string;
  brandSubtitle: string;
  nav: {
    eligibility: string;
    simulator: string;
    explainer: string;
    transparency: string;
  };
  auth: {
    signIn: string;
    myProfile: string;
    signOut: string;
    switchAccount: string;
    guestBanner: string;
    modalTitle: string;
    modalSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    segmentLabel: string;
    sendOtpBtn: string;
    sendingOtp: string;
    otpTitle: string;
    otpSubtitle: string;
    otpInputLabel: string;
    verifyBtn: string;
    verifying: string;
    resendIn: string;
    resendBtn: string;
    changeEmail: string;
    demoHelperTitle: string;
    demoHelperDesc: string;
    fillDemoCode: string;
    invalidEmail: string;
    invalidOtp: string;
  };
  utility: {
    langSwitch: string;
    voiceSupport: string;
    voiceListening: string;
    voiceUnsupported: string;
    scaleBlueprint: string;
    advisoryNotice: string;
  };
  hero: {
    unitLabel: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
    stat4Label: string;
    stat4Value: string;
    imageCaption: string;
  };
  eligibility: {
    title: string;
    subtitle: string;
    segmentLabel: string;
    legalFormLabel: string;
    revenueLabel: string;
    disputeLabel: string;
    greenToggleLabel: string;
    greenToggleHint: string;
    evaluateBtn: string;
    saveBtn: string;
    savedSuccess: string;
    tracksHeading: string;
    documentsHeading: string;
    actionPlanHeading: string;
    officialSource: string;
    officialRuleTag: string;
    illustrativeTag: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    revenueLabel: string;
    expenseRatioLabel: string;
    segmentLabel: string;
    formalizedLabel: string;
    greenLabel: string;
    baselineTitle: string;
    facilitatedTitle: string;
    netGainLabel: string;
    retentionLiftLabel: string;
    taxContributionLabel: string;
    frictionBufferLabel: string;
    netRetainedLabel: string;
    reinvestLabel: string;
    financingScoreLabel: string;
    effectiveRateLabel: string;
    chartTitle: string;
    formulaTitle: string;
    saveScenarioBtn: string;
    savedSuccess: string;
    egpUnit: string;
  };
  explainer: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    askBtn: string;
    asking: string;
    voiceSpeakBtn: string;
    voiceReadBtn: string;
    voiceStopBtn: string;
    quickTopicsLabel: string;
    groundingGrounded: string;
    groundingOutOfScope: string;
    sourceLabel: string;
    officialChannelsLabel: string;
    bookmarkBtn: string;
    bookmarkedSuccess: string;
    cacheHitLabel: string;
    kbExplorerTitle: string;
    allCategories: string;
  };
  transparency: {
    title: string;
    subtitle: string;
    metric1Title: string;
    metric1Desc: string;
    metric2Title: string;
    metric2Desc: string;
    metric3Title: string;
    metric3Desc: string;
    metric4Title: string;
    metric4Desc: string;
    feedbackTitle: string;
    feedbackSubtitle: string;
    ratingLabel: string;
    commentPlaceholder: string;
    submitFeedbackBtn: string;
    feedbackSuccess: string;
    emptyFeedback: string;
  };
  profile: {
    title: string;
    subtitle: string;
    backToPlatform: string;
    verifiedBadge: string;
    detailsTitle: string;
    saveProfileBtn: string;
    profileSaved: string;
    tabs: {
      eligibility: string;
      simulations: string;
      bookmarks: string;
      reminders: string;
      activity: string;
    };
    emptyEligibility: string;
    emptySimulations: string;
    emptyBookmarks: string;
    addReminderPlaceholder: string;
    addReminderBtn: string;
    loadInTool: string;
    deleteItem: string;
  };
  blueprint: {
    title: string;
    subtitle: string;
    closeBtn: string;
    layers: Array<{
      name: string;
      role: string;
      costNote: string;
    }>;
  };
  segments: Record<UserSegment, string>;
  legalForms: Record<LegalForm, string>;
  revenues: Record<RevenueBracket, string>;
  disputes: Record<DisputeStatus, string>;
}> = {
  ar: {
    brandName: 'يُسْر | YUSR AI',
    brandSubtitle: 'منصة التيسيرات الضريبية والتمكين المالي',
    nav: {
      eligibility: 'الأهلية',
      simulator: 'المحاكي المالي',
      explainer: 'المترجم التشريعي',
      transparency: 'الشفافية والأثر',
    },
    auth: {
      signIn: 'دخول / حسابي',
      myProfile: 'صفحتي الشخصية',
      signOut: 'تسجيل الخروج',
      switchAccount: 'تبديل الحساب',
      guestBanner: 'وضع المعاينة المفتوح — أنشئ حسابك بكود البريد لحفظ التقييمات والسيناريوهات',
      modalTitle: 'بوابة التحقق بالبريد الإلكتروني',
      modalSubtitle: 'دخول آمن بدون كلمة مرور عبر كود تحقق من 6 أرقام لحفظ ملفك الشخصي.',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      nameLabel: 'الاسم الكامل (اختياري)',
      namePlaceholder: 'أحمد محمود',
      segmentLabel: 'فئة المستفيد',
      sendOtpBtn: 'إرسال كود التحقق (6 أرقام)',
      sendingOtp: 'جارٍ إرسال الكود...',
      otpTitle: 'أدخل كود التحقق',
      otpSubtitle: 'تم إرسال كود مكون من 6 أرقام إلى:',
      otpInputLabel: 'كود التحقق السداسي',
      verifyBtn: 'تأكيد الدخول',
      verifying: 'جارٍ التحقق...',
      resendIn: 'إعادة الإرسال خلال',
      resendBtn: 'إعادة إرسال الكود',
      changeEmail: 'تغيير البريد الإلكتروني',
      demoHelperTitle: 'معاينة الاختبار الفوري (بيئة العرض)',
      demoHelperDesc: 'في بيئة الاختبار دون مزود بريد خارجي، يمكنك استخدام الكود التجريبي المولّد أدناه مباشرة:',
      fillDemoCode: 'تعبئة الكود تلقائياً',
      invalidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      invalidOtp: 'يرجى إدخال 6 أرقام صحيحة.',
    },
    utility: {
      langSwitch: 'English',
      voiceSupport: 'مساعد صوتي',
      voiceListening: 'جارٍ الاستماع...',
      voiceUnsupported: 'المتصفح لا يدعم الإدخال الصوتي المباشر',
      scaleBlueprint: 'معمارية التحمل (50 مليون مستخدم)',
      advisoryNotice: 'مخرجات استرشادية ومحاكاة فقط — التحقق الرسمي مطلوب',
    },
    hero: {
      unitLabel: 'مبادرة التيسير المالي والشفافية · هاكاثون IMPACT',
      headline: 'تيسيرات ضريبية واضحة، وتمكين مالي موثّق بلا تعقيد',
      subheadline:
        'تساعد منصة «يُسْر» المواطنين والأسر ورواد الأعمال والمستقلين على اكتشاف مسارات التيسير الضريبي المستحقة، ومحاكاة الأثر المالي بدقة حتمية، وفهم القواعد الموثّقة بعيداً عن التخمين.',
      primaryCta: 'ابدأ فحص الأهلية الآن',
      secondaryCta: 'جرّب المحاكي المالي',
      stat1Label: 'قواعد مرجعية موثّقة',
      stat1Value: '7 مسارات رسمية',
      stat2Label: 'زمن الحساب الحتمي',
      stat2Value: '< 1 مللي ثانية',
      stat3Label: 'ضمان منع التخريف',
      stat3Value: '100% مرتبط بالمصدر',
      stat4Label: 'جاهزية التوسع',
      stat4Value: 'بنية عديمة الحالة',
      imageCaption: 'نموذج رقمي مستلهم من الهوية المؤسسية لوحدة الشفافية المالية — إرشادي غير ملزم.',
    },
    eligibility: {
      title: 'محرك الأهلية الاستباقي للتيسيرات',
      subtitle:
        'أجب عن 5 أسئلة محددة لاستكشاف المسارات التيسيرية المتاحة لحالتك، مع قائمة المستندات المطلوبة وخطة العمل الرسمية.',
      segmentLabel: 'طبيعة النشاط أو الفئة',
      legalFormLabel: 'الشكل القانوني أو وضع التسجيل',
      revenueLabel: 'نطاق الإيرادات أو الدخل السنوي',
      disputeLabel: 'موقف الإقرارات والمنازعات',
      greenToggleLabel: 'نشاط أخضر أو مستدام بيئياً',
      greenToggleHint: 'طاقة متجددة، تدوير مخلفات، كفاءة طاقة، أو إنتاج نظيف',
      evaluateBtn: 'تحليل الأهلية والمصادر',
      saveBtn: 'حفظ النتيجة في صفحتي',
      savedSuccess: 'تم حفظ تقييم الأهلية في صفحتك الشخصية.',
      tracksHeading: 'المسارات المؤهلة والموصى بها',
      documentsHeading: 'المستندات المطلوبة',
      actionPlanHeading: 'خطوات التنفيذ الموصى بها',
      officialSource: 'المرجع الرسمي',
      officialRuleTag: 'قاعدة رسمية موثّقة',
      illustrativeTag: 'تقدير استرشادي',
    },
    simulator: {
      title: 'محاكي الأثر المالي والتمكيني',
      subtitle:
        'مقارنة حتمية شفافة بين الوضع غير المنظّم ومسار التيسير والامتثال الرقمي، لقياس السيولة المحتفظ بها وجاهزية التمويل.',
      revenueLabel: 'الإيرادات أو الدخل السنوي (جنيه مصري)',
      expenseRatioLabel: 'نسبة المصروفات التشغيلية (%)',
      segmentLabel: 'شريحة المحاكاة',
      formalizedLabel: 'الكيان مسجّل رسمياً حالياً',
      greenLabel: 'تطبيق حافز الاستدامة الخضراء',
      baselineTitle: 'الوضع الحالي / غير الميسّر',
      facilitatedTitle: 'مع تيسيرات يُسْر والامتثال الرقمي',
      netGainLabel: 'صافي الوفْر والسيولة السنوية المحتفظ بها',
      retentionLiftLabel: 'تحسن الاحتفاظ بالتدفق النقدي',
      taxContributionLabel: 'المساهمة الضريبية التقديرية',
      frictionBufferLabel: 'هامش الغرامات وتكلفة التعقيد',
      netRetainedLabel: 'صافي التدفق النقدي المحتفظ به',
      reinvestLabel: 'القدرة التقديرية لإعادة الاستثمار',
      financingScoreLabel: 'مؤشر جاهزية التمويل البنكي',
      effectiveRateLabel: 'العبء الفعلي مقارنة بالإيراد',
      chartTitle: 'مقارنة التدفق المالي والسيولة (جنيه مصري / سنوياً)',
      formulaTitle: 'المعادلة والافتراضات الشفافة',
      saveScenarioBtn: 'حفظ السيناريو في صفحتي',
      savedSuccess: 'تم حفظ سيناريو المحاكاة في ملفك الشخصي.',
      egpUnit: 'ج.م',
    },
    explainer: {
      title: 'المترجم التشريعي الموثّق والشفاف',
      subtitle:
        'اسأل عن التيسيرات الضريبية، النظام المبسط، إعفاءات الأسرة، أو تسوية المنازعات. تجيب المنصة حصرياً من قاعدة المعرفة المعتمدة دون أي اختلاق.',
      searchPlaceholder: 'اكتب سؤالك هنا (مثال: ما هي شروط النظام المبسط حتى 20 مليون جنيه؟)',
      askBtn: 'استعلام موثّق',
      asking: 'جارٍ التحقق من المصادر...',
      voiceSpeakBtn: 'إملاء صوتي',
      voiceReadBtn: 'قراءة الإجابة صوتياً',
      voiceStopBtn: 'إيقاف القراءة',
      quickTopicsLabel: 'أسئلة سريعة شائعة',
      groundingGrounded: 'إجابة موثّقة من قاعدة المعرفة',
      groundingOutOfScope: 'خارج النطاق الموثّق — توجيه رسمي',
      sourceLabel: 'المصدر والمرجع',
      officialChannelsLabel: 'القنوات الرسمية للتحقق',
      bookmarkBtn: 'حفظ في المفضلة',
      bookmarkedSuccess: 'تم حفظ الإرشاد في صفحتك الشخصية.',
      cacheHitLabel: 'استجابة فورية من الذاكرة الموثّقة (صفر تكلفة)',
      kbExplorerTitle: 'مستكشف القواعد المعتمدة',
      allCategories: 'الكل',
    },
    transparency: {
      title: 'لوحة الشفافية ومؤشرات الأثر',
      subtitle:
        'مؤشرات نموذجية توضح ارتباط الوعي التيسيري بالامتثال الطوعي وتقليل النزاعات، مع سجل مفتوح لملاحظات المستفيدين.',
      metric1Title: 'مسارات التيسير المغطاة',
      metric1Desc: 'تغطي المشروعات الصغيرة، المستقلين، الأسر، والمبادرات الخضراء.',
      metric2Title: 'متوسط خفض مخاطر التأخير',
      metric2Desc: 'نموذج استرشادي عند التحول من التقدير غير المنظم إلى الإقرار الرقمي.',
      metric3Title: 'زمن الاستجابة من الذاكرة المخبأة',
      metric3Desc: 'المعالجة المحلية تمنع الأعطال وتدعم ملايين الطلبات بأقل تكلفة.',
      metric4Title: 'آراء الشفافية المسجلة',
      metric4Desc: 'مشاركات المستخدمين المسجلين لتقييم وضوح التوجيهات.',
      feedbackTitle: 'سجل الشفافية وتقييم الوضوح',
      feedbackSubtitle: 'شارك تقييمك لوضوح القواعد والمحاكاة لتحسين جودة الإرشاد المالي.',
      ratingLabel: 'التقييم',
      commentPlaceholder: 'أضف ملاحظتك حول وضوح الشرح أو دقة المحاكاة...',
      submitFeedbackBtn: 'إرسال الملاحظة',
      feedbackSuccess: 'شكراً لك، تم تسجيل ملاحظتك في سجل الشفافية.',
      emptyFeedback: 'لا توجد ملاحظات مسجلة بعد. كن أول من يشارك تقييمه.',
    },
    profile: {
      title: 'الصفحة الشخصية للمستخدم',
      subtitle: 'مساحتك الخاصة لحفظ تقييمات الأهلية، سيناريوهات المحاكاة، القواعد المرجعية، وتذكيرات الالتزام.',
      backToPlatform: 'العودة إلى وحدات المنصة',
      verifiedBadge: 'بريد إلكتروني موثّق بكود التحقق',
      detailsTitle: 'بيانات الحساب والتفضيلات',
      saveProfileBtn: 'تحديث البيانات',
      profileSaved: 'تم تحديث بيانات الحساب بنجاح.',
      tabs: {
        eligibility: 'تقييمات الأهلية',
        simulations: 'سيناريوهات المحاكاة',
        bookmarks: 'الإرشادات المحفوظة',
        reminders: 'قائمة التذكيرات',
        activity: 'سجل النشاط',
      },
      emptyEligibility: 'لم تحفظ أي فحص أهلية بعد. جرّب محرك الأهلية واحفظ النتيجة هنا.',
      emptySimulations: 'لم تحفظ أي سيناريو محاكاة بعد. شغّل المحاكي المالي واحفظ المقارنة.',
      emptyBookmarks: 'لا توجد إرشادات محفوظة بعد. استخدم المترجم التشريعي لحفظ أي قاعدة تهمك.',
      addReminderPlaceholder: 'أضف تذكيراً جديداً (مثال: تجهيز فواتير الربع الأول)...',
      addReminderBtn: 'إضافة تذكير',
      loadInTool: 'فتح في الأداة',
      deleteItem: 'حذف',
    },
    blueprint: {
      title: 'معمارية التحمل العالي والتشغيل الصفري التكلفة (50 مليون مستخدم)',
      subtitle:
        'تصميم هندسي مقترح للإطلاق الفعلي يجمع بين الحوسبة الطرفية عديمة الحالة، والتخزين المؤقت متعدد الطبقات، والمنطق الحتمي أولاً.',
      closeBtn: 'إغلاق الدليل',
      layers: [
        {
          name: '01. استضافة طرفية وشبكة توزيع محتوى (Edge CDN)',
          role: 'توزيع الواجهة الثابتة وقواعد المعرفة على حواف الشبكة (Cloudflare Pages / Vercel Edge) لخدمة عشرات الملايين دون خادم مركزي مثقل.',
          costNote: 'تكلفة قريبة من الصفر لحركة القراءة الثابتة والمخبأة.',
        },
        {
          name: '02. محرك حتمي قبل استدعاء الذكاء الاصطناعي',
          role: 'تُنفّذ معادلات الأهلية والمحاكاة المالية ومطابقة الأسئلة الشائعة محلياً في <1ms دون استهلاك أي توكنز للنماذج اللغوية.',
          costNote: 'يخفض استدعاءات LLM بنسبة تفوق 85%.',
        },
        {
          name: '03. ذاكرة تخزين مؤقت للاستعلامات (Query & Semantic Cache)',
          role: 'تخزين الاستعلامات المتكررة في Edge KV / Redis بمفاتيح مهيكلة ومقيدة بقاعدة المعرفة لتقديم إجابات فورية متطابقة.',
          costNote: 'ضمان ثبات الإجابة ومنع التكرار المكلف.',
        },
        {
          name: '04. مصادقة عديمة الحالة ومخزن مقسّم (Stateless HMAC + Sharded DB)',
          role: 'توقيع الجلسات بـ HMAC/JWT دون استعلام قاعدة بيانات في كل طلب، وإرسال أكواد OTP عبر بوابات بريد اقتصادية مع تحديد المعدل.',
          costNote: 'توسع أفقي سلس مع نسخ قراءة إقليمية.',
        },
      ],
    },
    segments: {
      individual_family: 'فرد / أسرة',
      small_business: 'مشروع صغير أو متوسط',
      freelancer_creator: 'مستقل / صانع محتوى / تجارة إلكترونية',
      investor: 'مستثمر / شركة ناشئة',
      green_initiative: 'مبادرة خضراء / استدامة',
    },
    legalForms: {
      informal_planning: 'نشاط غير رسمي / في مرحلة التأسيس',
      sole_proprietorship: 'منشأة فردية أو مهني حر',
      llc_company: 'شركة ذات مسئولية محدودة / أشخاص',
      salaried_household: 'موظف بأجر / دخل عائلي',
    },
    revenues: {
      under_500k: 'أقل من 500 ألف جنيه سنوياً',
      '500k_to_3m': 'من 500 ألف إلى 3 ملايين جنيه',
      '3m_to_15m': 'من 3 ملايين إلى 15 مليون جنيه',
      '15m_to_20m': 'من 15 مليون إلى 20 مليون جنيه',
      over_20m: 'أكثر من 20 مليون جنيه سنوياً',
    },
    disputes: {
      no_disputes: 'ملف منتظم / لا توجد نزاعات',
      unfiled_returns: 'توجد إقرارات غير مقدمة عن فترات سابقة',
      legacy_dispute: 'يوجد نزاع أو طعن ضريبي قائم',
      new_registrant: 'تسجيل جديد لأول مرة',
    },
  },
  en: {
    brandName: 'YUSR AI | يُسْر',
    brandSubtitle: 'Tax Facilitation & Public Finance Transparency',
    nav: {
      eligibility: 'Eligibility',
      simulator: 'Simulator',
      explainer: 'Explainer',
      transparency: 'Transparency',
    },
    auth: {
      signIn: 'Sign In / Profile',
      myProfile: 'My Workspace',
      signOut: 'Sign Out',
      switchAccount: 'Switch Account',
      guestBanner: 'Open Preview Mode — Verify your email with a 6-digit OTP to save checks and scenarios',
      modalTitle: 'Email OTP Verification',
      modalSubtitle: 'Passwordless, verified access via a 6-digit code to unlock your personal workspace.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      nameLabel: 'Full Name (Optional)',
      namePlaceholder: 'Ahmed Mahmoud',
      segmentLabel: 'Beneficiary Profile',
      sendOtpBtn: 'Send 6-Digit Verification Code',
      sendingOtp: 'Sending Code...',
      otpTitle: 'Enter Verification Code',
      otpSubtitle: 'A 6-digit verification code was issued for:',
      otpInputLabel: '6-Digit Verification Code',
      verifyBtn: 'Verify & Sign In',
      verifying: 'Verifying...',
      resendIn: 'Resend available in',
      resendBtn: 'Resend Code',
      changeEmail: 'Change Email Address',
      demoHelperTitle: 'Instant Preview Helper (Sandbox Mode)',
      demoHelperDesc: 'In preview environments without an external SMTP relay, use the generated test code below:',
      fillDemoCode: 'Auto-Fill Code',
      invalidEmail: 'Please enter a valid email address.',
      invalidOtp: 'Please enter a valid 6-digit numeric code.',
    },
    utility: {
      langSwitch: 'العربية',
      voiceSupport: 'Voice Input',
      voiceListening: 'Listening...',
      voiceUnsupported: 'Speech recognition is unavailable in this browser',
      scaleBlueprint: '50M-Scale Blueprint',
      advisoryNotice: 'Advisory & Simulation Only — Official Verification Required',
    },
    hero: {
      unitLabel: 'Fiscal Facilitation & Transparency Initiative · IMPACT Hackathon',
      headline: 'Clear Tax Facilitation and Transparent Financial Empowerment',
      subheadline:
        'YUSR AI helps citizens, families, SMEs, and digital creators discover eligible facilitation tracks, simulate cashflow empowerment deterministically, and consult source-grounded fiscal rules without guesswork.',
      primaryCta: 'Check Your Eligibility',
      secondaryCta: 'Launch Cashflow Simulator',
      stat1Label: 'Verified Policy Tracks',
      stat1Value: '7 Official Rules',
      stat2Label: 'Deterministic Engine',
      stat2Value: '< 1ms Compute',
      stat3Label: 'Anti-Hallucination',
      stat3Value: '100% Source-Cited',
      stat4Label: 'Scale Readiness',
      stat4Value: 'Stateless Design',
      imageCaption: 'Institutional architectural model inspired by the Transparency & Integrity Unit — Advisory interface.',
    },
    eligibility: {
      title: 'Proactive Tax & Facilitation Eligibility Engine',
      subtitle:
        'Answer 5 structured questions to match your profile with applicable facilitation tracks, document checklists, and actionable steps.',
      segmentLabel: 'Activity or Beneficiary Segment',
      legalFormLabel: 'Legal Form / Registration Status',
      revenueLabel: 'Annual Turnover / Income Range',
      disputeLabel: 'Filing & Dispute Status',
      greenToggleLabel: 'Green / Sustainable Activity Flag',
      greenToggleHint: 'Renewable energy, recycling, energy efficiency, or clean production',
      evaluateBtn: 'Evaluate Facilitation Tracks',
      saveBtn: 'Save Check to Profile',
      savedSuccess: 'Eligibility assessment saved to your personal profile.',
      tracksHeading: 'Matched Facilitation Tracks',
      documentsHeading: 'Required Documents Checklist',
      actionPlanHeading: 'Recommended Action Plan',
      officialSource: 'Official Reference',
      officialRuleTag: 'Official Statutory Rule',
      illustrativeTag: 'Illustrative Guidance',
    },
    simulator: {
      title: 'Financial & Cashflow Impact Simulator',
      subtitle:
        'Deterministic, formula-transparent comparison between unstructured compliance and facilitated digital compliance.',
      revenueLabel: 'Annual Gross Revenue / Income (EGP)',
      expenseRatioLabel: 'Operating Expense Ratio (%)',
      segmentLabel: 'Simulation Segment',
      formalizedLabel: 'Currently Formally Registered',
      greenLabel: 'Apply Green Transition Incentive',
      baselineTitle: 'Current / Unstructured Baseline',
      facilitatedTitle: 'With YUSR Facilitation & Digital Filing',
      netGainLabel: 'Projected Annual Cashflow Retained Gain',
      retentionLiftLabel: 'Cashflow Retention Lift',
      taxContributionLabel: 'Estimated Tax Contribution',
      frictionBufferLabel: 'Penalty & Compliance Friction Buffer',
      netRetainedLabel: 'Net Cashflow Retained',
      reinvestLabel: 'Reinvestment Capacity',
      financingScoreLabel: 'Financing Readiness Index',
      effectiveRateLabel: 'Effective Burden vs. Revenue',
      chartTitle: 'Annual Cashflow & Empowerment Breakdown (EGP)',
      formulaTitle: 'Transparent Formulas & Explicit Assumptions',
      saveScenarioBtn: 'Save Scenario to Profile',
      savedSuccess: 'Simulation scenario saved to your personal profile.',
      egpUnit: 'EGP',
    },
    explainer: {
      title: 'Verified Legal & Policy Explainer',
      subtitle:
        'Ask questions about simplified MSME regimes, household exemptions, digital invoicing, or dispute pathways. Answers are strictly grounded in our curated knowledge base.',
      searchPlaceholder: 'Ask a question (e.g., How does the simplified SME regime up to EGP 20M work?)',
      askBtn: 'Verify & Explain',
      asking: 'Verifying Sources...',
      voiceSpeakBtn: 'Voice Dictate',
      voiceReadBtn: 'Read Aloud',
      voiceStopBtn: 'Stop Audio',
      quickTopicsLabel: 'Common Verified Topics',
      groundingGrounded: 'Grounded in Verified Knowledge Base',
      groundingOutOfScope: 'Out of Verified Scope — Official Referral',
      sourceLabel: 'Cited Source & Rule ID',
      officialChannelsLabel: 'Official Verification Channels',
      bookmarkBtn: 'Bookmark Guidance',
      bookmarkedSuccess: 'Guidance bookmarked to your personal profile.',
      cacheHitLabel: 'Instant Deterministic Cache Hit (Zero Model Cost)',
      kbExplorerTitle: 'Verified Policy Explorer',
      allCategories: 'All',
    },
    transparency: {
      title: 'Transparency & Decision Impact Overview',
      subtitle:
        'Illustrative model indicators linking facilitation awareness to voluntary compliance and reduced disputes, alongside a live community transparency log.',
      metric1Title: 'Verified Policy Tracks',
      metric1Desc: 'Covering SMEs, digital creators, households, and green ventures.',
      metric2Title: 'Illustrative Friction Reduction',
      metric2Desc: 'Model estimate comparing unstructured filing to timely digital compliance.',
      metric3Title: 'Deterministic Response Speed',
      metric3Desc: 'Local compute & caching eliminate bottlenecks at national scale.',
      metric4Title: 'Logged Transparency Reviews',
      metric4Desc: 'Authenticated beneficiary feedback on guidance clarity.',
      feedbackTitle: 'Transparency & Clarity Feedback Log',
      feedbackSubtitle: 'Share feedback on policy clarity and simulator transparency.',
      ratingLabel: 'Clarity Rating',
      commentPlaceholder: 'Share how clear or useful these facilitation pathways are...',
      submitFeedbackBtn: 'Submit Feedback',
      feedbackSuccess: 'Thank you. Your transparency review has been logged.',
      emptyFeedback: 'No community transparency reviews yet. Submit the first review.',
    },
    profile: {
      title: 'Personal User Workspace',
      subtitle: 'Manage your verified profile, saved eligibility assessments, cashflow simulations, bookmarked rules, and compliance reminders.',
      backToPlatform: 'Return to Platform Modules',
      verifiedBadge: 'Email Verified via 6-Digit OTP',
      detailsTitle: 'Account Details & Preferences',
      saveProfileBtn: 'Update Profile',
      profileSaved: 'Profile preferences updated.',
      tabs: {
        eligibility: 'Eligibility Checks',
        simulations: 'Saved Simulations',
        bookmarks: 'Bookmarked Rules',
        reminders: 'Compliance Reminders',
        activity: 'Activity History',
      },
      emptyEligibility: 'No saved eligibility checks yet. Run the Eligibility Engine and save a result.',
      emptySimulations: 'No saved simulations yet. Run the Cashflow Simulator to store scenarios.',
      emptyBookmarks: 'No bookmarked guidance yet. Save any answer from the Verified Explainer.',
      addReminderPlaceholder: 'Add a compliance reminder (e.g., Prepare Q1 e-invoices)...',
      addReminderBtn: 'Add Reminder',
      loadInTool: 'Open in Module',
      deleteItem: 'Delete',
    },
    blueprint: {
      title: '50M Concurrent Users & Zero-Cost Scale Blueprint',
      subtitle:
        'Production deployment architecture designed to serve tens of millions reliably using stateless edge compute, deterministic-first execution, and multi-tier caching.',
      closeBtn: 'Close Blueprint',
      layers: [
        {
          name: '01. Stateless Edge Hosting & Global CDN',
          role: 'Serve static React assets and curated knowledge rules directly from Edge PoPs (Cloudflare Pages / Vercel Edge) with zero origin saturation.',
          costNote: 'Near-zero marginal cost for static & cached reads.',
        },
        {
          name: '02. Deterministic-First Local Compute',
          role: 'Eligibility matching, cashflow formulas, and FAQ rule retrieval execute in <1ms locally before touching any LLM API.',
          costNote: 'Eliminates >85% of generative model invocations.',
        },
        {
          name: '03. Memoized Query & Semantic Cache',
          role: 'Normalized policy queries hit Edge KV / Redis caches with strict rule-ID keys for instant sub-10ms responses.',
          costNote: 'Guarantees answer consistency and shields AI quotas.',
        },
        {
          name: '04. Stateless HMAC Auth & Partitioned Store',
          role: 'Signed session tokens avoid per-request DB lookups; OTP emails route through rate-limited transactional relays with partitioned user tables.',
          costNote: 'Horizontal scale across regional read replicas.',
        },
      ],
    },
    segments: {
      individual_family: 'Individual / Household',
      small_business: 'Micro / Small / Medium Business',
      freelancer_creator: 'Freelancer / Digital Creator / E-Commerce',
      investor: 'Investor / Startup Founder',
      green_initiative: 'Green / Sustainable Initiative',
    },
    legalForms: {
      informal_planning: 'Informal / Planning Stage',
      sole_proprietorship: 'Sole Proprietorship / Independent Professional',
      llc_company: 'LLC / Partnership Entity',
      salaried_household: 'Salaried Employee / Household',
    },
    revenues: {
      under_500k: 'Under EGP 500,000 / year',
      '500k_to_3m': 'EGP 500,000 – 3 Million / year',
      '3m_to_15m': 'EGP 3M – 15 Million / year',
      '15m_to_20m': 'EGP 15M – 20 Million / year',
      over_20m: 'Over EGP 20 Million / year',
    },
    disputes: {
      no_disputes: 'Compliant / No Active Disputes',
      unfiled_returns: 'Unfiled Prior-Period Returns',
      legacy_dispute: 'Active Legacy Tax Dispute / Appeal',
      new_registrant: 'First-Time New Registrant',
    },
  },
};
